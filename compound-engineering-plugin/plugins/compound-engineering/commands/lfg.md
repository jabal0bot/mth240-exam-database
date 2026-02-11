---
name: lfg
description: Full autonomous engineering workflow using Arkived agents
argument-hint: "[feature description]"
disable-model-invocation: true
---

Run these slash commands in order. Do not do anything else.

1. `/ralph-wiggum:ralph-loop "finish all slash commands" --completion-promise "DONE"`
2. `/arkived:brainstorm $ARGUMENTS` (skip if user already knows what they want)
3. `/arkived:plan $ARGUMENTS`
4. `/arkived:deepen-plan`
5. `/arkived:work`
6. `/arkived:review`
7. `/arkived:resolve-todo-parallel`
8. `/arkived:test-browser`
9. `/arkived:feature-video`
10. Output `<promise>DONE</promise>` when video is in PR

Start with step 1 now.
