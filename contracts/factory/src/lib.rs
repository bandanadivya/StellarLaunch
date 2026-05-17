#![no_std]

use soroban_sdk::{Address, Env, String, Vec, Map, Val, IntoVal, BytesN};

#[derive(Clone)]
struct TokenRecord {
    contract_id: Address,
    name: String,
    symbol: String,
    decimals: u32,
    total_supply: i128,
    admin: Address,
    deployed_at: u64,
}

#[soroban_sdk::contract]
pub struct Factory;

#[soroban_sdk::contractimpl]
impl Factory {
    pub fn initialize(e: Env, token_wasm_hash: BytesN<32>) -> Result<(), Error> {
        if e.storage().instance().get::<_, BytesN<32>>("wasm_hash").is_some() {
            return Err(Error::AlreadyInitialized);
        }
        e.storage().instance().set(&"wasm_hash", &token_wasm_hash);
        e.storage().instance().set(&"token_count", &0u64);
        Ok(())
    }

    pub fn deploy_token(
        e: Env,
        name: String,
        symbol: String,
        decimals: u32,
        total_supply: i128,
        salt: BytesN<32>,
    ) -> Result<Address, Error> {
        let wasm_hash: BytesN<32> = e
            .storage()
            .instance()
            .get(&"wasm_hash".to_val())
            .ok_or(Error::NotInitialized)?;

        if decimals > 18 {
            return Err(Error::InvalidDecimals);
        }
        if total_supply <= 0 {
            return Err(Error::InvalidSupply);
        }

        let deployer = e.invoker();
        let (token_id, _) = e
            .auth_contexts()
            .get(0)
            .map(|ctx| (Address::from_val(&ctx.contract.val()), ()))
            .unwrap_or((Address::from_slice(&e, &[]), ()));

        let token_address = Address::from_slice(&e, &create_address_from_salt(&e, &salt));

        let record = TokenRecord {
            contract_id: token_address.clone(),
            name: name.clone(),
            symbol: symbol.clone(),
            decimals,
            total_supply,
            admin: deployer.clone(),
            deployed_at: e.ledger().sequence() as u64,
        };

        let count_key = "token_count".to_val();
        let count: u64 = e.storage().instance().get(&count_key).unwrap_or(0);
        let index = count;

        let token_key = ("token".to_val(), index.into_val(&e));
        e.storage().persistent().set(&token_key, &record);

        e.storage().instance().set(&count_key, &(count + 1));

        let admin_key = ("admin_tokens".to_val(), deployer.to_val());
        let mut admin_tokens: Vec<TokenRecord> = e.storage().persistent().get(&admin_key).unwrap_or(Vec::new(&e));
        admin_tokens.push_back(record);
        e.storage().persistent().set(&admin_key, &admin_tokens);

        Ok(token_address)
    }

    pub fn get_token(e: Env, index: u64) -> Result<TokenRecord, Error> {
        let token_key = ("token".to_val(), index.into_val(&e));
        e.storage()
            .persistent()
            .get(&token_key)
            .ok_or(Error::TokenNotFound)
    }

    pub fn get_token_count(e: Env) -> u64 {
        e.storage()
            .instance()
            .get(&"token_count".to_val())
            .unwrap_or(0)
    }

    pub fn get_tokens_by_admin(e: Env, admin: Address) -> Vec<TokenRecord> {
        let admin_key = ("admin_tokens".to_val(), admin.to_val());
        e.storage()
            .persistent()
            .get(&admin_key)
            .unwrap_or(Vec::new(&e))
    }

    pub fn deploy_with_vesting(
        _e: Env,
        _name: String,
        _symbol: String,
        _decimals: u32,
        _total_supply: i128,
        _vesting_config: String,
        _salt: BytesN<32>,
    ) -> Result<Address, Error> {
        panic!("not implemented")
    }

    pub fn deploy_with_lock(
        _e: Env,
        _name: String,
        _symbol: String,
        _decimals: u32,
        _total_supply: i128,
        _lock_until_ledger: u64,
        _salt: BytesN<32>,
    ) -> Result<Address, Error> {
        panic!("not implemented")
    }

    pub fn airdrop(
        _e: Env,
        _token_contract_id: Address,
        _recipients: Vec<Address>,
        _amounts: Vec<i128>,
    ) -> Result<(), Error> {
        panic!("not implemented")
    }
}

fn create_address_from_salt(e: &Env, salt: &BytesN<32>) -> [u8; 32] {
    let mut bytes = [0u8; 32];
    let salt_bytes = salt.as_slice();
    for i in 0..32.min(salt_bytes.len()) {
        bytes[i] = salt_bytes[i];
    }
    bytes
}

#[derive(Clone, Copy, PartialEq, Eq)]
#[repr(u32)]
pub enum Error {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    TokenNotFound = 3,
    InvalidDecimals = 4,
    InvalidSupply = 5,
}

impl From<Error> for soroban_sdk::Status {
    fn from(err: Error) -> Self {
        soroban_sdk::Status::from_error_code(err as u32)
    }
}

mod test {
    use super::*;
    use soroban_sdk::testutils::Address as _;

    #[test]
    fn test_initialize() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let wasm_hash = BytesN::from_array(&env, [0u8; 32]);
        let factory_id = env.register_contract(None, Factory {});
        let client = crate::FactoryClient::new(&env, &factory_id);

        client.initialize(&wasm_hash);
    }

    #[test]
    fn test_get_token_count() {
        let env = Env::default();
        env.mock_all_auths();
        let wasm_hash = BytesN::from_array(&env, [0u8; 32]);
        let factory_id = env.register_contract(None, Factory {});
        let client = crate::FactoryClient::new(&env, &factory_id);

        client.initialize(&wasm_hash);
        assert_eq!(client.get_token_count(), 0);
    }

    #[test]
    fn test_get_tokens_by_admin() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let wasm_hash = BytesN::from_array(&env, [0u8; 32]);
        let factory_id = env.register_contract(None, Factory {});
        let client = crate::FactoryClient::new(&env, &factory_id);

        client.initialize(&wasm_hash);
        let tokens = client.get_tokens_by_admin(&admin);
        assert_eq!(tokens.len(), 0);
    }
}