# Factory Contract

Factory contract for deploying token contracts on Stellar/Soroban.

## Functions

- `initialize(token_wasm_hash)` - Initialize factory with token WASM hash
- `deploy_token(name, symbol, decimals, total_supply, salt)` - Deploy new token
- `get_token(index)` - Get token record by index
- `get_token_count()` - Get total token count
- `get_tokens_by_admin(admin)` - Get all tokens deployed by admin

## Stubs (Not Implemented)

- `deploy_with_vesting` - Deploy token with vesting schedule
- `deploy_with_lock` - Deploy token with time lock
- `airdrop` - Batch transfer tokens

## Build

```bash
cargo build --target wasm32-unknown-unknown --release
```