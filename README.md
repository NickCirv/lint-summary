![Banner](banner.svg)

# lint-summary
> Beautiful ESLint, TSC, and Biome reports. Groups by rule, top offenders, trend tracking.

```bash
npx lint-summary
npx lint-summary --fix
```

```
lint-summary · ESLint · src/
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Overview: 41 errors · 23 warnings · 18 files

Top Violations:
  no-console                ████████████  23    fixable ✓
  no-unused-vars            █████████░░░  18    fixable ✓
  prefer-const              ██████░░░░░░  12    fixable ✓

Worst Files:
  src/legacy/api.js           14 violations
  src/utils/helpers.js         9 violations

Trend: ↓ 12 fewer errors than last run ✓
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Commands
| Command | Description |
|---------|-------------|
| `lint-summary` | Run linter and show report |
| `--fix` | Auto-fix fixable issues |
| `--linter eslint\|tsc\|biome` | Explicit linter |
| `--path <dir>` | Run on specific path |
| `--only-errors` | Hide warnings |
| `--group-by rule\|file` | Group results by rule or file |
| `--format json\|table\|minimal` | Output format |
| `--ci` | Exit 1 on errors |
| `--threshold errors:N,warnings:N` | Exit 1 if thresholds exceeded |

## Install
```bash
npx lint-summary
npm install -g lint-summary
```

---
**Zero dependencies** · **Node 18+** · Made by [NickCirv](https://github.com/NickCirv) · MIT
