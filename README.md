# StellarLaunch

No-Code Token Launchpad on Stellar (Soroban)

## Overview

StellarLaunch is a no-code token deployment platform built on Stellar. Anyone can deploy a fully compliant SEP-0041 token to the Stellar network in under two minutes, with no Rust knowledge, no CLI, and no prior blockchain experience required.

## Project Structure

```
stellarlaunch/
├── contracts/
│   ├── token/          # SEP-0041 compliant token contract
│   └── factory/        # Factory contract for deploying tokens
├── frontend/           # Next.js 14 frontend
│   ├── app/           # App router pages
│   ├── lib/           # Stellar and contract utilities
│   └── components/    # React components
├── docs/              # Documentation
└── README.md
```

## Prerequisites

- Rust 1.70+
- Node.js 18+
- Soroban CLI (`soroban`)
- Freighter Wallet browser extension

## Smart Contract Setup

### 1. Build Token Contract

```bash
cd contracts/token
cargo build --target wasm32-unknown-unknown --release
```

### 2. Build Factory Contract

```bash
cd contracts/factory
cargo build --target wasm32-unknown-unknown --release
```

### 3. Deploy to Testnet

First, set up your Stellar keys:
```bash
soroban keys generate --global testnet account
```

Deploy the token contract WASM:
```bash
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/token.wasm \
  --source testnet \
  --network testnet
```

Deploy the factory contract:
```bash
soroban contract deploy \
  --wasm target/wasm32-unknown-unknown/release/factory.wasm \
  --source testnet \
  --network testnet
```

### 4. Initialize Factory

Get the token contract WASM hash:
```bash
soroban contract inspect target/wasm32-unknown-unknown/release/token.wasm hash
```

Initialize the factory with the WASM hash:
```bash
soroban contract invoke \
  <factory_contract_id> \
  --source testnet \
  --network testnet \
  initialize \
  --token_wasm_hash <wasm_hash>
```

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env.local` and fill in the values:

```env
NEXT_PUBLIC_FACTORY_CONTRACT_ID=<your_factory_contract_id>
NEXT_PUBLIC_TOKEN_WASM_HASH=<your_token_wasm_hash>
NEXT_PUBLIC_NETWORK=testnet
NEXT_PUBLIC_HORIZON_URL=https://horizon-testnet.stellar.org
NEXT_PUBLIC_SOROBAN_RPC=https://soroban-testnet.stellar.org
```

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

### 4. Build for Production

```bash
npm run build
npm run start
```

## Features

### MVP Features

- Token deployment with SEP-0041 compliance
- Factory pattern for token instances
- Token explorer with balance checking
- Admin panel for token management
- Wallet connection via Freighter

### Coming Soon

- Vesting schedules
- Token locking
- Airdrop tooling
- Analytics dashboard

## Testing

### Run Contract Tests

```bash
cd contracts/token
cargo test

cd ../factory
cargo test
```

## Technology Stack

- **Smart Contracts**: Rust / Soroban SDK
- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Wallet**: Freighter
- **Blockchain**: Stellar Testnet

## License

MIT

## Contributing

See CONTRIBUTING.md for contribution guidelines.