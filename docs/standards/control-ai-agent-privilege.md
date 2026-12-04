---
layout: standard
order: 1
title: Control AI agent privilege
date: 2026-12-04
id: SEGAS-00022
tags:
  - Generative AI
  - Artificial intelligence (AI)
  - Security
  - Secure development
related:
  sections:
    - title: Related links
      items:
        - text: Use approved tools only
          href: /standards/use-approved-tools-only/
        - text: Control access to data
          href: /standards/control-access-to-data/
        - text: Take ownership of every AI system
          href: /standards/take-ownership-of-every-ai-system/
        - text: Log and trace agent actions and reasoning
          href: /standards/log-and-trace-agent-actions-and-reasoning/
        - text: Managing secrets
          href: /standards/managing-secrets/
---

Teams must give an artificial intelligence (AI) tool or agent only the access it needs, for only as long as it needs it. Agents must use scoped credentials without seeing them. Agents must only use approved tools and delegate to approved agents. A person must approve any action an agent takes that is hard to reverse, through a control the agent cannot bypass.

This standard applies to all AI agents that teams build, configure or use.

---

## Requirement(s)

- [Agent permissions MUST be scoped to the task and granted just-in-time](#agent-permissions-must-be-scoped-to-the-task-and-granted-just-in-time)
- [Agents MUST use credentials without being able to see them](#agents-must-use-credentials-without-being-able-to-see-them)
- [Agents MUST only use tools on an approved list](#agents-must-only-use-tools-on-an-approved-list)
- [Agents MUST only delegate to agents on an approved list](#agents-must-only-delegate-to-agents-on-an-approved-list)
- [Hard-to-reverse actions MUST have human approval through a gate the agent cannot bypass](#hard-to-reverse-actions-must-have-human-approval-through-a-gate-the-agent-cannot-bypass)

### Agent permissions MUST be scoped to the task and granted just-in-time

Teams must scope an agent's permissions to its specific task. Agents must:

- have only the access their task needs
- have privileges granted just-in-time, meaning for the duration of the task and not left in place indefinitely
- not be able to increase or broaden their own permissions

The owner of an agent should review its permissions regularly to confirm they are still the minimum the task needs.

### Agents MUST use credentials without being able to see them

Teams must give agents credentials through a scoped mechanism that never shows the underlying secret to the agent. Teams must not put real credentials, keys or sensitive information in a prompt.

Agents must not use real keys, certificates or other sensitive credentials. Teams must use synthetic (made-up) equivalents for testing instead.

### Agents MUST only use tools on an approved list

An agent must only use tools that appear on an explicitly approved list for its use case.

Teams must keep the approved tool list under version control. A person must approve any change to the list.

### Agents MUST only delegate to agents on an approved list

An agent must only delegate to other agents that its approved use case explicitly includes.

Teams must keep the list of approved agents under version control. A person must approve any change to the list.

### Hard-to-reverse actions MUST have human approval through a gate the agent cannot bypass

A person must explicitly approve any action an agent takes that would be difficult to reverse, and teams must audit the approval. Teams must enforce this through a gate the agent cannot bypass.

---
