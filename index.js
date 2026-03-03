#!/usr/bin/env node
/**
 * lint-summary — Beautiful ESLint, TSC, and Biome reports.
 * Groups by rule, top offenders, trend tracking.
 * Zero dependencies · Node 18+
 */

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, relative } from 'node:path'

// ─── CLI Args ────────────────────────────────────────────────────────────────

const args = process.argv.slice(2)

function getFlag(name) {
  const idx = args.indexOf(name)
  if (idx === -1) return null
  return args[idx + 1] ?? true
}

function hasFlag(name) {
  return args.includes(name)
}

const HELP = hasFlag('--help') || hasFlag('-h')
const LINTER = getFlag('--linter')
const PATH_ARG = getFlag('--path') ?? '.'
const FIX = hasFlag('--fix')
const ONLY_ERRORS = hasFlag('--only-errors')
const GROUP_BY = getFlag('--group-by') ?? 'rule'
const FORMAT = getFlag('--format') ?? 'table'
const CI = hasFlag('--ci')
const THRESHOLD = getFlag('--threshold')
const HISTORY_FILE = '.lint-history.json'

// ─── Help ────────────────────────────────────────────────────────────────────

if (HELP) {
  console.log(`
lint-summary · Beautiful linter reports

Usage:
  npx lint-summary [options]

Options:
  --linter eslint|tsc|biome       Explicit linter (auto-detected if omitted)
  --path <dir>                    Run on specific path (default: .)
  --fix                           Auto-fix fixable issues, then re-analyze
  --only-errors                   Hide warnings from output
  --group-by rule|file            Group results (default: rule)
  --format json|table|minimal     Output format (default: table)
  --ci                            Exit 1 if any errors found
  --threshold errors:N,warnings:N Exit 1 if thresholds exceeded
  --help                          Show this help

Examples:
  npx lint-summary
  npx lint-summary --fix
  npx lint-summary --linter tsc --path src/
  npx lint-summary --ci --threshold errors:0,warnings:50
  npx lint-summary --format json
`)
  process.exit(0)
}

// ─── Colors ──────────────────────────────────────────────────────────────────

const C = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  blue: '\x1b[34m',
  white: '\x1b[37m',
  gray: '\x1b[90m',
}

function colorize(str, ...codes) {
  if (FORMAT === 'json' || FORMAT === 'minimal') return str
  return codes.join('') + str + C.reset
}

// ─── Safe exec helper ─────────────────────────────────────────────────────────
// Uses execFileSync (not exec/shell) to avoid command injection.
// All arguments passed as array, never interpolated into a shell string.

function safeExecFile(bin, argList) {
  try {
    return {
      stdout: execFileSync(bin, argList, {
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      }),
      exitCode: 0,
    }
  } catch (err) {
    return {
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? '',
      exitCode: err.status ?? 1,
    }
  }
}

// ─── Auto-detect linter ───────────────────────────────────────────────────────

function detectLinter() {
  if (LINTER) return LINTER

  if (existsSync('biome.json') || existsSync('biome.jsonc')) return 'biome'

  if (existsSync('package.json')) {
    try {
      const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
      const deps = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
      }
      if (deps['@biomejs/biome']) return 'biome'
      if (deps['eslint']) return 'eslint'
      if (deps['typescript']) return 'tsc'
    } catch {}
  }

  if (existsSync('tsconfig.json')) return 'tsc'

  return 'eslint'
}

// ─── Run linters ─────────────────────────────────────────────────────────────

function runESLint(targetPath) {
  const fixArgs = FIX ? ['--fix'] : []
  const { stdout } = safeExecFile('npx', [
    'eslint',
    '--format',
    'json',
    ...fixArgs,
    targetPath,
  ])

  if (!stdout.trim()) return []

  let parsed
  try {
    parsed = JSON.parse(stdout)
  } catch {
    console.error(colorize('ESLint returned non-JSON output. Is ESLint installed?', C.red))
    process.exit(1)
  }

  const violations = []
  const fixableRules = new Set()

  for (const file of parsed) {
    for (const msg of file.messages) {
      if ((msg.fix || (msg.suggestions && msg.suggestions.length > 0)) && msg.ruleId) {
        fixableRules.add(msg.ruleId)
      }
    }
    for (const msg of file.messages) {
      violations.push({
        filePath: file.filePath,
        ruleId: msg.ruleId ?? '(no rule)',
        severity: msg.severity,
        message: msg.message,
        line: msg.line ?? 0,
        fixable: msg.ruleId ? fixableRules.has(msg.ruleId) : false,
      })
    }
  }

  return violations
}

function runTSC() {
  if (FIX) {
    console.log(colorize('Note: TSC does not support auto-fix.', C.yellow))
  }

  // TSC is invoked via npx (array args, no shell interpolation)
  const { stdout, stderr } = safeExecFile('npx', ['tsc', '--noEmit'])
  const raw = stdout + (stderr ?? '')

  const violations = []
  const lineRegex = /^(.+?)\((\d+),(\d+)\):\s+(error|warning)\s+(TS\d+):\s+(.+)$/gm
  let match
  while ((match = lineRegex.exec(raw)) !== null) {
    const [, filePath, line, , severity, ruleId, message] = match
    violations.push({
      filePath: resolve(filePath),
      ruleId,
      severity: severity === 'error' ? 2 : 1,
      message,
      line: parseInt(line, 10),
      fixable: false,
    })
  }

  return violations
}

function runBiome(targetPath) {
  const fixArgs = FIX ? ['--write'] : []
  const { stdout } = safeExecFile('npx', [
    'biome',
    'check',
    '--reporter=json',
    ...fixArgs,
    targetPath,
  ])

  if (!stdout.trim()) return []

  let parsed
  try {
    parsed = JSON.parse(stdout)
  } catch {
    console.error(colorize('Biome returned non-JSON output. Is Biome installed?', C.red))
    process.exit(1)
  }

  const violations = []
  const diagnostics = parsed.diagnostics ?? []

  for (const diag of diagnostics) {
    const filePath = diag.location?.path?.file ?? '(unknown)'
    const line = diag.location?.span?.start?.line ?? 0
    const severity = diag.severity === 'error' ? 2 : 1
    const ruleId = diag.category ?? '(no rule)'
    const message = diag.description ?? ''
    const fixable = Array.isArray(diag.advices?.advices)
      ? diag.advices.advices.some((a) => a.tag === 'diff')
      : false

    violations.push({
      filePath: resolve(filePath),
      ruleId,
      severity,
      message,
      line,
      fixable,
    })
  }

  return violations
}

// ─── History ─────────────────────────────────────────────────────────────────

function loadHistory() {
  if (!existsSync(HISTORY_FILE)) return []
  try {
    return JSON.parse(readFileSync(HISTORY_FILE, 'utf8'))
  } catch {
    return []
  }
}

function saveHistory(errors, warnings) {
  const history = loadHistory()
  history.push({ ts: Date.now(), errors, warnings })
  const trimmed = history.slice(-50)
  try {
    writeFileSync(HISTORY_FILE, JSON.stringify(trimmed, null, 2))
  } catch {
    // Non-fatal
  }
}

function getLastRun() {
  const history = loadHistory()
  if (history.length < 2) return null
  return history[history.length - 2]
}

// ─── ASCII bar chart ──────────────────────────────────────────────────────────

function barChart(count, max, width = 12) {
  const filled = max > 0 ? Math.round((count / max) * width) : 0
  const empty = width - filled
  return '█'.repeat(filled) + '░'.repeat(empty)
}

// ─── Report rendering ─────────────────────────────────────────────────────────

function renderTable(violations, linter, targetPath) {
  const errors = violations.filter((v) => v.severity === 2)
  const warnings = violations.filter((v) => v.severity === 1)
  const display = ONLY_ERRORS ? errors : violations
  const fileSet = new Set(violations.map((v) => v.filePath))

  const divider = colorize('━'.repeat(40), C.dim)
  const header = colorize(`lint-summary · ${linter.toUpperCase()} · ${targetPath}`, C.bold + C.cyan)

  console.log()
  console.log(header)
  console.log(divider)
  console.log()

  const errStr = colorize(`${errors.length} errors`, C.red + C.bold)
  const warnStr = colorize(`${warnings.length} warnings`, C.yellow)
  const fileStr = colorize(`${fileSet.size} files`, C.white)
  console.log(colorize('Overview: ', C.bold) + `${errStr} · ${warnStr} · ${fileStr}`)
  console.log()

  if (display.length === 0) {
    console.log(colorize('No violations found! ✓', C.green + C.bold))
    console.log()
    console.log(divider)
    return
  }

  if (GROUP_BY === 'rule') {
    const byRule = new Map()
    for (const v of display) {
      if (!byRule.has(v.ruleId)) {
        byRule.set(v.ruleId, { count: 0, fixable: v.fixable, errorCount: 0, warnCount: 0 })
      }
      const entry = byRule.get(v.ruleId)
      entry.count++
      if (v.severity === 2) entry.errorCount++
      else entry.warnCount++
    }

    const sorted = [...byRule.entries()].sort((a, b) => b[1].count - a[1].count)
    const maxCount = sorted[0]?.[1]?.count ?? 1

    console.log(colorize('Top Violations:', C.bold))
    for (const [rule, { count, fixable, errorCount }] of sorted.slice(0, 15)) {
      const bar = barChart(count, maxCount)
      const fixTag = fixable ? colorize('  fixable ✓', C.green) : ''
      const countStr = colorize(String(count).padStart(5), C.white + C.bold)
      const ruleColor = errorCount > 0 ? C.red : C.yellow
      const ruleStr = colorize(rule.padEnd(25), ruleColor)
      console.log(`  ${ruleStr} ${colorize(bar, C.blue)} ${countStr}${fixTag}`)
    }
    console.log()
  }

  if (GROUP_BY === 'file') {
    console.log(colorize('Violations by File:', C.bold))
    const byFile = new Map()
    for (const v of display) {
      if (!byFile.has(v.filePath)) byFile.set(v.filePath, [])
      byFile.get(v.filePath).push(v)
    }
    const sortedFiles = [...byFile.entries()].sort((a, b) => b[1].length - a[1].length)
    for (const [filePath, vs] of sortedFiles.slice(0, 10)) {
      const rel = relative(process.cwd(), filePath) || filePath
      console.log(`  ${colorize(rel, C.white + C.bold)} (${vs.length})`)
      for (const v of vs.slice(0, 5)) {
        const sev = v.severity === 2 ? colorize('error', C.red) : colorize('warn', C.yellow)
        console.log(`    ${colorize(String(v.line).padStart(4), C.gray)}  ${sev}  ${colorize(v.ruleId, C.cyan)}  ${v.message.slice(0, 60)}`)
      }
      if (vs.length > 5) console.log(`    ${colorize(`... ${vs.length - 5} more`, C.gray)}`)
    }
    console.log()
  }

  // Worst files
  const byFile = new Map()
  for (const v of display) {
    if (!byFile.has(v.filePath)) byFile.set(v.filePath, 0)
    byFile.set(v.filePath, byFile.get(v.filePath) + 1)
  }
  const sortedFiles = [...byFile.entries()].sort((a, b) => b[1] - a[1])

  if (GROUP_BY !== 'file') {
    console.log(colorize('Worst Files:', C.bold))
    for (const [filePath, count] of sortedFiles.slice(0, 8)) {
      const rel = relative(process.cwd(), filePath) || filePath
      console.log(`  ${colorize(rel.padEnd(40), C.white)}  ${colorize(String(count), C.yellow + C.bold)} violations`)
    }
    console.log()
  }

  // Error vs Warning breakdown
  if (!ONLY_ERRORS) {
    console.log(colorize('Breakdown:', C.bold))
    const total = errors.length + warnings.length
    const errBar = barChart(errors.length, total, 20)
    const warnBar = barChart(warnings.length, total, 20)
    console.log(`  ${colorize('Errors  ', C.red)}  ${colorize(errBar, C.red)}  ${errors.length}`)
    console.log(`  ${colorize('Warnings', C.yellow)}  ${colorize(warnBar, C.yellow)}  ${warnings.length}`)
    console.log()
  }

  // Trend
  const lastRun = getLastRun()
  if (lastRun) {
    const errDiff = errors.length - lastRun.errors
    const warnDiff = warnings.length - lastRun.warnings
    const errSign = errDiff > 0 ? '+' : ''

    let trendLine = ''
    if (errDiff === 0 && warnDiff === 0) {
      trendLine = colorize('No change from last run', C.gray)
    } else {
      const parts = []
      if (errDiff !== 0) {
        const errColor = errDiff > 0 ? C.red : C.green
        parts.push(colorize(`${errSign}${errDiff} errors`, errColor))
      }
      if (warnDiff !== 0) {
        const warnSign = warnDiff > 0 ? '+' : ''
        const warnColor = warnDiff > 0 ? C.yellow : C.green
        parts.push(colorize(`${warnSign}${warnDiff} warnings`, warnColor))
      }
      const arrow = errDiff < 0 ? colorize(' ✓', C.green) : colorize(' ✗', C.red)
      trendLine = parts.join(', ') + ' vs last run' + arrow
    }
    console.log(colorize('Trend: ', C.bold) + trendLine)
    console.log()
  }

  console.log(divider)
}

function renderMinimal(violations) {
  const errors = violations.filter((v) => v.severity === 2)
  const warnings = violations.filter((v) => v.severity === 1)
  const display = ONLY_ERRORS ? errors : violations
  const fileSet = new Set(violations.map((v) => v.filePath))
  console.log(`${errors.length} errors, ${warnings.length} warnings, ${fileSet.size} files`)
  if (display.length > 0) {
    const byRule = new Map()
    for (const v of display) byRule.set(v.ruleId, (byRule.get(v.ruleId) ?? 0) + 1)
    const sorted = [...byRule.entries()].sort((a, b) => b[1] - a[1])
    for (const [rule, count] of sorted.slice(0, 5)) {
      console.log(`  ${rule}: ${count}`)
    }
  }
}

function renderJSON(violations, linter, targetPath) {
  const errors = violations.filter((v) => v.severity === 2)
  const warnings = violations.filter((v) => v.severity === 1)
  const display = ONLY_ERRORS ? errors : violations

  const byRule = new Map()
  for (const v of display) {
    if (!byRule.has(v.ruleId)) byRule.set(v.ruleId, { count: 0, fixable: v.fixable })
    byRule.get(v.ruleId).count++
  }

  const byFile = new Map()
  for (const v of display) byFile.set(v.filePath, (byFile.get(v.filePath) ?? 0) + 1)

  const lastRun = getLastRun()

  console.log(
    JSON.stringify(
      {
        linter,
        path: targetPath,
        summary: {
          errors: errors.length,
          warnings: warnings.length,
          files: new Set(violations.map((v) => v.filePath)).size,
        },
        topRules: [...byRule.entries()]
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 15)
          .map(([rule, { count, fixable }]) => ({ rule, count, fixable })),
        worstFiles: [...byFile.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8)
          .map(([file, count]) => ({ file: relative(process.cwd(), file) || file, count })),
        trend: lastRun
          ? {
              errorDiff: errors.length - lastRun.errors,
              warningDiff: warnings.length - lastRun.warnings,
            }
          : null,
      },
      null,
      2
    )
  )
}

// ─── Threshold check ──────────────────────────────────────────────────────────

function checkThreshold(errors, warnings) {
  if (!THRESHOLD) return false
  const parts = String(THRESHOLD).split(',')
  let exceeded = false
  for (const part of parts) {
    const [key, val] = part.split(':')
    const limit = parseInt(val, 10)
    if (isNaN(limit)) continue
    if (key === 'errors' && errors > limit) {
      console.error(colorize(`Threshold exceeded: ${errors} errors > limit ${limit}`, C.red))
      exceeded = true
    }
    if (key === 'warnings' && warnings > limit) {
      console.error(colorize(`Threshold exceeded: ${warnings} warnings > limit ${limit}`, C.yellow))
      exceeded = true
    }
  }
  return exceeded
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  const linter = detectLinter()
  const targetPath = PATH_ARG

  let violations = []

  try {
    if (linter === 'eslint') violations = runESLint(targetPath)
    else if (linter === 'tsc') violations = runTSC()
    else if (linter === 'biome') violations = runBiome(targetPath)
    else {
      console.error(colorize(`Unknown linter: ${linter}. Use eslint, tsc, or biome.`, C.red))
      process.exit(1)
    }
  } catch (err) {
    console.error(colorize(`Failed to run ${linter}: ${err.message}`, C.red))
    console.error(colorize('Make sure the linter is installed: npx eslint / npx tsc / npx biome', C.gray))
    process.exit(1)
  }

  const errors = violations.filter((v) => v.severity === 2)
  const warnings = violations.filter((v) => v.severity === 1)

  saveHistory(errors.length, warnings.length)

  if (FORMAT === 'json') {
    renderJSON(violations, linter, targetPath)
  } else if (FORMAT === 'minimal') {
    renderMinimal(violations)
  } else {
    renderTable(violations, linter, targetPath)
  }

  let shouldExit1 = false

  if (CI && errors.length > 0) {
    console.error(colorize(`CI mode: ${errors.length} errors found. Exiting 1.`, C.red))
    shouldExit1 = true
  }

  if (THRESHOLD && checkThreshold(errors.length, warnings.length)) {
    shouldExit1 = true
  }

  if (shouldExit1) process.exit(1)
}

main().catch((err) => {
  console.error(colorize(`Unexpected error: ${err.message}`, C.red))
  process.exit(1)
})
