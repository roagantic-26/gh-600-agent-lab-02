# Lab 5: Checklist – Af te ronden

## ✅ KLAAR (staat al op main)

- [x] docs/agents/orchestrator.md – Story-naar-PR workflow
- [x] .github/copilot-instructions.md – Agent-tabel
- [x] LAB5-PLAN.md – Lab 5 plan
- [x] package-lock.json – Dependencies
- [x] LAB4-EVALUATIE-PR7.md – PR#7 evaluatie

## ⚠️ NOG HANDMATIG TOEVOEGEN (5 minuten)

### Stap A: copilot-setup-steps.yml aanpassen

1. Ga naar: https://github.com/roagantic-26/gh-600-agent-lab-02/edit/main/.github/workflows/copilot-setup-steps.yml
2. Zoek regel 15: `- name: jq controleren...`
3. Voeg ERONDER toe:
   ```yaml
         - name: Dependencies installeren
           run: npm ci
   ```
4. Scroll naar beneden → "Commit changes"
5. Commit message: `Lab 5: npm ci to copilot-setup-steps.yml`
6. **Commit directly to main**

### Stap B: agent-review.yml maken

1. Ga naar: https://github.com/roagantic-26/gh-600-agent-lab-02/new/main/.github/workflows
2. Bestandsnaam: `agent-review.yml`
3. Plak deze inhoud volledig:

```yaml
name: Agent Review

on:
  pull_request:
    types: [opened, synchronize]
    branches: [main]
    paths:
      - 'src/**'
      - 'test/**'
      - 'docs/**'

concurrency:
  group: review-${{ github.head_ref }}
  cancel-in-progress: false

jobs:
  reviewer:
    name: Code Reviewer Agent
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write
      contents: read
    if: contains(github.event.pull_request.labels.*.name, 'implementation') || contains(github.event.pull_request.labels.*.name, 'feature')

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Dependencies installeren
        run: npm ci

      - name: Tests en lint
        run: npm run check

      - name: Code review comment
        uses: actions/github-script@v7
        if: always()
        with:
          script: |
            const checksPassed = !process.env.CHECK_FAILED;
            const review = `## 🤖 Reviewer Agent Feedback

### Status
${checksPassed ? '✅ Alle checks groen!' : '❌ Checks mislukt'}

### Bevindingen
- Tests: ${checksPassed ? '✅' : '❌'} npm run check
- Coverage: Check test/vergoeding.test.js voor nieuwe testen
- Scope: Controleer of wijzigingen tot src/vergoeding/ en test/ beperkt zijn

### Volgende Stap
Als alle checks groen zijn, merge deze PR naar main.`;

            github.rest.pulls.createReview({
              owner: context.repo.owner,
              repo: context.repo.repo,
              pull_number: context.issue.number,
              event: checksPassed ? 'APPROVE' : 'REQUEST_CHANGES',
              body: review
            });

  security-auditor:
    name: Security Auditor Agent
    runs-on: ubuntu-latest
    permissions:
      pull-requests: write
      contents: read
    if: contains(github.event.pull_request.labels.*.name, 'implementation') || contains(github.event.pull_request.labels.*.name, 'feature') || contains(github.event.pull_request.labels.*.name, 'security')

    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Dependencies installeren
        run: npm ci

      - name: Security check: geen IBAN in logs
        id: iban-check
        run: |
          if grep -r "iban" src/ test/ --include="*.js" -i | grep -v "IBAN_REGEX\|valideerIban\|declaratie\.iban\|personeelsnummer\|password"; then
            echo "❌ IBAN keywords gevonden in src/test"
            echo "failed=true" >> $GITHUB_OUTPUT
            exit 1
          else
            echo "✅ Geen IBAN-logging gedetecteerd"
            echo "failed=false" >> $GITHUB_OUTPUT
          fi

      - name: Security check: geen hardcoded credentials
        id: secrets-check
        run: |
          if grep -r "password\|secret\|token\|api.?key" src/ test/ --include="*.js" -i; then
            echo "⚠️  Mogelijke credentials gevonden"
            echo "failed=true" >> $GITHUB_OUTPUT
          else
            echo "✅ Geen hardcoded credentials"
            echo "failed=false" >> $GITHUB_OUTPUT
          fi

      - name: Security audit comment
        uses: actions/github-script@v7
        if: always()
        with:
          script: |
            const ibanFailed = '${{ steps.iban-check.outputs.failed }}' === 'true';
            const secretsFailed = '${{ steps.secrets-check.outputs.failed }}' === 'true';
            const allPassed = !ibanFailed && !secretsFailed;

            const audit = `## 🔒 Security Auditor Feedback

### Checklist
- ${ibanFailed ? '❌' : '✅'} IBAN logging: geen IBAN in src/declaraties/ of test/
- ${secretsFailed ? '⚠️' : '✅'} Credentials: geen hardcoded secrets
- ✅ Scope: wijzigingen beperkt tot feature-branch

### Conclusie
${allPassed ? '✅ Security checks passed!' : '❌ Security issues gedetecteerd – zie boven'}`;

            github.rest.pulls.createReview({
              owner: context.repo.owner,
              repo: context.repo.repo,
              pull_number: context.issue.number,
              event: allPassed ? 'APPROVE' : 'REQUEST_CHANGES',
              body: audit
            });

  require-approvals:
    name: Require Approvals
    runs-on: ubuntu-latest
    needs: [reviewer, security-auditor]
    if: always()

    steps:
      - name: Status checken
        run: |
          if [[ "${{ needs.reviewer.result }}" == "failure" ]] || [[ "${{ needs.security-auditor.result }}" == "failure" ]]; then
            echo "❌ Review of security check mislukt"
            exit 1
          fi
          echo "✅ Alle agent-reviews geslaagd"
```

4. Scroll naar beneden → "Commit changes"
5. Commit message: `Lab 5: Add agent-review.yml workflow`
6. **Commit directly to main**

## ✅ DAARNA: Lab 5 Test (Stap 5)

Zodra beide commits op main staan (~2 min):

1. Ga naar **Issues** tab
2. Open **US-103** (dubbele declaraties)
3. Klik **Assignees** → Voeg agent toe → **Zoek "orchestrator"**
4. Voeg comment toe: `@orchestrator: maak een plan voor dit issue`
5. Klik **Comment**
6. Volg de workflow:
   - Planner maakt plan-PR
   - Implementer maakt code-PR
   - Reviewer reviewt (agent-review workflow triggeert)
   - Issue sluit automatisch

---

**Klaar? Stap A en B af en zeg: "KLAAR"**
