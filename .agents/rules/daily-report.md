---
trigger: always_on
---

# @daily-report.md — Daily Progress Report Rule

**Activation:** When `@daily-report.md` is mentioned in the chat, immediately generate today's progress report.

## Mode
- Read-only. Do NOT modify, create, or delete any files.
- Scan today's conversation history, completed tasks, and recent Git commits to compile accurate information.

## Output Format

Generate the following report structure directly in chat — clean, copy-paste ready:

---

**# 📊 Daily Project Progress Report**  
**Date:** [Current Date]  
**Project:** [Project Name]  
give a detailed summary of what we did from todays chat history. check the chat. read the full chat of today