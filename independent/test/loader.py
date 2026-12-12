"""Run every deployment message through an isolated loader. No signing or network."""
from pathlib import Path
import base64, json, subprocess, sys
from solders.account import Account
from solders.litesvm import LiteSVM
from solders.pubkey import Pubkey as PK
from solders.transaction import Transaction
from solders.transaction_metadata import FailedTransactionMetadata

root = Path(__file__).resolve().parents[2]
binary = Path(sys.argv[1]).resolve()
code = binary.read_bytes()
payer = PK.from_string(sys.argv[2])
program = PK.from_string(sys.argv[3])
vm = LiteSVM().with_sigverify(False).with_blockhash_check(False).with_transaction_history(0)
vm.set_account(payer, Account(10_000_000_000,b"",PK.default()))
rent = {k:vm.minimum_balance_for_rent_exemption(n) for k,n in [
    ("program",36),("data",len(code)+45),("buffer",len(code)+37)]}
vectors = json.loads(subprocess.check_output(["node","launchpad/test/loader-vectors.mjs",str(binary),
    str(payer),str(program),json.dumps(rent)],cwd=root))
buffer = PK.from_string(vectors["buffer"])
data = PK.from_string(vectors["data"])

def apply(raw):
    tx = Transaction.from_bytes(base64.b64decode(raw))
    assert len(tx.signatures)==1 and bytes(tx.signatures[0])==bytes(64)
    assert tx.message.account_keys[0]==payer
    result = vm.simulate_transaction(tx)
    if isinstance(result,FailedTransactionMetadata):
        raise RuntimeError((str(result.err()),result.meta().logs()[-5:]))
    for address,account in result.post_accounts():
        vm.set_account(address,account)

apply(vectors["start"])
assert vm.get_account(buffer).data[5:37]==bytes(payer)
apply(vectors["refund"])
assert not vm.get_balance(buffer)
start = vm.get_balance(payer)
apply(vectors["start"])
for chunk in vectors["chunks"]:
    apply(chunk)
assert vm.get_account(buffer).data[37:]==code
apply(vectors["finish"])
assert vm.get_account(program).executable and not vm.get_balance(buffer)
assert vm.get_account(data).data[13:45]==bytes(payer)
assert vm.get_account(data).data[45:]==code
assert start-vm.get_balance(payer)==rent["program"]+rent["data"]+(2+len(vectors["chunks"]))*5000
print("Passed offline loader simulation, refund, exact authority and code,",len(vectors["chunks"]),"writes.")
