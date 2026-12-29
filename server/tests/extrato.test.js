import test from 'node:test'; import assert from 'node:assert';
import { montarExtrato } from '../services/extrato.js';
const m = (id, tipo, valor, data, cofre_id = 1, destino_id = null) => ({ id, tipo, valor, data, cofre_id, destino_id });
const movs = [m(1, 'deposito', 100, '2026-01-01'), m(2, 'transferencia', 40, '2026-02-01', 1, 2), m(3, 'retirada', 10, '2026-02-02'), m(4, 'deposito', 5, '2026-03-01')];
const f = { de: '2026-02-01', ate: '2026-02-28' };
test('consolidado não soma transferência', () => { const r = montarExtrato(movs, [1, 2], f); assert.deepEqual([r.inicial, r.final, r.totais.deposito, r.linhas.length], [100, 90, 0, 2]); });
test('um cofrinho considera transferência', () => { const r = montarExtrato(movs, [2], f); assert.deepEqual([r.inicial, r.final, r.totais.recebido], [0, 40, 40]); });
test('filtro de tipo não altera saldos', () => { const r = montarExtrato(movs, [1], { ...f, tipo: 'retirada' }); assert.deepEqual([r.inicial, r.final, r.linhas.length], [100, 50, 1]); });
