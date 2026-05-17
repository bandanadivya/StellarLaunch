# Token Contract

SEP-0041 compliant fungible token contract for Stellar/Soroban.

## Functions

- `initialize(admin, decimal, name, symbol)` - Initialize token with metadata
- `mint(to, amount)` - Mint tokens (admin only)
- `transfer(from, to, amount)` - Transfer tokens
- `transfer_from(spender, from, to, amount)` - Transfer with allowance
- `approve(from, spender, amount, expiration_ledger)` - Set allowance
- `allowance(from, spender)` - Get allowance
- `balance(address)` - Get token balance
- `decimals()` - Get decimal places
- `name()` - Get token name
- `symbol()` - Get token symbol
- `total_supply()` - Get total supply
- `burn(from, amount)` - Burn tokens (admin only)
- `burn_from(spender, from, amount)` - Burn with allowance
- `set_admin(new_admin)` - Set new admin
- `admin()` - Get current admin

## Build

```bash
cargo build --target wasm32-unknown-unknown --release
```