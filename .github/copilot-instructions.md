# Copilot-instructies

## Architectuur

Dit is een declaratieapp met drie lagen:

```
HTTP API (src/server.js)
  ├─ POST /vergoeding    → berekenVergoeding()
  ├─ POST /declaraties   → registreerDeclaratie()
  └─ GET /health

Domeinlogica
  ├─ src/vergoeding/bereken.js      (bedraagberekening per categorie)
  ├─ src/vergoeding/tarieven.js     (constanten: tarieven, maxima)
  └─ src/declaraties/declaratie.js  (declaratieregistratie)

Tests
  └─ test/              (unit- en API-tests met node:test)
```

**Dataflow:** gebruiker → HTTP POST → validatie → berekening → response.

## Stack

- Node.js 22+, JavaScript met ES-modules, alleen ingebouwde modules (`node:http`, `node:test`, `node:assert/strict`).
- **Geen dependencies** toevoegen.
- Foutafhandeling: `VergoedingFout` en `DeclaratieFout` → 4xx response.

## Commando's

| Wat | Commando |
|---|---|
| **Alle tests** | `npm test` |
| **Één test** | `npm test -- --grep "maaltijd onder het maximum"` |
| **Lint + tests** | `npm run check` |
| **Lint alleen** | `npm run lint` |
| **Server starten** | `npm start` → `http://localhost:3000` |

## API-endpoints

### `GET /health`
Statuscheck.
```
Respons: 200 OK
{ "status": "ok" }
```

### `POST /vergoeding`
Berekent het uit te keren bedrag voor een declaratie.
```
Verzoek: { "categorie": "maaltijd", "bedrag": 18.5 }
Respons: 200 OK
{
  "uitTeKeren": 18.5,
  "opbouw": {
    "categorie": "maaltijd",
    "ingediend": 18.5,
    "maximum": 30,
    "afgetopt": false
  }
}
```
**Categorieën:** `kilometers`, `ov`, `maaltijd`, `hotel`, `opleiding`.

### `POST /declaraties`
Registreert een declaratie (als bon aanwezig of bedrag ≤ 50).
```
Verzoek: {
  "personeelsnummer": "P-123456",
  "iban": "NL91ABNA...",
  "omschrijving": "Lunch na workshop",
  "bedrag": 27.5,
  "bon": true
}
Respons: 201 Created
{ "id": "...", "status": "ingediend" }
```

## Werkwijze

### Tests en bugfixes
1. Schrijf eerst een test die de bug reproduceert en **faalt**.
2. Repareer de bug in `src/`.
3. Verifieer dat de test nu **slaagt**.
4. Voer `npm run check` uit; wacht tot alles groen is.

### Pull requests
- Zet een plan in `docs/plannen/<issuenummer>-plan.md` (vóór de PR).
- **PR-beschrijving moet bevatten:**
  - Gekoppeld issue (bijv. `Closes #42`)
  - Wat is gewijzigd en waarom
  - Resultaten van `npm run check` (slaag/fail)
  - Eventuele risico's of opmerkingen

### Referentie-implementatie
- Vergelijk met `template/oplossing` branch: `git diff main template/oplossing`
- Haal een specifieke file van daar: `git show template/oplossing:src/server.js`

## Code

### Naamgeving & termen
- Nederlandse domeintermen: `declaratie`, `vergoeding`, `categorie`, `bedrag`, `bon`, `iban`, `personeelsnummer`.
- Volg de bestaande code als voorbeeld.

### Constanten
- **Alle** tarieven, percentages en limieten staan in `src/vergoeding/tarieven.js`.
  - `KM_TARIEF` = 0,23 per km
  - `MAX_KM_PER_DECLARATIE` = 150 km
  - `MAXIMUM_PER_CATEGORIE` = max bedrag per categorie
  - `BON_VERPLICHT_BOVEN` = 50 euro
- **Nooit** hardcoded getallen in functies; altijd constanten gebruiken.

### Validatie en errors
- Valideer invoer in functies (`valideer()` in bereken.js).
- Fouten van gebruikers: `throw new VergoedingFout('...')` of `throw new DeclaratieFout('...')`.
- Fouten van het systeem: normale `Error` → 500 response.

### Afronden
- `rondAf()` afronden op centen: `Math.round(bedrag * 100) / 100`.
- **Éénmalig**, aan het eind van de berekening.

## Grenzen

- ✋ **Wijzig NIET:** `.github/workflows/`, `.github/hooks/`, `.github/agents/`, `package.json` (tenzij expliciet gevraagd).
- ✋ **Push NIET** naar `main`.
- ✋ **Log NOOIT** een IBAN, ook niet in objecten of foutmeldingen.

## Agents

Dit project wordt beheerd door vier custom agents:

| Agent | Rol | Instructies |
|---|---|---|
| **planner** | Maakt plan en analyseert risico's | docs/agents/planner.md |
| **implementer** | Implementeert code en tests | docs/agents/implementer.md |
| **reviewer** | Voert agentreview uit | docs/agents/reviewer.md |
| **orchestrator** | Coördineert planner → implementer → reviewer | docs/agents/orchestrator.md |

Agents worden toegewezen via GitHub UI. Zet een comment met `@<agentname>` om hen aan te roepen.

## Handige trefwoorden

Zoeken naar `TODO(#issuenummer)` in src/ zet de linter af. Gebruik die syntax als je TODO's toevoegt.
