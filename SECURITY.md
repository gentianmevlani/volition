# Security Policy

## Known Capability Boundaries

Volition is a deterministic pre-tool authority firewall and cryptographic audit ledger, **not** an OS kernel container:

1. **Tool-Boundary Visibility**: Pre-tool hooks inspect the tool calls an agent proposes (`Bash`, `Read`, `Write`, `Edit`, `MultiEdit`). Once an allowed program starts executing (for example `npm test` executing project code), OS-level filesystem access inside that child process is governed by the OS user account unless paired with an OS sandbox. Mandates (`volition mandate check` / `close`) catch out-of-scope file mutations made via shell scripts by inspecting Git state against the pinned base commit.
2. **Signing Keys & Slack Credentials**: `~/.volition/signing-key.pem` and `~/.volition/slack.json` are created with `0600` owner-only permissions outside the repository, and any agent attempt to read or modify `~/.volition` is classified as `read_secret_file` / `change_guardrails`.

## Reporting a Vulnerability

Please report vulnerabilities privately via GitHub Security Advisories on [Ship-gate/volition](https://github.com/Ship-gate/volition/security).
