export const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
export const ensure = (ok, msg) => { if (!ok) throw Object.assign(Error(msg), { status: 400 }); };
export const data = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && d >= '2000-01-01' && d <= hoje();
