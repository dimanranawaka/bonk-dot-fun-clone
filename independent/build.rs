use std::{env, fs, path::PathBuf};

fn main() {
    println!("cargo:rerun-if-env-changed=RELAY_BUILD_PROGRAM_ID");
    if env::var_os("CARGO_FEATURE_MAINNET").is_some() {
        let id = env::var("RELAY_BUILD_PROGRAM_ID").expect("Set the public mainnet program ID");
        let alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
        assert!((32..=44).contains(&id.len()) && id.chars().all(|c| alphabet.contains(c)));
        assert_ne!(id, "2nMSesGxkMrD3oShKZ3v8uEDEqymM7q4xMdHBxp7oVMC");
        let path = PathBuf::from(env::var_os("OUT_DIR").unwrap()).join("mainnet_id.rs");
        fs::write(path, format!("declare_id!(\"{id}\");\n")).unwrap();
    }
}
