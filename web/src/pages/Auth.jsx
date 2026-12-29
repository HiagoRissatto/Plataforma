import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PiggyBank, Mail, Lock, ShieldCheck, Eye, EyeOff, User, ArrowRight, Coins, Loader2 } from 'lucide-react';

function Campo({ icone: I, rotulo, type, ...p }) {
  const [ver, setVer] = useState(false), senha = type === 'password';
  return <label className="block text-sm font-semibold">{rotulo}
    <span className="relative mt-1 block">
      <I size={18} className="absolute left-3 top-3 text-indigo-500" />
      <input {...p} required type={senha && ver ? 'text' : type} style={{ paddingLeft: '2.6rem', paddingRight: '2.6rem' }} />
      {senha && <button type="button" aria-label={ver ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setVer(!ver)} className="absolute right-3 top-3">{ver ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
    </span></label>;
}

export default function Auth({ api, onDone }) {
  const [hash, setHash] = useState(location.hash), [f, set] = useState({ nome: '', email: '', senha: '', confirma: '' });
  const [erro, setErro] = useState(''), [ocupado, setOcupado] = useState(false);
  const novo = hash === '#cadastro';
  useEffect(() => {
    const h = () => { setHash(location.hash); setErro(''); set(a => ({ ...a, senha: '', confirma: '' })); };
    addEventListener('hashchange', h); return () => removeEventListener('hashchange', h);
  }, []);
  const campo = k => ({ value: f[k], onChange: e => set({ ...f, [k]: e.target.value }) });
  async function enviar(e) {
    e.preventDefault(); setErro('');
    if (novo && f.senha !== f.confirma) return setErro('As senhas não são iguais.');
    setOcupado(true);
    try { await api('/auth/' + (novo ? 'criar' : 'entrar'), { nome: f.nome, email: f.email, senha: f.senha }); history.replaceState(null, '', location.pathname); await onDone(); }
    catch (x) { setErro(x.message); }
    setOcupado(false);
  }
  return <main className="min-h-screen grid md:grid-cols-2">
    <section className="relative overflow-hidden bg-indigo-950 text-white grid place-content-center justify-items-center gap-4 p-8 text-center">
      {[12, 30, 68, 86].map((x, i) => <motion.span key={x} className="absolute top-0 text-amber-400/60" style={{ left: x + '%' }}
        initial={{ y: -40 }} animate={{ y: '100vh', rotate: 360 }} transition={{ duration: 6 + i, delay: i * 1.2, repeat: Infinity, ease: 'linear' }}><Coins size={24 + i * 4} /></motion.span>)}
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: .5 }} className="rounded-full bg-amber-400 p-6 text-indigo-950"><PiggyBank size={72} /></motion.div>
      <h1 className="text-4xl font-black">Cofrinho 365</h1>
      <a href="#" className="underline text-sm">Voltar à página inicial</a>
      <p className="max-w-xs text-indigo-200">Organize seu dinheiro por objetivos e acompanhe cada rendimento.</p>
    </section>
    <section className="grid place-items-center p-6">
      <AnimatePresence mode="wait">
        <motion.form key={novo ? 'cadastro' : 'login'} onSubmit={enviar} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="w-full max-w-sm grid gap-4">
          <div><h2 className="text-3xl font-black">{novo ? 'Crie sua conta' : 'Entre na sua conta'}</h2>
            <p className="opacity-70">{novo ? 'Comece a organizar suas finanças.' : 'Veja quanto seu cofrinho já cresceu.'}</p></div>
          {novo && <Campo icone={User} rotulo="Nome de exibição" type="text" maxLength={40} autoComplete="nickname" {...campo('nome')} />}
          <Campo icone={Mail} rotulo="E-mail" type="email" autoComplete="email" {...campo('email')} />
          <Campo icone={Lock} rotulo="Senha" type="password" minLength={8} autoComplete={novo ? 'new-password' : 'current-password'} {...campo('senha')} />
          {novo && <Campo icone={ShieldCheck} rotulo="Confirme a senha" type="password" minLength={8} autoComplete="new-password" {...campo('confirma')} />}
          {!novo && <a href="#esqueci" className="justify-self-end text-sm underline">Esqueci minha senha</a>}
          {erro && <motion.p role="alert" animate={{ x: [0, -8, 8, -4, 0] }} className="text-red-600">{erro}</motion.p>}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: .97 }} disabled={ocupado} className="btn flex justify-center items-center gap-2 py-3">
            {novo ? 'Criar conta' : 'Entrar'}{ocupado ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} />}</motion.button>
          <p className="text-center text-sm">{novo ? 'Já tem conta? ' : 'Ainda não tem conta? '}<a className="font-bold text-indigo-600 dark:text-indigo-300 underline" href={novo ? '#entrar' : '#cadastro'}>{novo ? 'Entrar' : 'Cadastrar'}</a></p>
        </motion.form>
      </AnimatePresence>
    </section>
  </main>;
}
