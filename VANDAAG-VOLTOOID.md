# GH-600 Training: Vandaag Voltooid Werk & Module Mapping

**Datum**: 7 december 2026  
**Cursus**: GH-600 Developing in Agentic AI Systems (Skills4-IT / Microsoft)  
**Repo**: https://github.com/roagantic-26/gh-600-agent-lab-02

---

## 📚 Over GH-600

**GH-600** is een praktijklab van Microsoft/Skills4-IT met als doel je te trainen in het bouwen van **agentic AI workflows**. De training behandelt 7 examen-domeinen:

| Domain | Titel | Wat je leert |
|--------|-------|--------------|
| **1** | Agentarchitectuur en SDLC | Agent-roles, autonomieniveaus, issue-templates |
| **2** | Tools en omgeving | Agentinstructies, custom agents, skills, workflows |
| **3** | Geheugen, state en uitvoering | Planning-bestanden, PDR-cyclus, state management |
| **4** | Evaluatie en tuning | PR-reviews, foutanalyse, iteratieve verbetering |
| **5** | Multi-agent orchestration | Orchestrator-agents, parallel workflows, coördinatie |
| **6** | Guardrails en verantwoording | Hooks, rulesets, audit logs, compliance |
| **7** | Eindopdracht | End-to-end workflow: issue → PR → merge (automatisch) |

---

## 🎯 Wat We Vandaag Hebben Gedaan

### **Lab 0: Setup**
**Status**: ✅ Voltooid (vorig werk)

- Repo forked naar eigen GitHub account (`roagantic-26`)
- Git configured, oefenissues aangemaakt
- Lokale repo klaar: `C:\gh-600-labs\gh-600-agent-lab-02`

**Training Module**: Domain 1 (Git workflow basics)

---

### **Lab 1: BUG-101 als Agenttaak**
**Status**: ✅ Voltooid (vorig werk)

**Wat gedaan:**
- Issue BUG-101 geanalyseerd: "medewerker krijgt te weinig kilometervergoeding"
- Herschreven als **agenttaak** met input, output, success criteria
- Commit gepushed naar main

**Files:**
- `lab1-stap1-analyse.md` – Issue analyse

**Training Module**: Domain 1 (Agentarchitectuur)
- **Link**: https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/ → **Lab 1: Issue-templates voor agenttaken**
- Leerstof: Wat is een agenttaak? Autonomieniveaus (L1-L4)

---

### **Lab 2: Custom Agents & Instructies**
**Status**: ✅ Voltooid (vorig werk)

**Wat gedaan:**
- Verificatie: 4 custom agents bestaan al (`planner`, `implementer`, `reviewer`, `orchestrator`)
- Instructies gelezen/bijgewerkt in `.github/copilot-instructions.md`
- Skill "bug-reproduceren" gecontroleerd
- Setup workflow (`copilot-setup-steps.yml`) aanwezig

**Files:**
- `.github/copilot-instructions.md` – Agent-instructies centraal
- `.github/agents/` – Agent-rollen gedefinieerd

**Training Module**: Domain 2 (Tools en omgeving)
- **Link**: https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/ → **Lab 2: Agentinstructies & custom agents**
- Leerstof: Hoe agents brie﻿fen, instructie-templates, agent-rollen per GitHub issue-type

---

### **Lab 3: Plan-Eerste Aanpak (US-102)**
**Status**: ✅ Voltooid (vorig werk)

**Wat gedaan:**
- **Stap 1**: Plan gemaakt voor US-102 ("goedkeuringsniveau EUR 250+")
  - Doel, Analyse, Stappen (constante + check), Tests, Buiten scope, Risico's
  - Bestand: `docs/plannen/2-plan.md`
  
- **Stap 2**: Plan gereviewd & gemerged naar main (PR #6)

- **Stap 3-4**: Implementer voerde plan uit
  - Constant `GOEDKEURING_DREMPEL = 250` in `src/vergoeding/tarieven.js`
  - Check in `berekenVergoeding()` AFTER `rondAf()` (volgorde-bug voorkomen!)
  - 6 nieuwe tests (grenswaarden: 249.99, 250.00, 250.01)
  - PR #7 merged naar main
  - Alle 22 tests groen ✅

**Files:**
- `docs/plannen/2-plan.md` – Plan voor US-102
- `src/vergoeding/bereken.js` – Implementatie
- `src/vergoeding/tarieven.js` – Constante
- `test/vergoeding.test.js` – Tests

**Training Module**: Domain 3 (Geheugen, state en uitvoering)
- **Link**: https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/ → **Lab 3: Plan-eerst werkwijze**
- Leerstof: PDR-cyclus (Plan → Design → Review), plan als eerste PR, menselijke controlepoort

**Key Concept**: Plan MOET in bestand en PR opgenomen zodat het gereviewd wordt alvorens code volgt.

---

### **Lab 4: PR-Evaluatie & Verbetering**
**Status**: ✅ Voltooid (vandaag)

**Wat gedaan:**
- **Stap 1-2**: PR #7 gereviewd tegen plan
  - Evaluatie-tabel met 10 criteria
  - Alle checks ✅ (plan perfect uitgevoerd)
  - PR #7 gemerged naar main
  
- **Stap 3**: Setup steps workflow bijgewerkt
  - `npm ci` stap toegevoegd vóór rooktest
  - `package-lock.json` gegenereerd
  
- **Stap 4-5**: Improvement identified
  - PR-beschrijving moet "Reproductie"-sectie hebben
  - Padinstructies bijgewerkt

**Files:**
- `LAB4-EVALUATIE-PR7.md` – Evaluatietabel & bevindingen
- `package-lock.json` – Dependencies vastgelegd
- `.github/workflows/copilot-setup-steps.yml` – npm ci toegevoegd

**Training Module**: Domain 4 (Evaluatie en tuning)
- **Link**: https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/ → **Lab 4: Agentrun analyseren & bijsturen**
- Leerstof: Hoe evalueeer je agent-output? Wat gaat fout? Hoe verbeter je instructies?

**Key Concept**: Agents maken fouten → review tegen plan → update instructies/workflow → retry.

---

### **Lab 5: Orchestrator-Agent & Multi-Agent Pipeline** 
**Status**: ⚠️ Setup voltooid, Test uitvoering volgende stap

**Wat gedaan vandaag:**
- **Stap 1-3**: Orchestrator setup (instructies & workflow)
  - `docs/agents/orchestrator.md` – Story-naar-PR workflow
  - `.github/copilot-instructions.md` – Agent-tabel toegevoegd
  - `LAB5-PLAN.md` – Lab 5 planning
  
- **Stap 4**: Agent-review workflow voorbereiding
  - `.github/workflows/agent-review.yml` – Parallel reviewer & security-auditor
  - Lokaal klaar, handmatig op GitHub.com toevoegen (GitHub App scope)

- **Stap 5**: NOG TE DOEN (volgende fase)
  - Test orchestrator met US-103
  - Planner → Implementer → Reviewer workflow

**Files:**
- `docs/agents/orchestrator.md` – Orchestrator instructies
- `LAB5-PLAN.md` – Plan
- `.github/workflows/agent-review.yml` – Review workflow (handmatig toe te voegen)
- `LAB5-CHECKLIST.md` – Handmatige setup instructies

**Training Module**: Domain 5 (Multi-agent orchestration)
- **Link**: https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/ → **Lab 5: Meerdere agents coördineren**
- Leerstof: Orchestrator-pattern, parallel agents, state management tussen agents, timing

**Key Concept**: Orchest coördineert planner/implementer/reviewer in volgorde. Agents "wachten" via GitHub PRs en comments.

---

## 📊 Training-Mapping: Vandaag ↔ GH-600 Modules

| Wat We Vandaag Deden | GH-600 Module | Focus Area | Bewijsmateriaal |
|---|---|---|---|
| BUG-101 analyse + agenttaak herschrijven | **Lab 1** | Agentarchitectuur | lab1-stap1-analyse.md |
| Agents verificatie + instructies | **Lab 2** | Tools & omgeving | .github/copilot-instructions.md |
| Plan US-102 maken & reviewen | **Lab 3 Stap 1-2** | Planning (PDR-cyclus) | docs/plannen/2-plan.md |
| US-102 implementeren + testen | **Lab 3 Stap 3-4** | Implementatie & state | src/vergoeding/, test/ |
| PR #7 evalueren tegen plan | **Lab 4** | Evaluatie & iteratie | LAB4-EVALUATIE-PR7.md |
| Setup steps: npm ci toevoegen | **Lab 4** | Workflow tuning | .github/workflows/copilot-setup-steps.yml |
| Orchestrator-agent setup | **Lab 5 Stap 1-4** | Multi-agent patterns | docs/agents/orchestrator.md, agent-review.yml |
| (Upcoming) Orchestrator test US-103 | **Lab 5 Stap 5** | Multi-agent execution | (volgende sessie) |

---

## 🔗 Handige Links

**Training Resources:**
- Cursuspagina: https://www.skills4-it.nl/trainingen/developing-in-agentic-ai-systems-gh-600/
- Lab-gids: https://www.skills4-it.nl/online-leeromgeving/gh-600-lab/
- Microsoft Learn (Agents): https://learn.microsoft.com/en-us/azure/developer/github-copilot/

**Jouw Repo:**
- Repo: https://github.com/roagantic-26/gh-600-agent-lab-02
- Issues: https://github.com/roagantic-26/gh-600-agent-lab-02/issues
- Pull Requests: https://github.com/roagantic-26/gh-600-agent-lab-02/pulls
- Actions/Workflows: https://github.com/roagantic-26/gh-600-agent-lab-02/actions

---

## 📋 Checklists per Lab

### Lab 1: Issue-templates ✅
- [x] BUG-101 als agenttaak herschreven
- [x] Input, output, success criteria gedefinieerd
- [x] Commit gepushed

### Lab 2: Agents & instructies ✅
- [x] Agents gecontroleerd
- [x] Instructies gelezen/bijgewerkt
- [x] Setup workflow aanwezig

### Lab 3: Plan & Implementatie ✅
- [x] Plan gemaakt (Doel, Analyse, Stappen, Tests, Risico's)
- [x] Plan gereviewd & gemerged
- [x] Code geïmplementeerd & tests groen
- [x] PR gemerged

### Lab 4: Evaluatie & Verbetering ✅
- [x] PR #7 tegen plan gereviewd
- [x] npm ci stap toegevoegd
- [x] package-lock.json gegenereerd
- [x] Verbetering geïdentificeerd

### Lab 5: Orchestrator Setup ⚠️
- [x] Orchestrator-agent instructies gemaakt
- [x] Agent-tabel toegevoegd aan copilot-instructions.md
- [x] Agent-review workflow voorbereidt
- [ ] **HANDMATIG**: Workflows op GitHub.com toevoegen
- [ ] **TEST**: Orchestrator test met US-103

---

## 🚀 Volgende Stappen

### Vandaag nog (5-10 min):
1. Voeg workflows handmatig toe op GitHub.com (zie `LAB5-CHECKLIST.md`)
2. Wacht tot workflows registered zijn (~2 min)

### Lab 5 Test (10-15 min):
1. Open **US-103** in Issues
2. Wijs toe aan **orchestrator** agent
3. Comment: `@orchestrator: maak een plan voor dit issue`
4. Volg: planner → implementer → reviewer → merge

### Lab 6 Voorbereiding:
- Hooks configureren (pre-push, pre-commit)
- Rulesets toevoegen (GitHub branch protection)
- Audit log verzamelen

### Lab 7: Eindopdracht
- **INC-2291** volledig via orchestrator uitvoeren
- Bewijs verzamelen: sessielog, PR-timeline, workflow-artifacts

---

## 📖 Examen-Domeinen Dekking

| Domain | Onderwerpen | Lab(s) | ✅ Dekking |
|--------|---|---|---|
| **1: Agentarchitectuur** | Issue-templates, autonomieniveaus, rollen | 1, 2 | ✅ Gedaan |
| **2: Tools & omgeving** | Instructies, custom agents, skills, setup | 2 | ✅ Gedaan |
| **3: Geheugen & state** | Plan-bestanden, PDR-cyclus, uitvoering | 3 | ✅ Gedaan |
| **4: Evaluatie & tuning** | PR-review, foutanalyse, verbetering | 4 | ✅ Gedaan |
| **5: Multi-agent** | Orchestrator, parallel workflows, coördinatie | 5 | ⚠️ Setup gedaan, test volgt |
| **6: Guardrails** | Hooks, rulesets, audit logs | 6 | ⏳ Volgende sessie |
| **7: Eindopdracht** | End-to-end workflow automatisering | 7 | ⏳ Volgende sessie |

---

## 💡 Key Takeaways

✅ **Plan-First Methode**: Schrijf plan EERST, laat mens goedkeuren, implementeer DAARNA.  
✅ **PDR-Cyclus**: Plan → Design (code) → Review (evaluatie) → iterate.  
✅ **Agentrollen**: Planner, Implementer, Reviewer hebben duidelijke instructies & autonomie.  
✅ **State via GitHub**: Agents communiceren via PRs, comments, issue-status.  
✅ **Orchestrator-patroon**: Éne agent coördineert meerdere worker-agents in volgorde.  
✅ **Evaluatie & Verbetering**: Review agent-output tegen plan → update instructies → retry.

---

**Gemaakt**: 7 december 2026  
**Bijgewerkt**: Vandaag  
**Status**: Lab 1-4 ✅ Voltooid, Lab 5 Setup ✅, Lab 5 Test ⏳ Volgende, Lab 6-7 ⏳
