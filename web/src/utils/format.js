let oculto = false;
export const setOculto = v => { oculto = v; };
export const estaOculto = () => oculto;
export const brl = v => oculto ? 'R$ ••••' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const dt = d => d.split('-').reverse().join('/');
export const quando = t => new Date(t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'short' });
export const soma = (a, k) => a.reduce((s, x) => s + Number(x[k]), 0);
