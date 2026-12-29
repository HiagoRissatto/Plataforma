import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { api } from '../services/api.js';
import { brl, dt, quando } from '../utils/format.js';
import { tipos, resumoExtrato, baixarCSV, baixarPDF } from '../utils/exportar.js';
const atalho = (hoje, dias, meses) => {
  const [a, m, d] = hoje.split('-').map(Number);
  const x = dias ? new Date(Date.UTC(a, m - 1, d - dias + 1)) : new Date(Date.UTC(a, m - 1 - meses, Math.min(d, new Date(Date.UTC(a, m - meses, 0)).getUTCDate())));
  return x.toISOString().slice(0, 10);
};
export default function Extratos({ hoje, cofres }) {
  const [f, setF] = useState({ de: atalho(hoje, 30), ate: hoje, cofre: '', tipo: '' });
  const [x, setX] = useState(null), [erro, setErro] = useState(''), [outros, setOutros] = useState([]);
  useEffect(() => { api('/compartilhados').then(a => setOutros(a.filter(c => !c.meu))).catch(() => {}); }, []);
  useEffect(() => {
    let vale = true; setX(null); setErro('');
    api('/extrato?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))).then(r => vale && setX(r)).catch(e => vale && setErro(e.message));
    return () => { vale = false; };
  }, [f]);
  const campo = (k, v) => setF({ ...f, [k]: v });
  return <>
    <div className="box grid gap-3">
      <div className="flex flex-wrap gap-2">{[['7 dias', 7], ['30 dias', 30], ['3 meses', 0, 3], ['6 meses', 0, 6], ['12 meses', 0, 12], ['Tudo']].map(([t, d, m]) =>
        <button key={t} className="btn text-sm" onClick={() => setF({ ...f, de: d || m ? atalho(hoje, d, m) : '', ate: hoje })}>{t}</button>)}</div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[['de', 'Data inicial'], ['ate', 'Data final']].map(([k, t]) => <label key={k}>{t}<input type="date" max={hoje} value={f[k]} onChange={e => campo(k, e.target.value || (k === 'ate' ? hoje : ''))} /></label>)}
        <label>Cofrinho<select value={f.cofre} onChange={e => campo('cofre', e.target.value)}><option value="">Todos os meus</option>{cofres.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}{outros.map(c => <option key={c.id} value={c.id}>{c.nome} (de {c.dono})</option>)}</select></label>
        <label>Tipo<select value={f.tipo} onChange={e => campo('tipo', e.target.value)}><option value="">Todos</option>{Object.entries(tipos).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
      </div>
    </div>
    {erro && <p role="alert" className="box text-red-600">{erro}</p>}
    {!x && !erro && <p className="box">Carregando extrato…</p>}
    {x && <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="box grid gap-4">
      <div className="flex flex-wrap justify-between gap-3 border-b-4 border-indigo-700 pb-3">
        <div><h2 className="font-black text-lg">Cofrinho 365 · Extrato</h2><p>{x.usuario} · {x.cofre}</p><p className="text-sm opacity-70">{dt(x.de)} a {dt(x.ate)} · gerado em {quando(x.gerado)}</p></div>
        <div className="flex gap-2 items-start"><button className="btn" onClick={() => baixarPDF(x).catch(() => setErro('Não foi possível gerar o PDF'))}>Baixar PDF</button><button className="btn" onClick={() => baixarCSV(x)}>Baixar CSV</button></div>
      </div>
      <dl className="grid grid-cols-2 md:grid-cols-3 gap-3">{resumoExtrato(x).map(([t, v]) => <div key={t}><dt className="text-sm opacity-70">{t}</dt><dd className="font-bold text-lg">{brl(v)}</dd></div>)}</dl>
      <p className="text-xs opacity-70">Saldos sem rendimentos estimados. O filtro de tipo altera só a lista, não o resumo.</p>
      <ul>{x.linhas.map(l => <li key={l.id} className="grid grid-cols-[1fr_auto] md:grid-cols-[6rem_1fr_1fr_8rem_8rem] gap-x-3 py-2 border-t border-slate-500/20 text-sm">
        <span>{dt(l.data)}</span><span className="break-words">{l.obs || tipos[l.tipo]}</span><span className="opacity-70">{l.cofre} · {tipos[l.tipo]}</span>
        <b className="md:text-right">{brl(l.tipo === 'retirada' ? -l.valor : l.valor)}</b><span className="col-span-2 md:col-span-1 text-right opacity-70">Saldo {brl(l.saldo)}</span></li>)}</ul>
      {!x.linhas.length && <p>Nenhuma movimentação neste filtro.</p>}
    </motion.section>}
  </>;
}
