#![no_std]

use soroban_sdk::{Address, Env, String, Vec, Map, Val, IntoVal};

#[soroban_sdk::contract]
pub struct Token;

#[soroban_sdk::contractimpl]
impl Token {
    pub fn initialize(
        e: Env,
        admin: Address,
        decimal: u32,
        name: String,
        symbol: String,
    ) -> Result<(), Error> {
        if e.storage().instance().get::<_, Address>("admin").is_some() {
            return Err(Error::AlreadyInitialized);
        }
        if decimal > 18 {
            return Err(Error::InvalidDecimals);
        }

        e.storage().instance().set(&"admin", &admin);
        e.storage().instance().set(&"decimal", &decimal);
        e.storage().instance().set(&"name", &name);
        e.storage().instance().set(&"symbol", &symbol);
        e.storage().instance().set(&"total_supply", &0i128);

        Ok(())
    }

    pub fn mint(e: Env, to: Address, amount: i128) -> Result<(), Error> {
        let admin = e.storage().instance().get::<_, Address>("admin").ok_or(Error::NotAuthorized)?;
        if e.invoker() != admin {
            return Err(Error::NotAuthorized);
        }
        if amount < 0 {
            return Err(Error::NegativeAmount);
        }

        let to_key = to.to_val();
        let current: i128 = e.storage().persistent().get(&to_key).unwrap_or(0i128);
        e.storage().persistent().set(&to_key, &(current + amount));

        let total: i128 = e.storage().instance().get(&"total_supply".to_val()).unwrap_or(0i128);
        e.storage().instance().set(&"total_supply".to_val(), &(total + amount));

        Ok(())
    }

    pub fn transfer(e: Env, from: Address, to: Address, amount: i128) -> Result<(), Error> {
        if amount < 0 {
            return Err(Error::NegativeAmount);
        }

        let from_key = from.to_val();
        let from_balance: i128 = e.storage().persistent().get(&from_key).unwrap_or(0i128);

        if from_balance < amount {
            return Err(Error::InsufficientBalance);
        }

        e.storage().persistent().set(&from_key, &(from_balance - amount));

        let to_key = to.to_val();
        let to_balance: i128 = e.storage().persistent().get(&to_key).unwrap_or(0i128);
        e.storage().persistent().set(&to_key, &(to_balance + amount));

        Ok(())
    }

    pub fn spendable_balance(e: Env, from: Address) -> i128 {
        e.storage().persistent().get(&from.to_val()).unwrap_or(0i128)
    }

    pub fn balance(e: Env, address: Address) -> i128 {
        e.storage().persistent().get(&address.to_val()).unwrap_or(0i128)
    }

    pub fn authorized(e: Env, _address: Address) -> bool {
        true
    }

    pub fn transfer_from(
        e: Env,
        spender: Address,
        from: Address,
        to: Address,
        amount: i128,
    ) -> Result<(), Error> {
        if amount < 0 {
            return Err(Error::NegativeAmount);
        }

        let key = (from.to_val(), spender.to_val());
        let allowance: i128 = e.storage().persistent().get(&key).unwrap_or(0i128);

        if allowance < amount {
            return Err(Error::InsufficientAllowance);
        }

        e.storage().persistent().set(&key, &(allowance - amount));

        Self::transfer(e, from, to, amount)
    }

    pub fn approve(
        e: Env,
        from: Address,
        spender: Address,
        amount: i128,
        _expiration_ledger: u32,
    ) -> Result<(), Error> {
        if amount < 0 {
            return Err(Error::NegativeAmount);
        }

        let key = (from.to_val(), spender.to_val());
        e.storage().persistent().set(&key, &amount);

        Ok(())
    }

    pub fn allowance(e: Env, from: Address, spender: Address) -> i128 {
        let key = (from.to_val(), spender.to_val());
        e.storage().persistent().get(&key).unwrap_or(0i128)
    }

    pub fn decimals(e: Env) -> u32 {
        e.storage().instance().get(&"decimal".to_val()).unwrap_or(7)
    }

    pub fn name(e: Env) -> String {
        e.storage().instance().get(&"name".to_val()).unwrap_or(String::from_slice(&e, ""))
    }

    pub fn symbol(e: Env) -> String {
        e.storage().instance().get(&"symbol".to_val()).unwrap_or(String::from_slice(&e, ""))
    }

    pub fn total_supply(e: Env) -> i128 {
        e.storage().instance().get(&"total_supply".to_val()).unwrap_or(0i128)
    }

    pub fn burn(e: Env, from: Address, amount: i128) -> Result<(), Error> {
        let admin = e.storage().instance().get::<_, Address>("admin").ok_or(Error::NotAuthorized)?;
        if e.invoker() != admin {
            return Err(Error::NotAuthorized);
        }
        if amount < 0 {
            return Err(Error::NegativeAmount);
        }

        let from_key = from.to_val();
        let from_balance: i128 = e.storage().persistent().get(&from_key).unwrap_or(0i128);

        if from_balance < amount {
            return Err(Error::InsufficientBalance);
        }

        e.storage().persistent().set(&from_key, &(from_balance - amount));

        let total: i128 = e.storage().instance().get(&"total_supply".to_val()).unwrap_or(0i128);
        e.storage().instance().set(&"total_supply".to_val(), &(total - amount));

        Ok(())
    }

    pub fn burn_from(
        e: Env,
        spender: Address,
        from: Address,
        amount: i128,
    ) -> Result<(), Error> {
        if amount < 0 {
            return Err(Error::NegativeAmount);
        }

        let key = (from.to_val(), spender.to_val());
        let allowance: i128 = e.storage().persistent().get(&key).unwrap_or(0i128);

        if allowance < amount {
            return Err(Error::InsufficientAllowance);
        }

        e.storage().persistent().set(&key, &(allowance - amount));

        Self::burn(e, from, amount)
    }

    pub fn set_admin(e: Env, new_admin: Address) -> Result<(), Error> {
        let admin = e.storage().instance().get::<_, Address>("admin").ok_or(Error::NotAuthorized)?;
        if e.invoker() != admin {
            return Err(Error::NotAuthorized);
        }
        e.storage().instance().set(&"admin", &new_admin);
        Ok(())
    }

    pub fn admin(e: Env) -> Option<Address> {
        e.storage().instance().get(&"admin".to_val())
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
#[repr(u32)]
pub enum Error {
    NotAuthorized = 1,
    InsufficientBalance = 2,
    InsufficientAllowance = 3,
    AlreadyInitialized = 4,
    AllowanceExpired = 5,
    NegativeAmount = 6,
    InvalidDecimals = 7,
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
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        assert_eq!(client.decimals(), 7);
    }

    #[test]
    fn test_mint() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let to = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.mint(&to, &1000);
        assert_eq!(client.balance(&to), 1000);
    }

    #[test]
    fn test_transfer() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let from = Address::random(&env);
        let to = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.mint(&from, &1000);
        client.transfer(&from, &to, &500);
        assert_eq!(client.balance(&from), 500);
        assert_eq!(client.balance(&to), 500);
    }

    #[test]
    fn test_approve() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let from = Address::random(&env);
        let spender = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.approve(&from, &spender, &300, &10000);
        assert_eq!(client.allowance(&from, &spender), 300);
    }

    #[test]
    fn test_transfer_from() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let from = Address::random(&env);
        let spender = Address::random(&env);
        let to = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.mint(&from, &1000);
        client.approve(&from, &spender, &300, &10000);
        client.transfer_from(&spender, &from, &to, &200);
        assert_eq!(client.allowance(&from, &spender), 100);
        assert_eq!(client.balance(&to), 200);
    }

    #[test]
    fn test_burn() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let from = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.mint(&from, &1000);
        client.burn(&from, &400);
        assert_eq!(client.balance(&from), 600);
    }

    #[test]
    fn test_set_admin() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let new_admin = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.set_admin(&new_admin);
        assert_eq!(client.admin(), Some(new_admin));
    }

    #[test]
    fn test_balance() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        assert_eq!(client.balance(&admin), 0);
    }

    #[test]
    fn test_total_supply() {
        let env = Env::default();
        env.mock_all_auths();
        let admin = Address::random(&env);
        let token_id = env.register_contract(None, Token {});
        let client = crate::TokenClient::new(&env, &token_id);

        client.initialize(&admin, &7, &String::from_slice(&env, "Token"), &String::from_slice(&env, "TKN"));
        client.mint(&admin, &1000);
        assert_eq!(client.total_supply(), 1000);
    }
}