"""Ephemeral, disconnected preview bridge for Relay. No network requests or keys."""
import base64, hashlib, json, sys, secrets
from solders.account import Account
from solders.pubkey import Pubkey as PK
from solders.litesvm import LiteSVM
from solders.transaction import Transaction
from solders.transaction_metadata import FailedTransactionMetadata
from fetch_public_programs import OUT, AMM, META, CFG, FEE, WSOL

PROGRAM = PK.from_string("2nMSesGxkMrD3oShKZ3v8uEDEqymM7q4xMdHBxp7oVMC")
SNAP = json.loads((OUT/"snapshot.json").read_text())

def load():
    ledger = LiteSVM().with_sigverify(False).with_blockhash_check(False).with_transaction_history(0)
    for address in [AMM, META, CFG, FEE, WSOL]:
        program = address in (AMM, META)
        if program:
            data = (OUT/(address+".so")).read_bytes()
        else:
            value = json.loads((OUT/(address+".json")).read_text())
            data = base64.b64decode(value["data"][0])
        if hashlib.sha256(data).hexdigest() != SNAP[address]["sha256"]:
            raise ValueError("Fixture hash mismatch")
        if program:
            ledger.add_program(PK.from_string(address), data)
        else:
            ledger.set_account(PK.from_string(address), Account(value["lamports"],data,PK.from_string(value["owner"])))
    ledger.add_program(PROGRAM, (OUT.parent/"sbpf-solana-solana/release/relay_curve.so").read_bytes())
    return ledger

vm = load()
pending = None
funded = set()
count = 0

def encode(account):
    if not account:
        return None
    return dict(owner=str(account.owner),lamports=account.lamports,executable=account.executable,
                data=[base64.b64encode(account.data).decode(),"base64"])

def process(req):
    global pending, count
    if req["op"]=="apply":
        if not pending or pending[0]!=req["ticket"]:
            return {"error":"The VM preview changed. Review the action again."}
        for key,value in pending[1]:
            vm.set_account(key,value)
        pending = None
        count += 1
        return {"local":True}
    mint = PK.from_string(req["mint"])
    curve = PK.find_program_address([b"curve",bytes(mint)],PROGRAM)[0]
    if req["op"]=="read":
        return {"curve":encode(vm.get_account(curve))}
    if req["op"]!="simulate" or count>=500:
        return {"error":"Restart the local server for a fresh VM session."}
    raw = base64.b64decode(req["wire"],validate=True)
    tx=Transaction.from_bytes(raw)
    tx.sanitize()
    msg=tx.message
    allowed={str(PROGRAM),"ComputeBudget111111111111111111111111111111","ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL"}
    addresses=msg.account_keys
    if (len(raw)>1232 or not tx.signatures or any(bytes(s)!=bytes(64) for s in tx.signatures)
        or not msg.instructions or curve not in addresses or addresses[msg.instructions[-1].program_id_index]!=PROGRAM
        or any(str(addresses[ix.program_id_index]) not in allowed for ix in msg.instructions)):
        return {"error":"Only unsigned Relay preview messages are accepted."}
    payer=addresses[0]
    if payer not in funded:
        if vm.get_account(payer) is not None or not payer.is_on_curve() or len(funded)>=50:
            return {"error":"Use a fresh local operator for this VM session."}
        vm.set_account(payer,Account(500_000_000_000,b"",PK.default()))
        funded.add(payer)
    before=vm.get_balance(payer)
    result=vm.simulate_transaction(tx)
    if isinstance(result,FailedTransactionMetadata):
        logs=result.meta().logs()
        cause=next((s.split("Error Message: ")[-1][:140] for s in logs if "Error Message: " in s),str(result.err())[:120])
        return {"error":"VM rejected the request. "+cause}
    changed=dict(result.post_accounts())
    ticket=secrets.token_hex(20)
    pending=(ticket,list(changed.items()))
    return {"ticket":ticket,"curve":encode(changed[curve]),"debit":before-changed[payer].lamports,
            "units":result.meta().compute_units_consumed()}

for line in sys.stdin:
    try:
        print(json.dumps(process(json.loads(line))),flush=True)
    except Exception:
        print(json.dumps({"error":"Unable to read the local preview. Check the mint and try again."}),flush=True)
