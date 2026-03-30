# pay-audit

Security audit workflows for [remit-md/pay-protocol](https://github.com/remit-md/pay-protocol).

All workflows are **manual-only** (`workflow_dispatch`). Never auto-triggered.

## Quick Start

```bash
# Run the full audit suite (all 4 tools in parallel)
gh workflow run full-audit.yml --repo remit-md/pay-audit

# Run individual tools
gh workflow run slither.yml --repo remit-md/pay-audit
gh workflow run aderyn.yml --repo remit-md/pay-audit
gh workflow run mythril.yml --repo remit-md/pay-audit
gh workflow run halmos.yml --repo remit-md/pay-audit

# Run against a specific branch/commit
gh workflow run slither.yml --repo remit-md/pay-audit -f ref=task/pay-router

# Run Mythril on specific contracts only
gh workflow run mythril.yml --repo remit-md/pay-audit -f contracts="PayTab,PayDirect"
```

Reports are uploaded as workflow artifacts (90-day retention).

## Tools

| Workflow | Tool | What it does |
|----------|------|-------------|
| `slither.yml` | [Slither](https://github.com/crytic/slither) | Static analysis -- 100+ detectors, SARIF output for GitHub Security tab |
| `aderyn.yml` | [Aderyn](https://github.com/Cyfrin/aderyn) | Cyfrin static analysis -- binary install (fast), markdown + JSON reports |
| `mythril.yml` | [Mythril](https://github.com/Consensys/mythril) | Symbolic execution -- all 4 contracts, 300s timeout per contract |
| `halmos.yml` | [Halmos](https://github.com/a16z/halmos) | Symbolic proofs -- exhaustive verification of safety properties |
| `full-audit.yml` | All of the above | Orchestrator -- runs all 4 tools in parallel, combined summary |

## Contracts (4 source + 3 libraries)

### Fund-Holding Contracts
| Contract | Description | Fee |
|----------|-------------|-----|
| `PayTab` | Pre-funded metered account, charge per use | Activation fee + 1% at close |
| `PayDirect` | One-shot USDC transfer | 1% (provider pays) |

### Infrastructure Contracts
| Contract | Description |
|----------|-------------|
| `PayRouter` | UUPS proxy -- x402 settlement, relayer management |
| `PayFee` | UUPS proxy -- tiered fee calculation (1% standard, 0.75% preferred) |

### Libraries
| Library | Purpose |
|---------|---------|
| `PayTypes` | Shared structs, enums, constants |
| `PayErrors` | Custom error definitions |
| `PayEvents` | Event definitions |

## Halmos Symbolic Proofs

Proof source: `test/halmos/PaySymbolicProofs.sol` in the protocol repo.

### Current Proofs (P1-P5)

| ID | Property | Contract | Status |
|----|----------|----------|--------|
| P1 | Fee correctness: `fee + payout == amount`, fee < amount, payout > 0 | PayFee | Active |
| P2 | Direct payment conservation: `provider + fee == amount` | PayDirect | Active |
| P3 | Tab locks exact amount: agent loses exactly `amount` USDC | PayTab | Active |
| P4 | Activation fee formula: `max(MIN_ACT_FEE, amount/100)` | PayTab | Active |
| P5 | No double close: second `closeTab` always reverts | PayTab | Active |

## Configuration

| Setting | Value |
|---------|-------|
| Solidity version | 0.8.24 |
| EVM version | cancun |
| Optimizer | enabled, 200 runs |
| via-IR | enabled |
| Foundry profile | default |

## Notes

- **Private repo**: SARIF upload to GitHub Security tab requires GitHub Advanced Security (GHAS).
- **Mythril timeout**: Default 300s per contract. The full suite (4 contracts) runs in ~20 minutes.
- **Halmos OOM**: Symbolic proofs with complex state may hit memory limits. Increase runner size or reduce solver timeout if needed.
- **Aderyn**: Uses binary installer (not `cargo install`) for fast CI runs (~10s install vs ~15min compile).
