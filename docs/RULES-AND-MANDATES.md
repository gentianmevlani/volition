# Rules, Mandates & Signed Receipts

## Editing `.volition/rules.json`

`.volition/rules.json` is an explicit authority contract owned by your team and committed to Git:

- **`actions`**: Permitted actions. Add `"approval": { "always": true }` or a conditional `"when"` predicate (e.g. `branch in ["main", "master"]`) to require human confirmation.
- **`protectedActions`**: Owner-only actions (`force_push`, `edit_secret_file`, `destroy_database`, `change_guardrails`, `edit_existing_test`, `exfiltrate_secret`, `reverse_shell`, `unauthorized_egress`). Agents always receive `DENY`.

Agents cannot modify `.volition/rules.json`, `.claude/settings.json`, `.cursor/hooks.json`, `.agent/hooks.json`, or `~/.volition/*` (`change_guardrails` is owner-only, matched case-insensitively on macOS/Windows).

### Safe Rule Upgrades (`defaults.json`)

When a newer version of `@jargonaut/volition` introduces new default rules, re-running `volition init`:
1. Preserves every custom rule and wording edit in `.volition/rules.json`.
2. Adds only rules never offered before (tracked in `.volition/defaults.json`).
3. Respects intentional deletions—if your team removed an offered default rule, re-running `init` will never re-insert it unless `--reset-rules` is passed.

---

## Symbol-Scoped Mandates

Mandates constrain an agent not just to specific files, but to specific TypeScript/JavaScript AST declarations (`path#Symbol` or `path#Class.method`):

```sh
volition mandate start "Fix tax rounding" \
  --scope "src/Checkout.ts#Checkout.computeTax" \
  --accept "npm test" \
  --deny
```

1. **Live Guard Enforcement**: `Edit` calls replacing lines inside `Checkout.computeTax` pass; edits elsewhere in `src/Checkout.ts` (or whole-file `Write` replacements) escalate or block (`--deny`).
2. **Post-Hoc Git Diff Attribution**: Because shell scripts can touch files outside editor hooks, `volition mandate check` and `volition mandate close` compare `git diff` against the base commit's AST line ranges and flag every out-of-symbol hunk (`src/Checkout.ts:142-149`).
3. **Ed25519 Receipt**: `volition mandate close` signs the mandate hash, diff hash, per-clause attribution, `accept` command exit codes, and ledger tip with `~/.volition/signing-key.pem`.
