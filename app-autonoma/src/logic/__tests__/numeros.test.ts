import { test } from 'node:test';
import assert from 'node:assert/strict';

import { leerConMiles, leerDecimal, leerTallaCm } from '../numeros';

test('números: coma decimal, punto de miles y talla en metros', () => {
  assert.equal(leerDecimal('78,5'), 78.5);
  assert.equal(leerDecimal(''), null);
  assert.equal(leerDecimal('abc'), null);
  assert.equal(leerConMiles('1.500'), 1500);
  assert.equal(leerConMiles('1500'), 1500);
  assert.equal(leerConMiles('1 500'), 1500);
  assert.equal(leerConMiles('2.000,5'), 2000.5);
  assert.equal(leerConMiles('2000,5'), 2000.5);
  assert.equal(leerConMiles('1.50'), 1.5);
  assert.equal(leerTallaCm('1,65'), 165);
  assert.equal(leerTallaCm('165'), 165);
  assert.equal(leerTallaCm('16'), 16);
});
