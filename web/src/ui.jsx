import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
let avisar = () => {}, perguntar = () => Promise.resolve(false);
export const toast = (texto, erro) => avisar({ texto, erro, id: Date.now() + Math.random() });
export const confirmar = (texto, digitar) => perguntar(texto, digitar);
export function Avisos() {
  const [lista, setL] = useState([]), [q, setQ] = useState(null), [txt, setT] = useState('');
  useEffect(() => {
    avisar = a => { setL(l => [...l, a]); setTimeout(() => setL(l => l.filter(x => x.id !== a.id)), 4000); };
    perguntar = (texto, digitar) => new Promise(ok => { setT(''); setQ({ texto, digitar, ok }); });
  }, []);
  const fim = r => { q.ok(r); setQ(null); };
  return <>
    <div aria-live="polite" className="fixed z-[60] right-3 bottom-20 md:bottom-4 grid gap-2">
      <AnimatePresence>{lista.map(a => <motion.p key={a.id} initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 80, opacity: 0 }} className={'flex gap-2 items-center rounded-xl px-4 py-3 text-white shadow-lg ' + (a.erro ? 'bg-red-600' : 'bg-emerald-600')}>{a.erro ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}{a.texto}</motion.p>)}</AnimatePresence>
    </div>
    {q && <div role="alertdialog" className="fixed inset-0 z-[55] grid place-items-center bg-black/60 p-4">
      <motion.form initial={{ scale: .85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="box w-full max-w-sm grid gap-3" onSubmit={e => { e.preventDefault(); fim(true); }}>
        <p className="font-semibold break-words">{q.texto}</p>
        {q.digitar && <label className="text-sm break-all">Digite {q.digitar} para confirmar<input autoFocus value={txt} onChange={e => setT(e.target.value)} /></label>}
        <div className="flex justify-end gap-3"><button type="button" autoFocus={!q.digitar} onClick={() => fim(false)}>Cancelar</button><button className="btn disabled:opacity-40" disabled={q.digitar && txt !== q.digitar}>Confirmar</button></div>
      </motion.form></div>}
  </>;
}
