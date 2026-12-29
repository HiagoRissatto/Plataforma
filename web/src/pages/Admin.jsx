import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2 } from 'lucide-react';
import { confirmar, toast } from '../components/ui.jsx';
export function Admin({ api }) {
  const [lista, set] = useState(null), [filtro, setF] = useState('todas'), [erro, setErro] = useState('');
  const carregar = () => api('/admin/contas').then(set).catch(e => setErro(e.message));
  useEffect(() => { carregar(); }, []);
  if (!lista) return <p>{erro || 'Carregando contas…'}</p>;
  const data = t => t ? new Date(t).toLocaleDateString('pt-BR') : 'sem registro';
  const vistas = lista.filter(u => filtro === 'todas' || (filtro === 'vazias' ? !u.movs : u.ultimo_acesso && Date.now() - Date.parse(u.ultimo_acesso) > 90 * 864e5));
  async function remover(u) {
    if (!await confirmar('Isso apaga a conta e todos os dados dela, sem volta.', u.email)) return;
    try { await api('/admin/contas/' + u.id, undefined, 'DELETE'); setErro(''); toast('Conta removida'); await carregar(); } catch (e) { setErro(e.message); }
  }
  return <><select value={filtro} onChange={e => setF(e.target.value)} className="max-w-xs"><option value="todas">Todas as contas</option><option value="vazias">Sem movimentações (possíveis testes)</option><option value="inativas">Inativas há mais de 90 dias</option></select>
    {erro && <p role="alert" className="text-red-500">{erro}</p>}{!vistas.length && <p>Nenhuma conta neste filtro.</p>}
    {vistas.map(u => <motion.div layout key={u.id} className="box flex flex-wrap justify-between gap-2"><div><b>{u.nome || 'Sem nome'}</b> {u.admin && '(admin)'}<p className="text-sm break-all">{u.email}</p><p className="text-xs opacity-70">Criada em {data(u.criado_em)}, último acesso {data(u.ultimo_acesso)}, {u.movs} movimentações</p></div>
      {!u.admin && <button className="flex gap-1 items-center text-red-500" onClick={() => remover(u)}><Trash2 size={18} />Remover</button>}</motion.div>)}</>;
}
