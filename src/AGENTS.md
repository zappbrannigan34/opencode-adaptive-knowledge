# Adaptive Knowledge System (AKB)

> This index is loaded at session start. It costs ~200 tokens.
> Knowledge is managed via TWO complementary systems:
> 1. **Automatic** — mem0 plugin captures errors/corrections and injects relevant memories per-message
> 2. **On-demand** — Skills loaded manually via `skill()` tool when task matches

## Automatic Memory (mem0 — zero intervention required)

The `community-mem0-memory` plugin runs automatically via hooks:
- **`tool.execute.after`** → LLM classifies tool output → saves genuine errors to mem0 cloud
- **`chat.message`** → LLM classifies user message → saves corrections/preferences to mem0 cloud
- **`chat.message`** → LLM decides if recall is needed → searches mem0 → injects relevant memories

All classification uses `opencode/gpt-5-nano` (free model) — no regex patterns.

**You don't need to do anything.** Memories are captured and recalled automatically.
Config: `~/.config/opencode/mem0.local.json` | Backend: mem0.ai Platform (community-maintained)

**Manual commands:**
- `/memory-list` — Show all stored memories
- `/memory-search <query>` — Search memories by topic

## On-Demand Knowledge Skills

Load the relevant skill ONLY when working on a matching topic:

| Skill Name | When to Load | Command |
|---|---|---|
| `knowledge-errors` | Debugging, fixing errors, broken builds | `skill(name="knowledge-errors")` |
| `knowledge-patterns` | Writing code, following conventions, refactoring | `skill(name="knowledge-patterns")` |
| `knowledge-tools` | Using CLI tools, package managers, DevOps | `skill(name="knowledge-tools")` |
| `knowledge-preferences` | Unsure about user expectations, communication style | `skill(name="knowledge-preferences")` |
| `knowledge-libraries` | Working with external libraries/frameworks | `skill(name="knowledge-libraries")` |

## Knowledge Capture Protocol

**WHEN to capture (do this AUTOMATICALLY):**

1. **After fixing an error** → Append to `knowledge-errors` skill file
2. **After user corrects you** → Append to `knowledge-preferences` skill file
3. **After discovering a code pattern** → Append to `knowledge-patterns` skill file
4. **After learning a tool quirk** → Append to `knowledge-tools` skill file
5. **After discovering a library gotcha** → Append to `knowledge-libraries` skill file

**HOW to capture:**

1. Load the target skill: `skill(name="knowledge-<category>")`
2. Read the entry format from the skill instructions
3. Append a new `### [YYYY-MM-DD] Title` entry at the END of the skill file using Edit tool
4. The skill file path is: `~/.config/opencode/skills/knowledge-<category>/SKILL.md`

**User commands:**
- `/learn <category>: <description>` — Quick-add a learning
- `/knowledge` — Show this index with entry counts
- `/knowledge-capture` — End-of-session: extract all learnings from this session

## Rules

- **DO NOT** load all knowledge skills at session start — only load when relevant
- **DO** capture learnings immediately when they happen, don't wait
- **DO** check knowledge skills when encountering a familiar-seeming problem
- mem0 handles the AUTOMATIC part — you handle the CURATED skill files part
- Knowledge files are at: `C:\Users\zap\.config\opencode\skills\knowledge-*\SKILL.md`
