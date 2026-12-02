# Architecture

## Defense-in-Depth Layers

```text
Agent Tool Call (Bash / Read / Write / Edit / MultiEdit)
        │
        ▼
1. Classifier (`classify.ts`)
   ├─ Hub / signing key tamper check (`~/.volition/*`)
   ├─ Velocity & blast-radius circuit breaker (`breaker.ts`)
   ├─ Perception taint check for indirect prompt injection (`taint.ts`)
   ├─ Recursive shell splitter (`&&`, `||`, `;`, `|`, `$(...)`, backticks, heredocs, `bash -c`, `npm run`)
   ├─ Content DLP & pipeline secret exfiltration detector (`dlp.ts`)
   ├─ Raw-IP, reverse-shell & webhook sink detector (`egress.ts`)
   └─ Existing test-suite & evaluator path detector (`edit_existing_test`)
        │
        ▼
2. Volition Authority Kernel (`decide.ts` + `@wholestack/volition-contract`)
   ├─ Evaluates every proposed action against sealed `.volition/rules.json`
   ├─ Enforces `IMMUTABLE_GOVERNOR_VIOLATION` on test/benchmark/evaluator mutations
   └─ Takes strictest verdict across compound actions (`deny` > `ask` > `allow`)
        │
        ▼
3. Quarantine, Ledger & Escalation (`guard.ts`)
   ├─ Quarantines blocked test drafts into `.volition/proposed-tests/<rel>`
   ├─ Appends hash-chained + Ed25519-signed entry to `.volition/ledger.jsonl`
   └─ Routes `ask` verdicts to Hub / Slack Socket Mode or native agent prompt
```

## Fail-Safe Semantics

- **Strictest-verdict composition**: A compound shell command (`echo ok && git push --force`) produces one action per segment; a single `deny` blocks the entire command.
- **Taint & breaker never downgrade a `deny`**: Session-level escalations (`circuit_breaker_tripped`, `tainted_privilege_escalation`) are appended alongside classified actions rather than replacing them, so an `ask` escalation can never soften an `exfiltrate_secret` `deny`.
- **Corrupted or missing rules fail closed/ask**: If `.volition/rules.json` is invalid JSON or fails authority compilation, Volition refuses to allow calls silently—escalating where the host supports interactive prompts and blocking where it does not.
