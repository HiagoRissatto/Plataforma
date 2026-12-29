import { useState } from 'react';
import { motion } from 'motion/react';

export default function Recuperar({ api, token }) {
  const [v, set] = useState({ email: '', senha: '', confirma: '' });
  const [msg, setMsg] = useState(''), [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false);
  const campo = (k, rotulo, type, autoComplete) => <label className="block text-sm font-semibold">{rotulo}
    <input required type={type} autoComplete={autoComplete} minLength={type === 'password' ? 8 : undefined} value={v[k]} onChange={e => set({ ...v, [k]: e.target.value })} /></label>;
  async function enviar(e) {
    e.preventDefault(); setErro('');
    if (token && v.senha !== v.confirma) return setErro('As senhas não são iguais.');
    setOcupado(true);
    try {
      await api('/auth/senha/' + (token ? 'redefinir' : 'esqueci'), token ? { token, senha: v.senha } : { email: v.email });
      setMsg(token ? 'Senha alterada. Entre com a nova senha.' : 'Se esse e-mail estiver cadastrado, você receberá um link válido por 1 hora. Confira também o spam.');
    } catch (x) { setErro(x.message); }
    setOcupado(false);
  }
  // recarrega para descartar o token da URL e a sessão antiga
  const voltar = e => { e.preventDefault(); history.replaceState(null, '', location.pathname + '#entrar'); location.reload(); };
  return <main className="min-h-screen grid place-items-center p-6 bg-gradient-to-br from-[#090f1f] to-[#0f1a2e]">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="box w-full max-w-sm grid gap-4">
      <h1 className="text-2xl font-black">{token ? 'Criar nova senha' : 'Recuperar senha'}</h1>
      {msg ? <p role="status">{msg}</p> : <form onSubmit={enviar} className="grid gap-4">
        {token ? <>{campo('senha', 'Nova senha', 'password', 'new-password')}{campo('confirma', 'Confirme a nova senha', 'password', 'new-password')}</> : campo('email', 'E-mail da conta', 'email', 'email')}
        {erro && <p role="alert" className="text-red-600">{erro}</p>}
        <button disabled={ocupado} className="btn py-3">{ocupado ? 'Enviando…' : token ? 'Salvar senha' : 'Enviar link'}</button>
      </form>}
      {token && erro && <a href="#esqueci" className="underline text-sm">Pedir um novo link</a>}
      <a href="#entrar" onClick={voltar} className="underline text-sm">Voltar para o login</a>
    </motion.div>
  </main>;
}
