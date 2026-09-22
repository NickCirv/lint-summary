![lint-summary — Nicholas Ashkar repository collection](assets/nicholas-ashkar/banner.png)

# lint-summary

Group local linter findings into a readable report with saved run history.


<a id="usage"></a>

## What it does

Runs ESLint, TypeScript or Biome through npx, normalizes findings and reports by rule/file with optional thresholds. --fix asks supported tools to modify files. See the pinned [implementation](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/index.js).


<a id="install"></a>

## Quickstart

Node requirement from the inspected manifest: **`>=20`**. Install and configure the intended linter in the target project first. Runs write a local history file; --fix also changes source.

The following example is **source-inspected, not executed**. It uses a pinned checkout; npm package publication is not assumed. Replace project paths or provide the stated input fixtures before running it.

```bash
git clone https://github.com/NickCirv/lint-summary.git
cd lint-summary
git checkout fea03ab2b944921c3827042e734b74adfc6e99fb
npm install --ignore-scripts
node index.js --linter eslint --path src --format json
```

Dependencies are installed with lifecycle scripts disabled in this recipe. Read the package scripts before enabling any lifecycle step required by your environment.

## Usage and reference

`lint-summary` | `lints` are the executable names declared by the package. [Command reference](docs/REFERENCE.md) covers source-backed options and entry points.

| Control | Behavior in the inspected implementation |
| --- | --- |
| `--linter NAME` | Choose eslint, tsc or biome |
| `--path PATH` | Select target for tools that accept it |
| `--fix` | Allow linter fixes |
| `--ci` | Fail reported errors |
| `--threshold TEXT` | Set error/warning limits |

## Limits and operational notes

npx can fetch packages when a tool is absent. The TypeScript branch runs tsc --noEmit for the project rather than applying --path as a file scope. Report parsing depends on the selected tool output version.

## Development

No runtime checks were executed for this documentation review. The committed smoke test checks entrypoint JavaScript syntax; it does not exercise the command behavior.

| Script | Declared command |
| --- | --- |
| `test` | `node --test` |

Work from the pinned source, keep changes focused, and reproduce the affected behavior with a small fixture before proposing a change. Existing contribution and security policies remain authoritative where present.

## Research and status

[Research record](docs/RESEARCH.md) identifies the inspected revision, source evidence, documentation disposition and verification gaps. Static inspection supports the descriptions here; runtime behavior, dependency installation and current hosted services remain unverified.

## License and author

[License](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/LICENSE)

[Nicholas Ashkar](https://nicholashkar.com) · Applied AI, systems and consulting.
