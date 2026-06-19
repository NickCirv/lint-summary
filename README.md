<div align="center">

# lint-summary

**Readable ESLint, TSC, and Biome reports — grouped by rule, ranked by severity, with run-to-run trend tracking.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue?labelColor=0B0A09)](LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?labelColor=0B0A09)](package.json)
[![Node](https://img.shields.io/badge/node-%3E%3D18-339933?labelColor=0B0A09)](package.json)

</div>

## Install

```bash
npx github:NickCirv/lint-summary
```

## Usage

```bash
# Auto-detect linter and show report
npx github:NickCirv/lint-summary

# Fix fixable issues, then report
npx github:NickCirv/lint-summary --fix

# Target a specific path, group by file, exit 1 in CI
npx github:NickCirv/lint-summary --path src/ --ci --threshold errors:0,warnings:50
```

```
lint-summary · ESLINT · src/
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Overview: 41 errors · 23 warnings · 18 files

Top Violations:
  no-console                ████████████   23    fixable ✓
  no-unused-vars            █████████░░░   18    fixable ✓
  prefer-const              ██████░░░░░░   12    fixable ✓

Worst Files:
  src/legacy/api.js           14 violations
  src/utils/helpers.js         9 violations

Trend: ↓ 12 fewer errors than last run ✓
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

| Flag | Description |
|------|-------------|
| `--linter eslint\|tsc\|biome` | Explicit linter (auto-detected from project if omitted) |
| `--path <dir>` | Run on a specific path (default: `.`) |
| `--fix` | Auto-fix fixable issues, then re-analyze |
| `--only-errors` | Hide warnings from output |
| `--group-by rule\|file` | Group results by rule or file (default: `rule`) |
| `--format json\|table\|minimal` | Output format (default: `table`) |
| `--ci` | Exit 1 if any errors found |
| `--threshold errors:N,warnings:N` | Exit 1 if thresholds exceeded |

## What it does

lint-summary runs your existing linter (ESLint, TSC, or Biome — auto-detected from your project) and reformats the output into a ranked, bar-chart-style report. Violations are grouped by rule with fixability flags, worst files are surfaced at a glance, and each run is diffed against the previous one so you can see whether the codebase is getting cleaner or noisier over time.

---
<sub>Zero dependencies · Node 18+ · MIT · by <a href="https://github.com/NickCirv">NickCirv</a></sub>
