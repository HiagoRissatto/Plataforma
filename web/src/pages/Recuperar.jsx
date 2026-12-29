import { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, ShieldCheck, KeyRound, MailCheck, ArrowRight, ArrowLeft, Loader2 } from 'lucide-react';
import logo from '../assets/logo.png';

export default function Recuperar({ api, token }) {
  const [v, set] = useState({ email: '', senha: '', confirma: '' });
  const [msg, setMsg] = useState(''), [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false);
  const campo = (k, rotulo, type, autoComplete, I, dica) => <label className="block text-sm font-semibold text-slate-200">{rotulo}
    <span className="relative mt-2 block"><I size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#00c853]" />
      <input required type={type} placeholder={dica} autoComplete={autoComplete} minLength={type === 'password' ? 8 : undefined} value={v[k]} onChange={e => set({ ...v, [k]: e.target.value })}
        className="w-full !rounded-xl !border !border-white/15 !bg-white/5 !py-3 !pl-11 !pr-4 !text-white placeholder:text-slate-500 focus:!border-[#00c853] focus:outline-none focus:ring-2 focus:ring-[#00c853]/30" /></span></label>;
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
  const Icone = msg ? MailCheck : KeyRound;
  return <main className="min-h-screen grid place-items-center content-center gap-6 p-5 bg-gradient-to-br from-[#090f1f] to-[#0f1a2e] text-white">
    <p className="flex items-center gap-2 text-xl font-black"><img src={logo} alt="" className="w-9" />Cofrinho 365</p>
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md grid gap-5 rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8 shadow-2xl">
      <motion.span key={String(!!msg)} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: .5 }} className="justify-self-center grid place-items-center w-16 h-16 rounded-2xl bg-[#00c853]/15 text-[#00c853]"><Icone size={32} /></motion.span>
      <div className="text-center"><h1 className="text-2xl font-black">{token ? 'Criar nova senha' : 'Recuperar senha'}</h1>
        {!msg && <p className="mt-1 text-slate-400">{token ? 'Use pelo menos 8 caracteres.' : 'Informe seu e-mail e enviaremos um link para criar uma nova senha.'}</p>}</div>
      {msg ? <p role="status" className="text-center text-slate-300">{msg}</p> : <form onSubmit={enviar} className="grid gap-4">
        {token ? <>{campo('senha', 'Nova senha', 'password', 'new-password', Lock, '••••••••')}{campo('confirma', 'Confirme a nova senha', 'password', 'new-password', ShieldCheck, '••••••••')}</> : campo('email', 'E-mail da conta', 'email', 'email', Mail, 'voce@exemplo.com')}
        {erro && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-2 text-sm text-red-300">{erro}</p>}
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: .97 }} disabled={ocupado} className="flex justify-center items-center gap-2 rounded-xl bg-[#00c853] py-3 font-bold text-slate-950 disabled:opacity-60">
          {ocupado ? <>Enviando<Loader2 size={18} className="animate-spin" /></> : <>{token ? 'Salvar senha' : 'Enviar link'}<ArrowRight size={18} /></>}</motion.button>
      </form>}
      {token && erro && <a href="#esqueci" className="text-center text-sm underline">Pedir um novo link</a>}
      <a href="#entrar" onClick={voltar} className="flex justify-center items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft size={16} />Voltar para o login</a>
    </motion.div>
  </main>;
}
