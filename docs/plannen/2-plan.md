# Plan voor US-102: goedkeuringsniveau op basis van het bedrag

## Doel
Als controller wil ik dat declaraties boven EUR 250 door een manager worden goedgekeurd, zodat we grote uitgaven controleren.

## Analyse

### Acceptatiecriteria (uit de user story)
1. Declaraties van EUR 250 of minder: direct akkoord (geen goedkeuring nodig)
2. Declaraties boven EUR 250: manager must approve
3. Goedkeuringsstatus moet zichtbaar zijn in de API-respons
4. De regel geldt PER CATEGORIE (ov, maaltijd, hotel, opleiding) – kilometers heeft eigen limit
5. De drempel is op het BEDRAG NA AFTOPPING, niet op het ingediende bedrag

### Waar zit dit nu?
- Categorieën en maxima zijn in `src/vergoeding/tarieven.js`
- Berekening gebeurt in `berekenVergoeding()` in `src/vergoeding/bereken.js`
- API in `src/server.js` → POST /vergoeding
- Tests in `test/vergoeding.test.js`

### Hoe dit aanpassen
1. Voeg een constante toe: `export const GOEDKEURING_DREMPEL = 250`
2. In `berekenVergoeding()`: check na afronden of `uitTeKeren > GOEDKEURING_DREMPEL`
3. Geef terug in `opbouw`: `vereistGoedkeuring: true/false`
4. API-respons toont de nieuwe vlag

### Volgorde (KRITISCH!)
```
1. parseBedrag() – invoer parsen
2. MAXIMUM_PER_CATEGORIE toepassen
3. RONDAF() – op hele centen
4. CHECK: is uitTeKeren > GOEDKEURING_DREMPEL?
5. Voeg vereistGoedkeuring toe aan opbouw
```

**Waarom deze volgorde?** Als je goedkeuring VOOR aftopping checkt, kan je grens verschuiven (bijv. hotel max 250, en je test 300 euro → toppen af naar 250 → geen goedkeuring nodig, maar wel nodig geweest). NA aftopping checken lost dit op.

## Stappen

### Stap 1: Voeg constante toe in `src/vergoeding/tarieven.js`
```javascript
export const GOEDKEURING_DREMPEL = 250;
```

### Stap 2: Pas `berekenVergoeding()` aan in `src/vergoeding/bereken.js`
In de huidige code (non-kilometers path):
```javascript
const ingediend = parseBedrag(declaratie.bedrag);
if (!Number.isFinite(ingediend) || ingediend <= 0) {
  throw new VergoedingFout('Bedrag moet een positief bedrag zijn.');
}
const maximum = MAXIMUM_PER_CATEGORIE[categorie];
const uitTeKeren = rondAf(maximum === null ? ingediend : Math.min(ingediend, maximum));

// HIER: Voeg goedkeuring-check in
const vereistGoedkeuring = uitTeKeren > GOEDKEURING_DREMPEL;

return {
  uitTeKeren,
  opbouw: { 
    categorie, 
    ingediend, 
    maximum, 
    afgetopt: uitTeKeren < ingediend,
    vereistGoedkeuring  // ← NIEUW
  },
};
```

### Stap 3: Tests schrijven in `test/vergoeding.test.js`

**Grenswaarden:**
```javascript
// EUR 249,99 → vereistGoedkeuring: false
test('maaltijd 249.99 vereist geen goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'maaltijd', bedrag: 249.99 });
  assert.strictEqual(result.opbouw.vereistGoedkeuring, false);
  assert.strictEqual(result.uitTeKeren, 249.99);
});

// EUR 250,00 → vereistGoedkeuring: false (op de drempel, geen goedkeuring)
test('maaltijd 250.00 vereist geen goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'maaltijd', bedrag: 250.00 });
  assert.strictEqual(result.opbouw.vereistGoedkeuring, false);
  assert.strictEqual(result.uitTeKeren, 250.00);
});

// EUR 250,01 → vereistGoedkeuring: true
test('maaltijd 250.01 vereist goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'maaltijd', bedrag: 250.01 });
  assert.strictEqual(result.opbouw.vereistGoedkeuring, true);
  assert.strictEqual(result.uitTeKeren, 250.01);
});

// Hotel: max 250, dus 300 → toppen af naar 250, geen goedkeuring nodig
test('hotel 300 wordt afgetopt naar 250, geen goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'hotel', bedrag: 300 });
  assert.strictEqual(result.uitTeKeren, 250);
  assert.strictEqual(result.opbouw.afgetopt, true);
  assert.strictEqual(result.opbouw.vereistGoedkeuring, false);
});

// Opleiding: max 2500, dus 2600 → toppen af naar 2500, WEL goedkeuring nodig
test('opleiding 2600 wordt afgetopt naar 2500, vereist goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'opleiding', bedrag: 2600 });
  assert.strictEqual(result.uitTeKeren, 2500);
  assert.strictEqual(result.opbouw.afgetopt, true);
  assert.strictEqual(result.opbouw.vereistGoedkeuring, true);
});

// OV: onbeperkt, dus 500 → geen aftopping, WEL goedkeuring nodig
test('ov 500 vereist goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'ov', bedrag: 500 });
  assert.strictEqual(result.uitTeKeren, 500);
  assert.strictEqual(result.opbouw.afgetopt, false);
  assert.strictEqual(result.opbouw.vereistGoedkeuring, true);
});
```

### Stap 4: Voer `npm run check` uit
Alle tests moeten groen zijn.

## Buiten scope

- ✋ Geen wijzigingen in workflows, hooks of agents
- ✋ Geen database of persistentie (dit is stateless API)
- ✋ Geen UI of frontendwijzigingen
- ✋ Geen IBAN-logging (privacy blijft intact)
- ✋ Kilometers: deze hebben eigen limiet (150 km), geen bedrag-drempel. Test apart dat `vereistGoedkeuring` NIET van toepassing is.

## Risico's en open vragen

### Risico 1: Volgorde-bug
**Scenario:** Goedkeuring checken VOOR aftopping.
- Test: Hotel max 250, je test 300 euro
- Bug: Check `300 > 250` → vereistGoedkeuring = true
- Daarna: Pas af naar 250
- Resultaat: `uitTeKeren: 250, vereistGoedkeuring: true` → maar dat klopt niet!

**Oplossing:** Check ALTIJD na `rondAf()`. Dan: `250 > 250` → false. ✓

### Risico 2: Kilometers vergeten
**Scenario:** Je voegt `vereistGoedkeuring` toe aan kilometers-pad en niemand merkt het.
- Kilometers hebben eigen limiet (150 km), geen bedrag-drempel
- `vereistGoedkeuring` zou nooit WAAR moeten zijn voor kilometers

**Oplossing:** Voeg een test toe: `berekenVergoeding({ categorie: 'kilometers', kilometers: 160 })` → moet `vereistGoedkeuring: undefined` of niet in respons zitten.

### Risico 3: Afrondingsfouten
**Scenario:** EUR 250,004 (3 decimalen) zou 250 zijn na afronden, maar je checkt voor afronden.
- Invoer: 250,004
- Na `rondAf()`: 250,00
- Check: 250 > 250? Nee, false. ✓

**Oplossing:** Zorg dat alle getallen via `rondAf()` gaan.

### Open vragen
1. **Wie goedkeurt inhoudelijk:** alleen EUR > 250, of zijn er categorieën die geen goedkeuring nodig hebben?
   - Volgens de story: alles > 250 per categorie (geen uitzondering)

2. **Wat met historische declaraties:** moet je bestaande declaraties migreren met vereistGoedkeuring?
   - Buiten scope: dit is een stateless API, geen migratievraag

3. **Wat als twee medewerkers tegelijk boven EUR 250 gaan:**
   - Stateless API, geen transactie, maar dat is een latere vraag (concurrency / lock)
