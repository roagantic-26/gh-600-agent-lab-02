# Lab 5: Multi-Agent Orchestrator & Review Pipeline

## Doel
Maak een **story-orchestrator** agent die automatisch:
1. Issues aanneemt
2. Plan laat maken (planner)
3. Plan laat reviewen
4. Code laat implementeren (implementer)
5. Code laat reviewen (reviewer + security-auditor parallel)
6. Merge regelt

Plus: GitHub Actions workflow voor **agent-review** (parallel reviewer & security).

## Examendomein
- **Multi-agent patterns**: orchestrator met worker-agents
- **Agentic workflows**: state machine (issue → plan → code → review → merge)
- **Tool use**: agents roepen elkaar aan, reviewers gebruiken code-analysis tools
- **Evaluatie**: werkstroom automatisch testen

## Stap 1: Orchestrator-instructies maken
Maak `docs/agents/orchestrator.md`:
- Input: GitHub issue (story of incident)
- Output: gemerged PR naar main
- Stappen:
  1. Lees het issue, bepaal scope en risico's
  2. Roep **planner** aan → wacht op plan-PR
  3. Roep **implementer** aan → wacht op code-PR
  4. Roep **reviewer** aan → wacht op review en merge
- Foutafhandeling: als stap mislukt, rapporteer in issue-comment

## Stap 2: Voeg orchestrator toe aan instructies
In `.github/copilot-instructions.md`:
- Voeg `orchestrator` toe aan de agentlijst
- Link naar `docs/agents/orchestrator.md`

## Stap 3: Maak agent-review workflow
`.github/workflows/agent-review.yml`:
- Trigger: `pull_request` (op branches `feature/*`)
- Steps:
  1. Checkout code
  2. Parallel: `reviewer` en `security-auditor` agents
  3. Beide laten comments plaatsen
  4. Status checken (alles groen = ready to merge)

## Stap 4: Test orchestrator
1. Neem issue **US-103** (dubbele declaraties + IBAN-logging)
2. Wijs toe aan `story-orchestrator` agent via GitHub UI
3. Volg workflow:
   - Planner maakt plan (plan-PR, US-103 label)
   - Implementer implementeert (code-PR)
   - Reviewer reviewt (agent-review actie in PR)
   - Merge naar main

## Stap 5: Validatie
- [ ] Plan-PR gereviewd & gemerged
- [ ] Code-PR gereviewd & gemerged
- [ ] PR-timeline toont beide agent-comments
- [ ] Issue gesloten (automatisch bij merge)
- [ ] Workflow-artifacts beschikbaar

## Blokkers
- Cloud agents moeten kunnen **communiceren** (een agent wacht op plan-PR, volgende agent pikt het op)
- **State**: orchestrator onthoudt waar het is in workflow (issue-comments gebruiken)
- **Timing**: agent-review workflow moet geactiveerd worden zodra implementer PR maakt
