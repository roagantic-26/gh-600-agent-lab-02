# Lab 1 - Stap 1: Wat ontbreekt aan BUG-101?

## De originele melding
"Een collega declareert elke week zijn ritten naar klanten, maar krijgt steeds net iets minder terug dan hij zelf uitrekent."

## Drie dingen die een agent moet raden:

### 1. **Welke ritten/declaraties?**
   - Alle kilometer-declaraties of specifieke?
   - Hoe reproductie? Welk voorbeeld?
   - → **Input ontbreekt**: concrete voorbeelden, verwachte vs. werkelijke bedrag

### 2. **Wat is de verwachte vergoeding?**
   - Tarief: €0,23/km, max 150 km per declaratie (staat in `tarieven.js`)
   - Maar de agent kent deze regels niet zonder ze te lezen
   - → **Beleid moet expliciet genoemd worden**

### 3. **Wat moet eruit?**
   - Alleen analyse? Bugfix? Tests?
   - Mag de agent `bereken.js` aanraken?
   - Hoe weten we dat het klaar is?
   - → **Output en succescriteria ontbreken**

## De waarschijnlijke oorzaak (via Copilot)
In `bereken.js`, regel ~43:
```javascript
export function vergoedeKilometers(kilometers) {
  const km = Math.min(kilometers - 1, MAX_KM_PER_DECLARATIE);
  //                                 ↑ BUG: trekt 1 af
  return Math.max(km, 0);
}
```

**Voorbeeld**: 10 km → 9 km vergoed → 9 × €0,23 = €2,07 (verwacht: €2,30)

## Wat aan tests ontbreekt
Tests in het bestand testen alleen extreme waarden (0, 200 km) waar de fout niet opvalt.
Nieuwe test nodig: `vergoedeKilometers(10)` moet 10 retourneren, niet 9.

---

## Lab 1 - Stap 2: Controleer het issue-template

✅ `.github/ISSUE_TEMPLATE/agent-taak.yml` bestaat al met alle velden:
- Doel
- Input
- Succescriteria
- Output
- Autonomieniveau
- Buiten scope
- Menselijke controle

## Lab 1 - Stap 3: Herschrijf BUG-101

Nu ga ik BUG-101 updaten met het formulier als backbone.
