import { motion } from 'motion/react';
import { ArrowDownCircle, ArrowUpCircle, ArrowLeftRight, Pencil, Trash2 } from 'lucide-react';
const estilo = { deposito: ['Depósito', ArrowDownCircle, 'text-emerald-500', '+'], retirada: ['Retirada', ArrowUpCircle, 'text-red-500', '−'], transferencia: ['Transferência', ArrowLeftRight, 'text-sky-500', ''] };
export default function Timeline({ movs, cofres, brl, dt, quando, editar, excluir }) {
  const dias = {}, nome = id => cofres.find(c => c.id === id)?.nome;
  for (const m of movs) (dias[m.data] ??= []).push(m);
  if (!movs.length) return <p className="box">Nenhuma movimentação encontrada.</p>;
  return <div className="grid gap-4">{Object.entries(dias).map(([data, itens]) => <section key={data}>
    <h3 className="font-bold mb-2">{dt(data)}</h3>
    <div className="ml-3 border-l-2 border-slate-300 dark:border-slate-700 pl-5 grid gap-2">{itens.map(m => { const [t, I, cor, sinal] = estilo[m.tipo]; return <motion.div layout key={m.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="box relative flex flex-wrap justify-between items-center gap-2">
      <I className={'absolute -left-8 rounded-full bg-sky-50 dark:bg-slate-900 ' + cor} />
      <div><b className={cor}>{t}</b><p className="text-sm">{nome(m.cofre_id)}{m.destino_id && ' para ' + nome(m.destino_id)}{m.dia && `, dia ${m.dia}`}{m.obs && `. ${m.obs}`}</p>{m.criado_em && <p className="text-xs opacity-60">Registrado em {quando(m.criado_em)}</p>}</div>
      <div className="flex gap-3 items-center"><b className={'text-lg ' + cor}>{sinal} {brl(m.valor)}</b><button aria-label="Editar" onClick={() => editar(m)}><Pencil size={18} /></button><button aria-label="Excluir" onClick={() => excluir(m)}><Trash2 size={18} /></button></div>
    </motion.div>; })}</div></section>)}</div>;
}
