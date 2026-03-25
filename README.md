# Adaptive Knowledge Base (AKB) for OpenCode

Self-learning knowledge management system for [OpenCode](https://opencode.ai) with [oh-my-opencode](https://github.com/code-yeongyu/oh-my-opencode). Automatically captures errors, patterns, and preferences across sessions. Loads knowledge on-demand to save tokens.

## How It Works

```
┌───────────────────────────────────────────────────────────┐
│  AGENTS.md (~200 tokens) — loaded every session           │
│  Contains: skill index + capture protocol                 │
│  "You have knowledge-errors, knowledge-tools, etc."       │
└─────────────────┬─────────────────────────────────────────┘
                  │ agent loads skill when task matches
┌─────────────────▼─────────────────────────────────────────┐
│  Skills (0 tokens until loaded, ~200-500 each)            │
│  ├── knowledge-errors    — past error fixes               │
│  ├── knowledge-patterns  — code conventions               │
│  ├── knowledge-tools     — CLI quirks, tool gotchas       │
│  ├── knowledge-preferences — user style/workflow          │
│  └── knowledge-libraries — library API quirks             │
└─────────────────┬─────────────────────────────────────────┘
                  │ entries appended during sessions
┌─────────────────▼─────────────────────────────────────────┐
│  mem0 plugin (automatic, zero-intervention)               │
│  Captures errors + corrections → semantic recall          │
└───────────────────────────────────────────────────────────┘
```

## Install

### Prerequisites

- [OpenCode](https://opencode.ai) installed
- [oh-my-opencode](https://github.com/code-yeongyu/oh-my-opencode) plugin
- [Bun](https://bun.sh) runtime (for tests and plugin)
- mem0.ai account (free tier) for automatic memory

### Quick Install (PowerShell)

```powershell
git clone https://github.com/zappbrannigan34/opencode-adaptive-knowledge.git
cd opencode-adaptive-knowledge
.\install.ps1
```

### Manual Install

Copy these to `~/.config/opencode/`:

```
src/AGENTS.md         → ~/.config/opencode/AGENTS.md
src/skills/           → ~/.config/opencode/skills/
src/commands/         → ~/.config/opencode/commands/
src/plugins/          → ~/.config/opencode/plugins/
src/mem0/             → ~/.config/opencode/mem0/
```

Create `~/.config/opencode/mem0.local.json` with your mem0 API key:
```json
{
  "baseUrl": "https://api.mem0.ai",
  "localOnly": false,
  "authMode": "token",
  "apiKey": "YOUR_MEM0_API_KEY",
  "userId": "your-username",
  "topK": 3,
  "threshold": 0.55,
  "rerank": true,
  "timeoutMs": 5000
}
```

## Usage

### Automatic (zero effort)

The mem0 plugin hooks into OpenCode automatically:
- Tool errors → classified and saved to mem0
- User corrections → saved to mem0
- Every message → relevant memories recalled and injected

### Commands

| Command | Description |
|---|---|
| `/learn errors: glob fails with backslashes` | Quick-add a knowledge entry |
| `/knowledge` | Show all skills with entry counts |
| `/knowledge-capture` | End-of-session: extract all learnings |
| `/memory-list` | List mem0 cloud memories |
| `/memory-search <query>` | Search mem0 memories |

### Agent Knowledge Capture

The AI agent automatically captures knowledge to skill files when:
1. It fixes an error → appends to `knowledge-errors`
2. User corrects its behavior → appends to `knowledge-preferences`
3. It discovers a code pattern → appends to `knowledge-patterns`
4. It learns a tool quirk → appends to `knowledge-tools`
5. It discovers a library gotcha → appends to `knowledge-libraries`

## Testing

```bash
bun install
bun test
```

Tests simulate real user flows:
- **structure.test.ts** — Verifies all skill/command files exist with correct format
- **learn-flow.test.ts** — Simulates `/learn` adding entries to skill files
- **session-persistence.test.ts** — Verifies knowledge persists across sessions
- **mem0-core.test.ts** — Tests mem0 plugin with mock server

## Project Structure

```
src/
├── AGENTS.md                           # Session-start index (~200 tokens)
├── skills/
│   ├── knowledge-errors/SKILL.md       # Error patterns and fixes
│   ├── knowledge-libraries/SKILL.md    # Library quirks
│   ├── knowledge-patterns/SKILL.md     # Code conventions
│   ├── knowledge-preferences/SKILL.md  # User preferences
│   └── knowledge-tools/SKILL.md        # Tool usage learnings
├── commands/
│   ├── knowledge.md                    # /knowledge command
│   ├── knowledge-capture.md            # /knowledge-capture command
│   ├── learn.md                        # /learn command
│   ├── memory-list.md                  # /memory-list command
│   └── memory-search.md               # /memory-search command
├── plugins/
│   └── community-mem0-memory.ts        # Plugin entry point
└── mem0/
    ├── community-mem0-core.ts          # Core mem0 logic
    ├── mem0-list.ps1                   # PowerShell helper
    └── mem0-search.ps1                 # PowerShell helper
tests/
├── structure.test.ts                   # File structure verification
├── learn-flow.test.ts                  # /learn command simulation
├── session-persistence.test.ts         # Cross-session persistence
└── mem0-core.test.ts                   # Mem0 plugin unit tests
```

## License

MIT
