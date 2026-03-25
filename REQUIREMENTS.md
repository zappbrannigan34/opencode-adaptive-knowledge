# Requirements — Adaptive Knowledge Base (AKB) for OpenCode

## Core Problem

Every OpenCode session starts fresh. The AI has zero memory of:
- Past errors and how they were fixed
- User preferences (communication style, tools, conventions)
- Code patterns specific to user's projects
- Library quirks discovered in previous sessions
- Tool usage learnings (CLI syntax, config gotchas)

This causes repeated mistakes, wasted tokens re-discovering the same information, and user frustration.

## Solution Requirements

### R1: Automatic Knowledge Capture

The system MUST automatically capture knowledge during sessions without user intervention:
- **Errors**: Tool execution failures are classified by LLM and saved to mem0
- **Corrections**: When user corrects the AI, the correction is captured
- **Recall**: Relevant past memories are retrieved and injected per-message

Implementation: `community-mem0-memory` plugin with LLM-based classification (not regex).

### R2: On-Demand Knowledge Loading (Token Efficiency)

Knowledge MUST NOT be loaded all at once at session start. This wastes tokens.

Instead:
- **AGENTS.md** (~200 tokens) loads at session start — contains ONLY an index of available skills
- **Skills** load ONLY when the current task matches the skill domain
- Zero-cost until loaded: skills sit on disk as `.md` files

The 5 knowledge categories:
| Skill | When to Load |
|---|---|
| `knowledge-errors` | Debugging, fixing errors, broken builds |
| `knowledge-patterns` | Writing code, following conventions |
| `knowledge-tools` | Using CLI tools, package managers |
| `knowledge-preferences` | User expectations, communication style |
| `knowledge-libraries` | External library quirks, API gotchas |

### R3: Knowledge Persistence Across Sessions

All knowledge persists as files on disk:
- Skill files: `~/.config/opencode/skills/knowledge-*/SKILL.md`
- Mem0 memories: cloud storage via mem0.ai API

Each new session sees all accumulated knowledge because **file changes persist** even though each opencode session is fresh.

### R4: Dual Storage System

Two complementary layers:
1. **Automatic (mem0)**: Zero-effort, captures raw events, semantic search for recall
2. **Curated (skills)**: High-quality entries written by AI, structured format, loaded on-demand

### R5: User Commands

Users can interact with the knowledge system via commands:
- `/learn <category>: <description>` — Quick-add a learning
- `/knowledge` — Show index with entry counts per skill
- `/knowledge-capture` — End-of-session: extract all learnings
- `/memory-list` — List mem0 memories
- `/memory-search <query>` — Search mem0 memories

### R6: Structured Entry Format

Each skill has a defined entry format. Example for errors:
```
### [YYYY-MM-DD] Short title
- **Context**: What was being done
- **Error**: The exact error or symptom
- **Root Cause**: Why it happened
- **Fix**: How to fix it
- **Tags**: comma, separated, keywords
```

### R7: AGENTS.md Must Be Lightweight

AGENTS.md (loaded every session) MUST be:
- Under 500 tokens
- Contains only the skill index + capture protocol
- No user-specific data
- No lengthy instructions

### R8: Install/Uninstall

The system must be installable from the project repo:
- `install.ps1` copies all files to `~/.config/opencode/`
- Does NOT overwrite existing skill entries (merges safely)
- Does NOT include secrets (mem0.local.json with API keys)

### R9: Testability

Tests must simulate real user flows:
- Verify file structure after install
- Verify skills have correct YAML frontmatter and entry format
- Verify `/learn` adds entries to the correct file
- Verify knowledge persists across simulated "sessions" (create temp dir, write, read back)
- Verify mem0 plugin hooks with mock server
- Verify AGENTS.md token budget

### R10: No Claude CLI Dependency

This system works with OpenCode only. NOT Claude CLI. NOT `.claude` directory.
- All config lives in `~/.config/opencode/`
- Skills are OpenCode skills (SKILL.md with YAML frontmatter)
- Commands are OpenCode commands (.md files in commands/)
