# lint-summary — command reference

[Overview](../README.md) · [Research record](RESEARCH.md)

Describes revision `fea03ab2b944921c3827042e734b74adfc6e99fb`. Commands are source-inspected; no execution results are asserted.

## Workflow

Runs ESLint, TypeScript or Biome through npx, normalizes findings and reports by rule/file with optional thresholds. --fix asks supported tools to modify files.

Install and configure the intended linter in the target project first. Runs write a local history file; --fix also changes source.

```bash
node index.js --linter eslint --path src --format json
```

## Commands and controls

| Control | Behavior in the inspected implementation |
| --- | --- |
| `--linter NAME` | Choose eslint, tsc or biome |
| `--path PATH` | Select target for tools that accept it |
| `--fix` | Allow linter fixes |
| `--ci` | Fail reported errors |
| `--threshold TEXT` | Set error/warning limits |

## Interpretation and side effects

npx can fetch packages when a tool is absent. The TypeScript branch runs tsc --noEmit for the project rather than applying --path as a file scope. Report parsing depends on the selected tool output version.

## Implementation reference

- [package.json](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/package.json)
- [index.js](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/index.js)
- [test/smoke.test.js](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/test/smoke.test.js)
