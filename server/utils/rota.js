export const criarRota = app => (m, p, f) => app[m]('/api' + p, async (q, s, n) => { try { s.json(await f(q, s) ?? { ok: true }); } catch (e) { n(e); } });
