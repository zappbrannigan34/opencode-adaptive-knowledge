---
description: "End-of-session: extract all learnings from this session and persist to knowledge skills"
---

End-of-session knowledge capture. Review the current session for learnings and persist them.

**Your task:**

1. **Review the session** for any of these events:
   - Errors you fixed → `knowledge-errors`
   - User corrections of your behavior → `knowledge-preferences`
   - Code patterns you discovered → `knowledge-patterns`
   - Tool/CLI quirks you learned → `knowledge-tools`
   - Library-specific issues → `knowledge-libraries`

2. **For each learning found**, ask yourself:
   - Is this generalizable (not just project-specific noise)?
   - Would knowing this prevent a future mistake?
   - Is it already captured in the knowledge base?

3. **If there are learnings to capture:**
   - Read the target skill file
   - Append a properly formatted entry (see entry format in each skill)
   - Use Edit tool to append before `</skill-instruction>`

4. **Report what was captured:**
   - List each learning with its category
   - Show which files were updated
   - If nothing to capture, say so

**Guidelines:**
- Be selective — only capture genuinely useful, reusable knowledge
- Don't capture obvious things or one-off project details
- Each entry should help prevent a future mistake or save time
- Prefer concise, actionable entries over verbose descriptions
- Deduplicate: check existing entries before adding similar ones

**Knowledge file paths:**
- `C:\Users\zap\.config\opencode\skills\knowledge-errors\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-patterns\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-tools\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-preferences\SKILL.md`
- `C:\Users\zap\.config\opencode\skills\knowledge-libraries\SKILL.md`
