"""Simulate unsigned browser transactions. Persist returned accounts in memory only."""
from pathlib import Path
import base64, json, subprocess, hashlib, struct, sys
from solders.account import Account
from solders.pubkey import Pubkey as PK
from solders.litesvm import LiteSVM
from solders.transaction import Transaction
from solders.transaction_metadata import FailedTransactionMetadata
from fetch_public_programs import OUT, AMM, META, CFG, FEE, WSOL

ROOT = Path(__file__).resolve().parents[2]
vm=LiteSVM().with_sigverify(False).with_blockhash_check(False).with_transaction_history(0)
if len(sys.argv) not in (1, 2, 3):
    raise ValueError("Expected optional program file and public ID")
vectors=json.loads(subprocess.check_output(["node","launchpad/test/curve-vectors.mjs",*sys.argv[2:]],cwd=ROOT))
keys={k:PK.from_string(v) for k,v in vectors["keys"].items()}
snapshot=json.loads((OUT/"snapshot.json").read_text())
for address in [AMM,META]:
    code=(OUT/(address+".so")).read_bytes()
    assert hashlib.sha256(code).hexdigest()==snapshot[address]["sha256"]
    vm.add_program(PK.from_string(address),code)
for address in [CFG,FEE,WSOL]:
    value=json.loads((OUT/(address+".json")).read_text())
    raw=base64.b64decode(value["data"][0])
    assert hashlib.sha256(raw).hexdigest()==snapshot[address]["sha256"]
    vm.set_account(PK.from_string(address),Account(value["lamports"],raw,PK.from_string(value["owner"])))
binary=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/"independent/target/sbpf-solana-solana/release/relay_curve.so"
vm.add_program(keys["id"],binary.read_bytes())
for label in ["a","b","c","user"]:
    vm.set_account(keys[label],Account(150_000_000_000,b"",PK.default()))

def read(label):
    return vm.get_account(keys[label]).data

def balance(label):
    return vm.get_balance(keys[label]) or 0

def token(label):
    return struct.unpack_from("<Q",read(label),64)[0]

def state():
    return struct.unpack_from("<QQQHB",read("curve"),200)

def execute(label,fail=False):
    tx=Transaction.from_bytes(base64.b64decode(vectors["wires"][label]))
    assert all(bytes(s)==bytes(64) for s in tx.signatures)
    result=vm.simulate_transaction(tx)
    if isinstance(result,FailedTransactionMetadata):
        if fail:
            print("Rejected",label,str(result.err())[:140],flush=True)
            return
        print("\n".join(result.meta().logs()[-26:]))
        raise RuntimeError((label,str(result.err())))
    assert not fail, "unexpected success: "+label
    for address,account in result.post_accounts():
        vm.set_account(address,account)
    print("Passed",label,result.meta().compute_units_consumed(),"CU",flush=True)

before=balance("b")
execute("sameRole",True)
execute("launch")
assert balance("b")==before
assert read("curve")[40:72]==bytes(keys["a"])
assert read("curve")[72:104]==read("curve")[104:136]==bytes(keys["b"])
assert state()==(0,0,0,100,0)
assert token("inventory")==10**15 and read("mint")[:4]==bytes(4) and read("mint")[46:50]==bytes(4)
assert bytes(keys["b"])+bytes([0,100]) in read("metadata")
execute("graduate",True)
execute("lowLimit",True)
execute("buy")
assert token("userTokens")==100_000_000_000_000
execute("sell")
fees=vectors["buyQuote"]["fee"]+vectors["sellQuote"]["fee"]
assert state()[:3]==(75_000_000_000_000,vectors["sellQuote"]["reserve"],fees)
execute("notAdmin",True)
execute("wrongTo",True)
execute("change")
assert balance("b")==before+fees and state()[2]==0
assert read("curve")[72:104]==bytes(keys["b"]) and read("curve")[104:136]==bytes(keys["c"])
execute("finalBuy")
pending=vectors["finalQuote"]["fee"]
assert state()==(793_100_000_000_000,85_000_000_000,pending,100,1)
execute("sell",True)
execute("fakeAmm",True)
execute("wrongFee",True)
execute("tinyBudget",True)
execute("graduate")
assert state()==(793_100_000_000_000,0,pending,100,2)
assert read("curve")[168:200]==bytes(keys["amm"])
assert vm.get_account(keys["amm"]).owner==PK.from_string(AMM)
assert token("coin")==206_900_000_000_000 and token("quote")==85_000_000_000
assert token("lpTokens")==0 and read("lp")[36:44]==bytes(8)
execute("graduate",True)
old=balance("c")
execute("payout")
assert balance("c")==old+pending and state()[2]==0
execute("deposit")
execute("payout")
assert balance("c")==old+pending+10_000_000
print("Complete. Real SPL, Metaplex and AMM v4 programs ran locally. No network submission.")
