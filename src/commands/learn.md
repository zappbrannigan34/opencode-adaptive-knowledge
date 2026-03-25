---
description: "Quick-add a learning to the knowledge base. Usage: /learn <category>: <description>"
argument-hint: "errors: glob on Windows needs forward slashes"
---

Parse the user's input to extract category and learning content.

**Input format**: `<category>: <description>`

**Valid categories**: `errors`, `patterns`, `tools`, `preferences`, `libraries`

**Your task:**

1. Parse `$ARGUMENTS` to extract category and description
   - Format: `<category>: <description>`
   - If no category prefix, infer the best category from content
   - If ambiguous, ask the user

2. Load the target skill to see existing entries:
   ```
   skill(name="knowledge-<category>")
   ```

3. Read the skill file:
   ```
   Read("~/.config/opencode/skills/knowledge-<category>/SKILL.md")
   ```

4. Append a new entry at the END of the file (before `</skill-instruction>`), following the entry format defined in the skill.
   - Use today's date: `### [YYYY-MM-DD] <title>`
   - Fill in all fields from the entry template
   - Use `Edit` tool to append

5. Confirm to the user what was saved and where.

**Example usage:**
- `/learn errors: glob() on Windows fails with backslash paths — use forward slashes`
- `/learn tools: opencode skills are at ~/.config/opencode/skills/*/SKILL.md`
- `/learn preferences: user prefers Russian language for explanations`

**Knowledge file paths:**
- `C:\Users\zap\.config\opencode\skills\knowledge-errors\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-patterns\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-tools\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-preferences\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-libraries\SKILL.md`
