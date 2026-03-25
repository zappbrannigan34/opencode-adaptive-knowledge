/**
 * session-persistence.test.ts — Verify knowledge persists across sessions
 *
 * KEY INSIGHT: Each OpenCode session is fresh, but file changes persist.
 * This test simulates:
 *   Session 1: Agent learns something → writes to skill file
 *   Session 2: New session starts → reads skill file → knowledge is there
 *
 * Uses temp directories to simulate a clean ~/.config/opencode/ install.
 */
import { afterEach, beforeEach, describe, expect, it } from "bun:test"
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  cpSync,
  rmSync,
  existsSync,
} from "node:fs"
import os from "node:os"
import path from "node:path"

let configDir: string // Simulates ~/.config/opencode/

beforeEach(() => {
  configDir = mkdtempSync(path.join(os.tmpdir(), "akb-session-"))
  // Simulate install: copy all src/ into config dir
  cpSync(path.join(import.meta.dir, "..", "src"), configDir, {
    recursive: true,
  })
})

afterEach(() => {
  rmSync(configDir, { recursive: true, force: true })
})

/**
 * Simulates what happens when OpenCode loads a new session:
 * 1. AGENTS.md is loaded (always)
 * 2. Agent reads the index, sees available skills
 * Returns the AGENTS.md content.
 */
function simulateSessionStart(): string {
  const agentsPath = path.join(configDir, "AGENTS.md")
  return readFileSync(agentsPath, "utf-8")
}

/**
 * Simulates the agent loading a specific skill (on-demand).
 * Returns null if skill doesn't exist.
 */
function simulateLoadSkill(category: string): string | null {
  const skillPath = path.join(
    configDir,
    "skills",
    `knowledge-${category}`,
    "SKILL.md",
  )
  if (!existsSync(skillPath)) return null
  return readFileSync(skillPath, "utf-8")
}

/**
 * Simulates the agent writing a knowledge entry during a session.
 */
function simulateWriteEntry(category: string, entry: string): void {
  const skillPath = path.join(
    configDir,
    "skills",
    `knowledge-${category}`,
    "SKILL.md",
  )
  const content = readFileSync(skillPath, "utf-8")
  const marker = "</skill-instruction>"
  const idx = content.lastIndexOf(marker)
  const updated = content.slice(0, idx) + entry + "\n\n" + content.slice(idx)
  writeFileSync(skillPath, updated, "utf-8")
}

describe("Cross-session persistence", () => {
  it("Session 1: fresh install has zero entries", () => {
    const agentsMd = simulateSessionStart()
    expect(agentsMd).toContain("knowledge-errors")

    const skillContent = simulateLoadSkill("errors")
    expect(skillContent).not.toBeNull()
    // Entries section (after append marker) should be empty
    const afterMarker = skillContent!.split("<!-- APPEND NEW ENTRIES BELOW THIS LINE -->")[1] || ""
    expect(afterMarker).not.toMatch(/^### \[\d{4}/m)
  })

  it("Session 1→2: entry written in session 1 is visible in session 2", () => {
    // --- Session 1 ---
    simulateSessionStart()
    const entry = `### [2026-03-25] PowerShell needs -NoProfile
- **Context**: Running scripts in PowerShell
- **Error**: Profile scripts interfere with automation
- **Root Cause**: PowerShell loads profile.ps1 by default
- **Fix**: Always use -NoProfile flag
- **Tags**: powershell, profile, windows`
    simulateWriteEntry("errors", entry)

    // --- Session 2 (same files on disk, new process) ---
    const agentsMd = simulateSessionStart()
    expect(agentsMd).toContain("knowledge-errors")

    // Agent decides to load the skill
    const skillContent = simulateLoadSkill("errors")
    expect(skillContent).not.toBeNull()
    expect(skillContent!).toContain("PowerShell needs -NoProfile")
    expect(skillContent!).toContain("-NoProfile flag")
  })

  it("Session 1→2→3: entries accumulate across multiple sessions", () => {
    // --- Session 1 ---
    simulateSessionStart()
    simulateWriteEntry(
      "errors",
      `### [2026-03-25] Error from session 1
- **Context**: Session 1
- **Error**: Error 1
- **Root Cause**: Cause 1
- **Fix**: Fix 1
- **Tags**: session1`,
    )

    // --- Session 2 ---
    simulateSessionStart()
    // Verify session 1 entry is there
    let skillContent = simulateLoadSkill("errors")
    expect(skillContent!).toContain("Error from session 1")

    // Add another entry
    simulateWriteEntry(
      "errors",
      `### [2026-03-25] Error from session 2
- **Context**: Session 2
- **Error**: Error 2
- **Root Cause**: Cause 2
- **Fix**: Fix 2
- **Tags**: session2`,
    )

    // --- Session 3 ---
    simulateSessionStart()
    skillContent = simulateLoadSkill("errors")
    expect(skillContent!).toContain("Error from session 1")
    expect(skillContent!).toContain("Error from session 2")
  })

  it("entries in different skills persist independently", () => {
    // --- Session 1: write to errors ---
    simulateSessionStart()
    simulateWriteEntry(
      "errors",
      `### [2026-03-25] Test error
- **Context**: Test
- **Error**: Test error
- **Root Cause**: Test
- **Fix**: Test
- **Tags**: test`,
    )

    // --- Session 2: write to tools ---
    simulateSessionStart()
    simulateWriteEntry(
      "tools",
      `### [2026-03-25] Tool: bun quirk
- **Tool**: Bun
- **Platform**: Windows
- **Issue**: Test issue
- **Correct Usage**: Correct way
- **Tags**: bun`,
    )

    // --- Session 3: verify both ---
    simulateSessionStart()
    const errors = simulateLoadSkill("errors")
    const tools = simulateLoadSkill("tools")
    const patterns = simulateLoadSkill("patterns")

    expect(errors!).toContain("Test error")
    expect(tools!).toContain("bun quirk")
    // Patterns untouched — check only entries section (after append marker)
    const patternsEntries = patterns!.split("<!-- APPEND NEW ENTRIES BELOW THIS LINE -->")[1] || ""
    expect(patternsEntries).not.toMatch(/^### \[\d{4}/m)
  })

  it("AGENTS.md is always lightweight", () => {
    const content = simulateSessionStart()
    // Must be under ~500 tokens ≈ 2000 chars for English text
    // Allow up to 4000 chars since markdown formatting adds overhead
    expect(content.length).toBeLessThan(4000)
    // Must NOT contain actual knowledge entries
    expect(content).not.toContain("Root Cause")
    expect(content).not.toContain("- **Fix**:")
  })

  it("skills are NOT loaded at session start (zero cost)", () => {
    // AGENTS.md should only reference skills, not contain their content
    const agentsMd = simulateSessionStart()
    // Should not contain skill-instruction blocks
    expect(agentsMd).not.toContain("<skill-instruction>")
    expect(agentsMd).not.toContain("</skill-instruction>")
    // But should tell the agent HOW to load skills
    expect(agentsMd).toContain("skill(")
  })
})
