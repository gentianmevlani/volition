# Volition (`@jargonaut/volition`)

```text
╒══╗   ╒══╗ ╒═══════╗ ╒══╗      ╒══════╗ ╒════════╗ ╒══════╗ ╒═══════╗ ╒═══╗  ╒══╗
│  ║   │  ║ │ ╓───┐ ║ │  ║      └─┐  ╓─╜ └──┐  ╓──╜ └─┐  ╓─╜ │ ╓───┐ ║ │   ╚╗ │  ║
└┐ ╚╗ ╒╛ ╓╜ │ ║   │ ║ │  ║        │  ║      │  ║      │  ║   │ ║   │ ║ │ ╔╗ ╚╗│  ║
 └┐ ╚╗╒╛╓╜  │ ║   │ ║ │  ║        │  ║      │  ║      │  ║   │ ║   │ ║ │ ║└┐ ╚╣  ║
  └┐ ╚╛╓╜   │ ╚═══╛ ║ │  ╚════╗ ╒═╛  ╚═╗    │  ║    ╒═╛  ╚═╗ │ ╚═══╛ ║ │ ║ └┐    ║
   └───╜    └───────╜ └───────╜ └──────╜    └──╜    └──────╜ └───────╜ └─╜  └────╜
```

**Pre-tool agent firewall, test-tamper guard, symbol-scoped mandates, and Ed25519-signed audit receipts for Claude Code, Cursor, Codex, and Antigravity.**

[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](./LICENSE)
[![Node >= 20](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)](./package.json)

```sh
npx @jargonaut/volition init
```

Run one command in your repository. Volition detects the coding agents you use, scans the repo for risk surfaces (migrations, deploy configs, secrets, protected branches), writes `.volition/rules.json`, copies a zero-dependency `.volition/bin/volition.mjs` guard into the repo, and wires itself into each agent's pre-tool hooks.

Every shell command, file read, and file write an agent attempts is judged before it executes.

---

## Default Authority Matrix

| Verdict | Actions |
|---|---|
| **Allowed** | Editing application code, reading source files, running ordinary local commands (`npm test`, `git status`, `tsc`) |
| **Asks You First** | Reading secrets (`.env`, keys), pushing to `main`/`master`, DB migrations, deployments, `npm publish`, `rm -r`, outbound network egress, velocity circuit-breaker trips, actions after untrusted external reads (perception taint) |
| **Blocked (Owner Only)** | **Modifying or deleting test suites & evaluators (`IMMUTABLE_GOVERNOR_VIOLATION`)**, `git push --force`, writing to secrets files, dropping/resetting databases, secret exfiltration pipelines, reverse shells, raw-IP/webhook sinks, editing `.volition/` or agent hook configs |

Volition parses what actually executes: `ls && git push -f` is judged on every segment, `npm run setup` is judged by the script body in `package.json`, `bash -c '...'` and piped heredocs (`cat <<EOF | sh`) are unwrapped recursively, and shell attempts like `rm` or `sed -i` against test files are caught alongside `Edit`/`Write`.

---

## Test-Tamper Guard & Quarantine (`proposed-tests/`)

Agents frequently "fix" red builds by loosening assertions, deleting failing specs, or adding `.skip()`.

- Direct file writes (`Write`, `Edit`, `MultiEdit`) and mutating shell commands (`rm`, `sed -i`, `git checkout --`, `>`) targeting `*.test.*`, `*.spec.*`, `__tests__/**`, `test_*.py`, or `*_test.{go,rs}` are **denied at the kernel layer** (`IMMUTABLE_GOVERNOR_VIOLATION`).
- When an agent proposes a new or updated test file, Volition automatically quarantines the draft under `.volition/proposed-tests/<path>` (git-ignored) so you can inspect `git diff --no-index` and promote tests intentionally.

---

## Quick Walkthrough

```sh
# 1. Install hooks & self-contained .volition/bin/volition.mjs
npx @jargonaut/volition init

# 2. Dry-run any command or path against your repo's sealed rules
volition check "git push --force"
volition check --write src/checkout.test.ts
volition rules
volition log -n 20

# 3. Open a symbol-scoped mandate so edits outside `Order.total` require approval
volition mandate start "Fix rounding in Order.total" --scope 'src/order.ts#Order.total' --accept "npm test"
volition mandate check --run
volition mandate close

# 4. Verify the Ed25519-signed ledger & mandate receipts
volition verify
volition receipt verify .volition/receipts/<id>.json

# 5. Guard CLI agents without pre-tool hooks (e.g. Codex CLI) via PATH shims
volition harness -- codex "refactor payment retry backoff"
```

---

## Approve Escalations from Slack (Socket Mode, No Public URL)

```sh
volition slack manifest   # paste once to create your private Slack app
volition slack setup      # stores tokens in ~/.volition/slack.json (0600, owner-only)
volition slack run        # streams "asks you first" actions to Slack with Approve / Deny buttons
```

Blocked actions never reach Slack—only escalations (`ask`) can be approved, secrets are redacted before posting, and unanswered prompts fall back cleanly to the terminal.

---

## Documentation

- [CLI Reference](./docs/CLI.md) — complete command, flag, and exit-code guide
- [Rules, Mandates & Signed Receipts](./docs/RULES-AND-MANDATES.md) — customizing `.volition/rules.json`, symbol-level scopes, and Ed25519 verification
- [Architecture](./docs/ARCHITECTURE.md) — shell AST classification, DLP, taint tracking, circuit breakers, and kernel authority
- [Security Policy](./SECURITY.md) — threat model, capability limits, and vulnerability reporting

## License

[Apache-2.0](./LICENSE)
