"""Read-only mainnet reference programs for the disconnected LiteSVM suite."""
import base64, hashlib, json, urllib.request
from pathlib import Path
from solders.pubkey import Pubkey

OUT = Path(__file__).resolve().parents[1] / "target" / "fixtures"
AMM = "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8"
META = "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
CFG = "9DCxsMizn3H1hprZ7xWe6LDzeUeZBksYFpBWBtSf1PQX"
FEE = "7YttLkHDoNj9wyDur5pM1ejNaAvT9X4eqaYcHQqtj2G5"
WSOL = "So11111111111111111111111111111111111111112"
LOADER = "BPFLoaderUpgradeab1e11111111111111111111111"

def read(address):
    body = json.dumps({"jsonrpc":"2.0","id":1,"method":"getAccountInfo",
                       "params":[address,{"encoding":"base64","commitment":"finalized"}]}).encode()
    req = urllib.request.Request("https://api.mainnet-beta.solana.com", data=body,
                                 headers={"Content-Type":"application/json"})
    with urllib.request.urlopen(req,timeout=60) as resp:
        reply = json.load(resp)["result"]
    return reply["context"]["slot"], reply["value"]

def fetch():
    OUT.mkdir(parents=True,exist_ok=True)
    manifest = {}
    for address in [AMM,META,CFG,FEE,WSOL]:
        slot, account = read(address)
        data = base64.b64decode(account["data"][0])
        if address in [AMM,META]:
            assert account["executable"] and account["owner"] == LOADER and data[:4]==bytes([2,0,0,0])
            program_data = str(Pubkey.from_bytes(data[4:36]))
            slot, info = read(program_data)
            assert info["owner"]==LOADER
            raw=base64.b64decode(info["data"][0])
            assert raw[:4]==bytes([3,0,0,0])
            data=raw[45:]
            assert data[:4]==bytes([127,69,76,70])
            (OUT / (address+".so")).write_bytes(data)
        else:
            (OUT / (address+".json")).write_text(json.dumps(account))
        manifest[address]={"slot":slot,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest()}
        print(address,manifest[address],flush=True)
    (OUT / "snapshot.json").write_text(json.dumps(manifest,indent=2))

if __name__=="__main__":
    fetch()
