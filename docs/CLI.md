# CLI Reference (`@jargonaut/volition`)

Binary: `volition` (and repo-local `.volition/bin/volition.mjs` written by `volition init`).

## Setup & Inspection

| Command | Description |
|---|---|
| `volition init [--agent claude-code,cursor,antigravity] [--dry-run] [--reset-rules] [--dir <repo>]` | Scans the repo, writes `.volition/rules.json` + `.volition/bin/volition.mjs`, creates `~/.volition/signing-key.pem` (Ed25519), and merges agent pre-tool hooks |
| `volition check "<command>"` | Evaluates a shell command against `.volition/rules.json` and prints the per-action breakdown (`ALLOW`, `ASKS YOU`, or `BLOCKED`) |
| `volition check --read <path> \| --write <path>` | Evaluates a file read or file write against the repo's sealed rules |
| `volition rules` | Summarizes `.volition/rules.json` in plain English (`Allowed`, `Asks you first`, `Blocked`) |
| `volition log [-n <count>]` | Displays recent guard decisions from `.volition/log.jsonl` |

## Security Audits, Taint & Ledger Verification

| Command | Description |
|---|---|
| `volition verify [--signer <fingerprint>] [--json]` | Verifies the SHA-256 hash chain and Ed25519 signatures across `.volition/ledger.jsonl` |
| `volition audit [--exfil-test] [--json]` | Audits hook integrity, signing keys, and optional synthetic exfiltration probes |
| `volition taint [clear] [--json]` | Inspects or clears session perception-taint state triggered by reading untrusted external content |
| `volition report [--json]` | Generates a structured governance & compliance summary across recorded decisions |

## Mandates, Receipts & Verdicts

| Command | Description |
|---|---|
| `volition mandate start "<goal>" --scope <glob\|path#Symbol> [--accept "<cmd>"] [--deny]` | Pins an owner-only task mandate to `HEAD` |
| `volition mandate show` | Prints the active mandate and its clauses (callable by agents) |
| `volition mandate check [--run]` | Attributes every diff hunk since base commit to mandate clauses and optionally runs `--accept` commands |
| `volition mandate close` | Seals an Ed25519-signed receipt under `.volition/receipts/<id>.json` (`FULFILLED`, `UNVERIFIED`, `FAILED`, or `OUT_OF_MANDATE`) |
| `volition mandate abandon` | Closes the active mandate without issuing a fulfillment receipt |
| `volition receipt verify <file> [--signer <fingerprint>]` | Verifies an Ed25519 mandate receipt offline |
| `volition verdict record <verdict.json> [--receipt <file>]` | Binds a release verdict to a `FULFILLED` receipt at `HEAD` in the signed ledger |
| `volition verdict list` | Lists recorded release verdicts |

## Harnesses, Remote Approvals & MCP

| Command | Description |
|---|---|
| `volition harness [--agent <id>] [--] <cmd...>` | Wraps any CLI agent (such as Codex CLI) inside PATH shims enforcing `.volition/rules.json` |
| `volition mcp [--dir <repo>]` | Starts a stdio MCP bridge exposing governed execution tools |
| `volition slack <manifest\|setup\|run\|test\|status>` | Configures and runs local Slack Socket Mode approval routing |
| `volition guard --agent <id> [--event <name>]` | Hook entrypoint invoked by Claude Code, Cursor, and Antigravity |
| `volition observe --agent <id>` | Post-tool observation hook recording bounded return metadata |
