import { useState } from 'react';
export default function Form({ campos, inicial = {}, acao, enviar }) {
  const [f, set] = useState(inicial), [erro, setErro] = useState(''), [ocupado, setO] = useState(false);
  return <form className="grid gap-2" onSubmit={async e => { e.preventDefault(); setO(true); setErro(''); try { await enviar(f); } catch (x) { setErro(x.message); } setO(false); }}>
    {campos.map(([k, rotulo, tipo = 'text', ops]) => <label key={k} className="text-sm">{rotulo}
      {ops ? <select value={f[k] ?? ''} required onChange={e => set({ ...f, [k]: e.target.value })}><option value="">Escolha</option>{ops.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : <input type={tipo} step="0.01" value={f[k] ?? ''} required={!['obs', 'descricao', 'data'].includes(k)} onChange={e => set({ ...f, [k]: e.target.value })} />}</label>)}
    {erro && <p role="alert" className="text-red-600">{erro}</p>}<button className="btn" disabled={ocupado}>{acao}</button></form>;
}
