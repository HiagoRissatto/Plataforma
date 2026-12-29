import test from 'node:test'; import assert from 'node:assert';
import { indice, resumo } from '../services/calc.js';
const idx = indice([{ data: '2025-01-01', anual: 10 }], '2025-01-01', '2026-03-01');
const dep = { cofre_id: 1, tipo: 'deposito', valor: 1000, data: '2025-01-01' };
test('rende e tributa', () => { const r = resumo([dep], idx, '2026-03-01')[1]; assert(r.bruto > 100 && r.bruto < 130); assert(r.liquido < r.bruto); });
test('transferência preserva total', () => { const r = resumo([dep, { ...dep, tipo: 'transferencia', destino_id: 2, valor: 400 }], idx, '2025-01-01'); assert.equal(r[1].saldo + r[2].saldo, 1000); });
test('não saca além do saldo', () => assert.throws(() => resumo([{ ...dep, tipo: 'retirada' }], idx, '2025-01-01')));
import { previsao } from '../services/calc.js';
test('previsão líquida cresce mesmo com depósito de hoje', () => { const [m, a] = previsao([{ data: '2025-01-01', anual: 10 }], [dep], '2025-01-01'); assert(m > 0 && a > m); });
