# lint-summary — research record

## Revision and scope

- Repository: [NickCirv/lint-summary](https://github.com/NickCirv/lint-summary)
- Commit: `fea03ab2b944921c3827042e734b74adfc6e99fb`
- Tree: `040b5351661994243285b578b21c4509a7e8bb97`
- Captured: 6 of 6 eligible text files (all eligible text files).
- Recursive tree truncated: `False`.
- Runtime verification: **unverified**; no repository code, installation or test command was executed.

The captured file inventory is broader than the semantic review. Authoring inspected package metadata, entrypoint/argument handling and implementation paths relevant to the claims below, plus test declarations. This is documentation research, not a line-by-line security audit. Generated/binary artifacts, lockfiles and file types outside the acquisition filter were not inspected.

## Claim and evidence

| Claim | Pinned evidence | Status |
| --- | --- | --- |
| Runtime requirement and executable mapping | [package.json](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/package.json) | verified in manifest; installation unverified |
| Group local linter findings into a readable report with saved run history. | [implementation](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/index.js) | partially verified by static implementation review |
| Operational limits and side effects | [implementation](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/index.js) and source map in [reference](REFERENCE.md) | partially verified; runtime unverified |
| Test command definition | [package.json](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/package.json) | verified as a declaration only |

## Findings carried into the rewrite

npx can fetch packages when a tool is absent. The TypeScript branch runs tsc --noEmit for the project rather than applying --path as a file scope. Report parsing depends on the selected tool output version.

No runtime checks were executed for this documentation review. The committed smoke test checks entrypoint JavaScript syntax; it does not exercise the command behavior.

## Documentation inventory and disposition

| Existing document | Disposition |
| --- | --- |
| [README.md](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/README.md) | Rewritten overview; historical copy remains at this pinned URL. |

New supporting documents: `docs/REFERENCE.md` and `docs/RESEARCH.md`. No original source or protected legal/security file was changed.

## Protected-file evidence

- `LICENSE` SHA-256 `68729cab364d82364078b08d8580ccfa51dc69c81a7d64e8d8d47a1da6c9349d`.

## Remaining verification

Clean installation, useful-command execution, malformed input, side-effect boundaries, platform compatibility and end-to-end tests remain unverified. Package-registry availability and live API destinations were not checked. No performance, customer-adoption, compliance or production-readiness claim is made.

## Captured evidence index

- [LICENSE](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/LICENSE) · blob `05b804beeec7d1a6c933d087387ba4adf6463d93`.
- [README.md](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/README.md) · blob `af98b885531ab20ebd731c74b947effc09fa7751`.
- [package.json](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/package.json) · blob `63b3eed7d91b1c0ac7342d2583c929ab5dd34d0d`.
- [.github/workflows/ci.yml](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/.github/workflows/ci.yml) · blob `44515034a394670de44454a7a1bd2c7ef0c9836e`.
- [index.js](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/index.js) · blob `1851bd3a409421a0d928bd912ca090f6301f1aca`.
- [test/smoke.test.js](https://github.com/NickCirv/lint-summary/blob/fea03ab2b944921c3827042e734b74adfc6e99fb/test/smoke.test.js) · blob `ebbccaaf2583b4850575f835313e4b0afd21bff7`.

## Tree files outside the captured text set

These paths were mapped but their contents were not acquired in this research pass:

- `banner.svg`
