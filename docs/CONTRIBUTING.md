# Contributing to StellarLaunch

Thank you for your interest in contributing!

## Development Workflow

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## Branch Naming

- `feature/` - New features (e.g., `feature/add-token-minting`)
- `fix/` - Bug fixes (e.g., `fix/wallet-connection-issue`)
- `docs/` - Documentation updates (e.g., `docs/update-readme`)
- `refactor/` - Code refactoring (e.g., `refactor/contract-cleanup`)

## Code Standards

- Use TypeScript for all frontend code
- Use Rust with proper error handling for contracts
- Follow existing code style and patterns
- Add comments for complex logic

## Testing Requirements

- Smart contracts: Run `cargo test` before submitting
- Frontend: Ensure no build errors (`npm run build`)
- Lint: Run `npm run lint` for frontend code

## Pull Request Process

1. Update documentation if needed
2. Ensure all tests pass
3. Fill out the PR template
4. Wait for review

## Commit Messages

Use clear, descriptive commit messages:
- `feat: add token deployment form`
- `fix: resolve wallet connection error`
- `docs: update setup instructions`

## Questions?

Open an issue for discussion before starting major changes.