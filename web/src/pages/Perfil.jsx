import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Trash2, KeyRound } from 'lucide-react';
import { Avatar } from '../components/Avatar.jsx';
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
