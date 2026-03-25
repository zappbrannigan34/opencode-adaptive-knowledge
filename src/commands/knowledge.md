---
description: "Show available knowledge skills and entry counts"
---

Show the Adaptive Knowledge Base index with entry counts per category.

**Your task:**

1. Read each knowledge skill file and count the `###` entries:
   - `C:\Users\zap\.config\opencode\skills\knowledge-errors\SKILL.md`
   - `C:\Users\zap\.config\opencode\skills\knowledge-patterns\SKILL.md`
   - `C:\Users\zap\.config\opencode\skills\knowledge-tools\SKILL.md`
   - `C:\Users\zap\.config\opencode\skills\knowledge-preferences\SKILL.md`
   - `C:\Users\zap\.config\opencode\skills\knowledge-libraries\SKILL.md`

2. Display a summary table:

```
| Skill | Entries | Load Command |
|---|---|---|
| knowledge-errors | N | skill(name="knowledge-errors") |
| knowledge-patterns | N | skill(name="knowledge-patterns") |
| knowledge-tools | N | skill(name="knowledge-tools") |
| knowledge-preferences | N | skill(name="knowledge-preferences") |
| knowledge-libraries | N | skill(name="knowledge-libraries") |
```

3. Show total entries and remind:
   - Use `/learn <category>: <description>` to add new entries
   - Use `/knowledge-capture` at end of session to extract all learnings
   - Skills are loaded on-demand — they cost 0 tokens until loaded
