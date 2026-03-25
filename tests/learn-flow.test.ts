/**
 * learn-flow.test.ts — Simulate /learn command adding entries
 *
 * Tests "as if a user typed /learn errors: glob fails on Windows".
 * Creates a temp directory, copies skill templates, simulates the agent
 * appending an entry, and verifies the result.
 */
import { afterEach, beforeEach, describe, expect, it } from "bun:test"
import { mkdtempSync, readFileSync, writeFileSync, cpSync, rmSync } from "node:fs"
import os from "node:os"
import path from "node:path"

let tmpDir: string

beforeEach(() => {
  tmpDir = mkdtempSync(path.join(os.tmpdir(), "akb-learn-"))
  // Copy skill templates to temp dir
  cpSync(
    path.join(import.meta.dir, "..", "src", "skills"),
    path.join(tmpDir, "skills"),
    { recursive: true },
  )
})

afterEach(() => {
  rmSync(tmpDir, { recursive: true, force: true })
})

/**
 * Simulates what the agent does when processing /learn:
 * 1. Reads the skill file
 * 2. Finds the append marker
 * 3. Inserts a new entry before </skill-instruction>
 */
function simulateLearn(
  skillDir: string,
  category: string,
  entry: string,
): void {
  const skillPath = path.join(skillDir, `knowledge-${category}`, "SKILL.md")
  const content = readFileSync(skillPath, "utf-8")

  // Insert entry before </skill-instruction>
  const marker = "</skill-instruction>"
  const idx = content.lastIndexOf(marker)
  if (idx === -1) throw new Error(`No ${marker} found in ${skillPath}`)

  const updated = content.slice(0, idx) + entry + "\n\n" + content.slice(idx)
  writeFileSync(skillPath, updated, "utf-8")
}

function countEntries(skillDir: string, category: string): number {
  const skillPath = path.join(skillDir, `knowledge-${category}`, "SKILL.md")
  const content = readFileSync(skillPath, "utf-8")
  // Count ### entries after the append marker
  const markerIdx = content.indexOf("<!-- APPEND NEW ENTRIES BELOW THIS LINE -->")
  if (markerIdx === -1) return 0
  const afterMarker = content.slice(markerIdx)
  return (afterMarker.match(/^### \[/gm) || []).length
}

describe("/learn command simulation", () => {
  it("starts with 0 entries in a fresh skill", () => {
    const count = countEntries(path.join(tmpDir, "skills"), "errors")
    expect(count).toBe(0)
  })

  it("adds an entry to knowledge-errors", () => {
    const entry = `### [2026-03-25] Glob fails on Windows with backslashes
- **Context**: Searching files with glob pattern
- **Error**: ENOENT or access denied on Windows paths
- **Root Cause**: Backslashes in paths not handled by glob
- **Fix**: Use forward slashes in glob patterns
- **Tags**: windows, glob, paths, backslash`

    simulateLearn(path.join(tmpDir, "skills"), "errors", entry)

    const count = countEntries(path.join(tmpDir, "skills"), "errors")
    expect(count).toBe(1)

    const content = readFileSync(
      path.join(tmpDir, "skills", "knowledge-errors", "SKILL.md"),
      "utf-8",
    )
    expect(content).toContain("Glob fails on Windows")
    expect(content).toContain("forward slashes")
  })

  it("adds multiple entries to the same skill", () => {
    const entry1 = `### [2026-03-25] Error 1
- **Context**: Test 1
- **Error**: Error 1
- **Root Cause**: Cause 1
- **Fix**: Fix 1
- **Tags**: test`

    const entry2 = `### [2026-03-25] Error 2
- **Context**: Test 2
- **Error**: Error 2
- **Root Cause**: Cause 2
- **Fix**: Fix 2
- **Tags**: test`

    simulateLearn(path.join(tmpDir, "skills"), "errors", entry1)
    simulateLearn(path.join(tmpDir, "skills"), "errors", entry2)

    const count = countEntries(path.join(tmpDir, "skills"), "errors")
    expect(count).toBe(2)
  })

  it("adds entries to different skill categories", () => {
    const errEntry = `### [2026-03-25] Test error
- **Context**: Testing
- **Error**: Test
- **Root Cause**: Test
- **Fix**: Test
- **Tags**: test`

    const toolEntry = `### [2026-03-25] Tool: bun test quirk
- **Tool**: Bun
- **Platform**: Windows
- **Issue**: Test isolation
- **Correct Usage**: Use beforeEach/afterEach
- **Tags**: bun, test`

    const prefEntry = `### [2026-03-25] User prefers Russian
- **Category**: communication
- **Preference**: Russian language for explanations
- **Context**: All interactions
- **Example**: Объясни на русском
- **Tags**: language, russian`

    simulateLearn(path.join(tmpDir, "skills"), "errors", errEntry)
    simulateLearn(path.join(tmpDir, "skills"), "tools", toolEntry)
    simulateLearn(path.join(tmpDir, "skills"), "preferences", prefEntry)

    expect(countEntries(path.join(tmpDir, "skills"), "errors")).toBe(1)
    expect(countEntries(path.join(tmpDir, "skills"), "tools")).toBe(1)
    expect(countEntries(path.join(tmpDir, "skills"), "preferences")).toBe(1)
    // Others untouched
    expect(countEntries(path.join(tmpDir, "skills"), "libraries")).toBe(0)
    expect(countEntries(path.join(tmpDir, "skills"), "patterns")).toBe(0)
  })

  it("preserves skill-instruction wrapper after adding entries", () => {
    const entry = `### [2026-03-25] Test
- **Context**: Test
- **Error**: Test
- **Root Cause**: Test
- **Fix**: Test
- **Tags**: test`

    simulateLearn(path.join(tmpDir, "skills"), "errors", entry)

    const content = readFileSync(
      path.join(tmpDir, "skills", "knowledge-errors", "SKILL.md"),
      "utf-8",
    )
    expect(content).toContain("<skill-instruction>")
    expect(content).toContain("</skill-instruction>")
    // Entry must be INSIDE the skill-instruction block
    const startIdx = content.indexOf("<skill-instruction>")
    const endIdx = content.indexOf("</skill-instruction>")
    const entryIdx = content.indexOf("### [2026-03-25] Test")
    expect(entryIdx).toBeGreaterThan(startIdx)
    expect(entryIdx).toBeLessThan(endIdx)
  })

  it("preserves YAML frontmatter after adding entries", () => {
    const entry = `### [2026-03-25] Test
- **Context**: Test
- **Error**: Test
- **Root Cause**: Test
- **Fix**: Test
- **Tags**: test`

    simulateLearn(path.join(tmpDir, "skills"), "errors", entry)

    const content = readFileSync(
      path.join(tmpDir, "skills", "knowledge-errors", "SKILL.md"),
      "utf-8",
    )
    expect(content.startsWith("---")).toBe(true)
    expect(content).toContain("name: knowledge-errors")
  })
})
