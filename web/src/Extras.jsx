import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { confirmar, toast } from './ui.jsx';
import { Upload, Trophy, Trash2, KeyRound } from 'lucide-react';
export function Avatar({ d, size = 40 }) {
  return d.avatar ? <img src={d.avatar} alt="Seu avatar" style={{ width: size, height: size }} className="rounded-full object-cover border-2 border-amber-400" />
    : <span style={{ width: size, height: size, fontSize: size / 2.2 }} className="shrink-0 grid place-items-center rounded-full bg-amber-400 text-slate-900 font-black">{(d.nome || '?')[0].toUpperCase()}</span>;
}
// Comemora cada meta só na primeira vez em que é atingida neste navegador.
export function Festa({ d }) {
  const [nome, setNome] = useState('');
  useEffect(() => {
    const saldo = id => d.cofres.find(c => c.id === id)?.saldo ?? 0, ativos = d.cofres.filter(c => !c.arquivado);
    const total = ativos.reduce((s, c) => s + c.saldo, 0);
    const batidas = [...ativos.filter(c => c.saldo >= +c.meta).map(c => ['c' + c.id + ':' + c.meta, c.nome]), ...d.metas.filter(m => (m.cofre_id ? saldo(m.cofre_id) : total) >= +m.valor).map(m => ['m' + m.id + ':' + m.valor, m.nome])];
    let vistas = []; try { vistas = JSON.parse(localStorage['festa' + d.id] || '[]'); } catch {}
    const nova = batidas.find(([k]) => !vistas.includes(k));
    if (!nova) return;
    setNome(nova[1]); try { localStorage['festa' + d.id] = JSON.stringify([...vistas, ...batidas.map(b => b[0])]); } catch {}
  }, [d]);
  return <AnimatePresence>{nome && <motion.div role="dialog" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-black/70 text-white p-6" onClick={() => setNome('')}>
    {Array.from({ length: 50 }, (_, i) => <motion.span key={i} className="absolute top-0 h-3 w-2" style={{ left: (i * 37) % 100 + '%', background: ['#fbbf24', '#6366f1', '#34d399', '#fb7185'][i % 4] }} initial={{ y: -30 }} animate={{ y: '100vh', rotate: 720 }} transition={{ duration: 2 + (i % 5) * .4, delay: (i % 10) * .15, repeat: Infinity, ease: 'linear' }} />)}
    <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: .6 }} className="relative grid justify-items-center gap-3 text-center rounded-3xl bg-indigo-800 p-8">
      <Trophy size={80} className="text-amber-400" /><h2 className="text-3xl font-black">Meta atingida!</h2><p>Parabéns, você alcançou “{nome}”.</p><button className="btn">Continuar</button></motion.div>
  </motion.div>}</AnimatePresence>;
}
const reduzir = file => new Promise((ok, falha) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const c = document.createElement('canvas'), l = Math.min(img.width, img.height); c.width = c.height = 128;
    c.getContext('2d').drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, 128, 128); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .8)); };
  img.onerror = () => falha(Error('Não consegui abrir essa imagem')); img.src = url;
});
export function Perfil({ d, salvar, Form }) {
  const [msg, setMsg] = useState('');
  const enviar = async (url, body, ok) => { setMsg(''); await salvar(url, body); setMsg(ok); };
  return <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-start w-full max-w-4xl">
    <div className="box grid grid-cols-1 justify-items-center gap-3 min-w-0 text-center"><Avatar d={d} size={128} />
      <label className="btn flex gap-2 items-center cursor-pointer"><Upload size={18} />Enviar avatar<input type="file" accept="image/*" className="sr-only" onChange={async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { await enviar('/perfil/avatar', { avatar: await reduzir(f) }, 'Avatar atualizado.'); } catch (x) { setMsg(x.message); } }} /></label>
      {d.avatar && <button className="flex gap-1 text-red-500" onClick={() => enviar('/perfil/avatar', { avatar: null }, 'Avatar removido.').catch(x => setMsg(x.message))}><Trash2 size={18} />Remover</button>}
      <p role="status">{msg}</p><div className="w-full min-w-0 text-left"><Form inicial={{ nome: d.nome ?? '' }} campos={[['nome', 'Nome de exibição']]} acao="Salvar nome" enviar={f => enviar('/nome', f, 'Nome salvo.')} /></div></div>
    <div className="box min-w-0"><h3 className="font-bold flex gap-2 mb-2"><KeyRound />Trocar senha</h3>
      <Form campos={[['atual', 'Senha atual', 'password'], ['nova', 'Nova senha (8+ caracteres)', 'password'], ['confirma', 'Confirme a nova senha', 'password']]} acao="Trocar senha" enviar={async f => { if (f.nova !== f.confirma) throw Error('As senhas não são iguais'); await enviar('/perfil/senha', f, 'Senha trocada.'); }} /></div>
  </div>;
}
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
