import { useEffect, useState } from 'react';
import { motion, animate, useReducedMotion } from 'motion/react';
import { PiggyBank, TrendingUp, Target, List, Calculator, Users, FileText } from 'lucide-react';
const recursos = [[PiggyBank, 'Cofrinhos', 'Separe o dinheiro por objetivo.'], [TrendingUp, 'Rendimento CDI', 'Veja a estimativa bruta, impostos e líquido.'], [Target, 'Metas', 'Defina valor e prazo do seu jeito.'],
  [List, 'Histórico', 'Consulte depósitos, retiradas e transferências.'], [Calculator, 'Simulador', 'Projete aportes ao longo do tempo.'], [Users, 'Compartilhados', 'Junte dinheiro com outras pessoas.'], [FileText, 'Extratos', 'Baixe seu histórico em PDF ou CSV.']];
const passos = ['Crie sua conta', 'Cadastre seus cofrinhos', 'Registre depósitos e retiradas', 'Acompanhe rendimentos e metas', 'Gere seus extratos'];
const ir = id => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
const surgir = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .3 }, transition: { duration: .5, delay: i * .08 } });
const Cadastro = () => <motion.a href="#cadastro" whileHover={{ scale: 1.05 }} whileTap={{ scale: .95 }} className="btn inline-block !bg-amber-400 !text-slate-900">Criar conta</motion.a>;
// Demonstração: valores de exemplo, não são dados de ninguém.
function Demo() {
  const [v, set] = useState(0), calmo = useReducedMotion();
  useEffect(() => { if (calmo) return set(2450); const a = animate(0, 2450, { duration: 1.8, delay: .5, ease: 'easeOut', onUpdate: set }); return () => a.stop(); }, [calmo]);
  return <motion.figure initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .3 }} className="w-full max-w-xs rounded-3xl bg-white/10 p-6 text-center">
    <div className="relative mx-auto w-fit pt-12">
      {[0, 1, 2].map(i => <motion.span key={i} aria-hidden className="absolute top-0 left-1/2 -ml-3 h-6 w-6 rounded-full border-4 border-amber-200 bg-amber-400"
        initial={{ y: -20, opacity: 0 }} animate={{ y: [-20, 70], opacity: [0, 1, 0] }} transition={{ delay: .6 + i * .45, duration: .7, ease: 'easeIn' }} />)}
      <motion.div animate={{ scale: [1, 1.12, 1, 1.12, 1, 1.12, 1] }} transition={{ delay: 1.1, duration: 1.4 }}><PiggyBank size={110} className="text-amber-400" /></motion.div>
    </div>
    <p className="mt-3 text-3xl font-black tabular-nums">{v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
    <div aria-hidden className="mt-4 flex h-20 items-end gap-2">{[25, 35, 45, 55, 70, 82, 100].map((h, i) => <motion.span key={h} className="flex-1 origin-bottom rounded-t bg-emerald-400" style={{ height: h + '%' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: .7 + i * .15 }} />)}</div>
    <figcaption className="mt-2 text-sm text-indigo-200">Exemplo ilustrativo</figcaption>
  </motion.figure>;
}
export default function Home() {
  return <main>
    <section className="bg-gradient-to-br from-indigo-950 to-indigo-700 text-white px-6 py-16 grid gap-8 md:grid-cols-2 items-center justify-items-center">
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .6 }} className="grid gap-4 max-w-md"><p className="flex gap-2 font-black text-amber-400"><PiggyBank />Cofrinho 365</p>
        <h1 className="text-4xl md:text-5xl font-black">Seu dinheiro organizado por objetivos</h1>
        <p className="text-indigo-200">Guarde, acompanhe seu patrimônio e veja quanto ele pode render.</p>
        <div className="flex flex-wrap gap-4 items-center"><Cadastro /><a href="#entrar" className="underline">Já tenho conta</a></div></motion.div>
      <Demo />
    </section>
    <div className="max-w-5xl mx-auto p-6 grid gap-12">
      <motion.section {...surgir()}><h2 className="text-2xl font-black mb-2">Sobre a plataforma</h2><p>Você cria cofrinhos para cada objetivo, registra as movimentações e acompanha o patrimônio e os rendimentos estimados. Os valores são informados por você; a plataforma não movimenta dinheiro.</p></motion.section>
      <motion.section {...surgir()} id="recursos"><h2 className="text-2xl font-black mb-4">Funcionalidades</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{recursos.map(([I, t, x]) => <motion.div key={t} {...surgir()} whileHover={{ y: -6, scale: 1.02 }} className="box"><I className="text-indigo-500 mb-2" /><h3 className="font-bold">{t}</h3><p className="text-sm opacity-70">{x}</p></motion.div>)}</div></motion.section>
      <motion.section {...surgir()} id="como"><h2 className="text-2xl font-black mb-4">Como funciona</h2><ol className="grid gap-3 md:grid-cols-5">{passos.map((p, i) => <motion.li key={p} {...surgir(i)} className="box"><b className="text-3xl text-amber-500">{i + 1}</b><p>{p}</p></motion.li>)}</ol></motion.section>
      <motion.section {...surgir()} className="box text-center grid gap-3 justify-items-center py-10"><h2 className="text-2xl font-black">Comece a organizar suas finanças</h2><Cadastro /></motion.section>
    </div>
    <footer className="border-t border-slate-500/20 p-6 text-center text-sm grid gap-2"><nav className="flex justify-center gap-4"><button onClick={() => ir('recursos')}>Funcionalidades</button><button onClick={() => ir('como')}>Como funciona</button><a href="#entrar">Entrar</a></nav><p>Cofrinho 365 · Organização financeira pessoal</p></footer>
  </main>;
}
