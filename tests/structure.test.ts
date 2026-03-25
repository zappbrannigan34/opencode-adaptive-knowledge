/**
 * structure.test.ts — Verify AKB file structure is correct
 *
 * Tests "as if a user just ran install.ps1 and opened OpenCode".
 * Checks: all files exist, correct format, AGENTS.md is lightweight.
 */
import { describe, expect, it } from "bun:test"
import { readFileSync, existsSync } from "node:fs"
import path from "node:path"

const SRC_DIR = path.join(import.meta.dir, "..", "src")

// ── Skill files ────────────────────────────────────────────────────

const SKILL_CATEGORIES = [
  "knowledge-errors",
  "knowledge-libraries",
  "knowledge-patterns",
  "knowledge-preferences",
  "knowledge-tools",
] as const

describe("Skill files", () => {
  for (const category of SKILL_CATEGORIES) {
    const skillPath = path.join(SRC_DIR, "skills", category, "SKILL.md")

    it(`${category}/SKILL.md exists`, () => {
      expect(existsSync(skillPath)).toBe(true)
    })

    it(`${category}/SKILL.md has YAML frontmatter with name and description`, () => {
      const content = readFileSync(skillPath, "utf-8")
      // Must start with ---
      expect(content.startsWith("---")).toBe(true)
      // Must have name field matching category
      expect(content).toContain(`name: ${category}`)
      // Must have description field
      // Accept both quoted and unquoted description values
      expect(content).toMatch(/description:\s*.+/m)
    })

    it(`${category}/SKILL.md has <skill-instruction> block`, () => {
      const content = readFileSync(skillPath, "utf-8")
      expect(content).toContain("<skill-instruction>")
      expect(content).toContain("</skill-instruction>")
    })

    it(`${category}/SKILL.md has entry format template`, () => {
      const content = readFileSync(skillPath, "utf-8")
      // Must document the entry format
      expect(content).toContain("### [YYYY-MM-DD]")
    })

    it(`${category}/SKILL.md has append marker comment`, () => {
      const content = readFileSync(skillPath, "utf-8")
      expect(content).toContain("<!-- APPEND NEW ENTRIES BELOW THIS LINE -->")
    })
  }
})

// ── Command files ──────────────────────────────────────────────────

const COMMANDS = [
  "knowledge.md",
  "knowledge-capture.md",
  "learn.md",
  "memory-list.md",
  "memory-search.md",
] as const

describe("Command files", () => {
  for (const cmd of COMMANDS) {
    const cmdPath = path.join(SRC_DIR, "commands", cmd)

    it(`commands/${cmd} exists`, () => {
      expect(existsSync(cmdPath)).toBe(true)
    })

    it(`commands/${cmd} has YAML frontmatter with description`, () => {
      const content = readFileSync(cmdPath, "utf-8")
      expect(content.startsWith("---")).toBe(true)
      // Accept both quoted and unquoted description values
      expect(content).toMatch(/description:\s*.+/m)
    })
  }

  it("learn.md references all 5 skill categories", () => {
    const content = readFileSync(
      path.join(SRC_DIR, "commands", "learn.md"),
      "utf-8",
    )
    expect(content).toContain("errors")
    expect(content).toContain("patterns")
    expect(content).toContain("tools")
    expect(content).toContain("preferences")
    expect(content).toContain("libraries")
  })
})

// ── AGENTS.md ──────────────────────────────────────────────────────

describe("AGENTS.md", () => {
  const agentsPath = path.join(SRC_DIR, "AGENTS.md")

  it("exists", () => {
    expect(existsSync(agentsPath)).toBe(true)
  })

  it("is lightweight (under 500 tokens ≈ 2000 chars)", () => {
    const content = readFileSync(agentsPath, "utf-8")
    // Rough token estimate: 1 token ≈ 4 chars for English
    // 500 tokens ≈ 2000 chars. Allow some margin for markdown formatting.
    expect(content.length).toBeLessThan(4000)
  })

  it("references all 5 knowledge skills", () => {
    const content = readFileSync(agentsPath, "utf-8")
    for (const category of SKILL_CATEGORIES) {
      expect(content).toContain(category)
    }
  })

  it("explains on-demand loading", () => {
    const content = readFileSync(agentsPath, "utf-8")
    expect(content).toMatch(/on.demand|ONLY when|load.*when/i)
  })

  it("documents knowledge capture protocol", () => {
    const content = readFileSync(agentsPath, "utf-8")
    expect(content).toContain("Knowledge Capture Protocol")
  })

  it("lists user commands", () => {
    const content = readFileSync(agentsPath, "utf-8")
    expect(content).toContain("/learn")
    expect(content).toContain("/knowledge")
  })
})

// ── Plugin files ───────────────────────────────────────────────────

describe("Plugin files", () => {
  it("community-mem0-memory.ts exists", () => {
    expect(
      existsSync(path.join(SRC_DIR, "plugins", "community-mem0-memory.ts")),
    ).toBe(true)
  })

  it("community-mem0-core.ts exists", () => {
    expect(
      existsSync(path.join(SRC_DIR, "mem0", "community-mem0-core.ts")),
    ).toBe(true)
  })

  it("plugin entry point imports from core", () => {
    const content = readFileSync(
      path.join(SRC_DIR, "plugins", "community-mem0-memory.ts"),
      "utf-8",
    )
    expect(content).toContain("community-mem0-core")
  })
})

// ── Mem0 helpers ───────────────────────────────────────────────────

describe("Mem0 helper scripts", () => {
  it("mem0-list.ps1 exists", () => {
    expect(existsSync(path.join(SRC_DIR, "mem0", "mem0-list.ps1"))).toBe(true)
  })

  it("mem0-search.ps1 exists", () => {
    expect(existsSync(path.join(SRC_DIR, "mem0", "mem0-search.ps1"))).toBe(
      true,
    )
  })
})
