import { test } from 'node:test';
import assert from 'node:assert/strict';
import { berekenVergoeding, vergoedeKilometers, parseBedrag, VergoedingFout } from '../src/vergoeding/bereken.js';

test('maaltijd onder het maximum wordt volledig vergoed', () => {
  const { uitTeKeren } = berekenVergoeding({ categorie: 'maaltijd', bedrag: 18.5 });
  assert.equal(uitTeKeren, 18.5);
});

test('nul kilometer geeft geen vergoeding', () => {
  assert.equal(vergoedeKilometers(0), 0);
});

test('maximaal 150 kilometer per declaratie', () => {
  assert.equal(vergoedeKilometers(200), 150);
});

test('bedrag met een komma wordt goed gelezen', () => {
  assert.equal(parseBedrag('12,50'), 12.5);
});

test('euroteken en spaties worden genegeerd', () => {
  assert.equal(parseBedrag(' € 7,95'), 7.95);
});

test('maaltijd boven het maximum wordt afgetopt, ov niet', () => {
  const maaltijd = berekenVergoeding({ categorie: 'maaltijd', bedrag: 45 });
  assert.equal(maaltijd.uitTeKeren, 30);
  assert.equal(maaltijd.opbouw.afgetopt, true);
  assert.equal(berekenVergoeding({ categorie: 'ov', bedrag: 45 }).uitTeKeren, 45);
});

test('onbekende categorie wordt geweigerd', () => {
  assert.throws(() => berekenVergoeding({ categorie: 'cadeau', bedrag: 20 }), VergoedingFout);
});

test('bedrag van nul wordt geweigerd', () => {
  assert.throws(() => berekenVergoeding({ categorie: 'hotel', bedrag: '0,00' }), VergoedingFout);
});

// Tests voor goedkeuringsniveau (US-102)
// Opmerking: maaltijd max = 30, hotel max = 250, opleiding max = 2500, ov = onbeperkt
test('ov 249.99 vereist geen goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'ov', bedrag: 249.99 });
  assert.equal(result.opbouw.vereistGoedkeuring, false);
  assert.equal(result.uitTeKeren, 249.99);
});

test('ov 250.00 vereist geen goedkeuring (op de drempel)', () => {
  const result = berekenVergoeding({ categorie: 'ov', bedrag: 250.00 });
  assert.equal(result.opbouw.vereistGoedkeuring, false);
  assert.equal(result.uitTeKeren, 250.00);
});

test('ov 250.01 vereist goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'ov', bedrag: 250.01 });
  assert.equal(result.opbouw.vereistGoedkeuring, true);
  assert.equal(result.uitTeKeren, 250.01);
});

test('hotel 300 wordt afgetopt naar 250, geen goedkeuring nodig', () => {
  const result = berekenVergoeding({ categorie: 'hotel', bedrag: 300 });
  assert.equal(result.uitTeKeren, 250);
  assert.equal(result.opbouw.afgetopt, true);
  assert.equal(result.opbouw.vereistGoedkeuring, false);
});

test('opleiding 2600 wordt afgetopt naar 2500, vereist goedkeuring', () => {
  const result = berekenVergoeding({ categorie: 'opleiding', bedrag: 2600 });
  assert.equal(result.uitTeKeren, 2500);
  assert.equal(result.opbouw.afgetopt, true);
  assert.equal(result.opbouw.vereistGoedkeuring, true);
});

test('opleiding 300 vereist goedkeuring (boven drempel, niet afgetopt)', () => {
  const result = berekenVergoeding({ categorie: 'opleiding', bedrag: 300 });
  assert.equal(result.uitTeKeren, 300);
  assert.equal(result.opbouw.afgetopt, false);
  assert.equal(result.opbouw.vereistGoedkeuring, true);
});
