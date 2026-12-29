import { useEffect, useState } from 'react';
import { motion, animate, useReducedMotion } from 'motion/react';
import logo from '../assets/logo.png';
import { PiggyBank, TrendingUp, Target, List, Calculator, Users, FileText } from 'lucide-react';
const recursos = [[PiggyBank, 'Cofrinhos', 'Separe o dinheiro por objetivo.'], [TrendingUp, 'Rendimento CDI', 'Veja a estimativa bruta, impostos e líquido.'], [Target, 'Metas', 'Defina valor e prazo do seu jeito.'],
  [List, 'Histórico', 'Consulte depósitos, retiradas e transferências.'], [Calculator, 'Simulador', 'Projete aportes ao longo do tempo.'], [Users, 'Compartilhados', 'Junte dinheiro com outras pessoas.'], [FileText, 'Extratos', 'Baixe seu histórico em PDF ou CSV.']];
const passos = ['Crie sua conta', 'Cadastre seus cofrinhos', 'Registre depósitos e retiradas', 'Acompanhe rendimentos e metas', 'Gere seus extratos'];
const ir = id => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
const surgir = (i = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .3 }, transition: { duration: .5, delay: i * .08 } });
const Cadastro = () => <motion.a href="#cadastro" whileHover={{ scale: 1.05 }} whileTap={{ scale: .95 }} className="btn inline-block !bg-[#00c853] !text-slate-950 !rounded-xl !px-5 !py-3">Criar conta</motion.a>;
// Demonstração: valores de exemplo, não são dados de ninguém.
function Demo() {
  const [v, set] = useState(0), calmo = useReducedMotion();
  useEffect(() => { if (calmo) return set(2450); const a = animate(0, 2450, { duration: 1.8, delay: .5, ease: 'easeOut', onUpdate: set }); return () => a.stop(); }, [calmo]);
  return <motion.figure initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .3 }} className="w-full max-w-md rounded-3xl border border-white/15 bg-white/5 p-8 text-center">
    <motion.img src={logo} alt="" className="mx-auto w-32 md:w-36" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5 }} />
    <p className="mt-3 text-4xl font-black tabular-nums">{v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
    <div aria-hidden className="mt-5 flex h-28 items-end gap-2">{[25, 35, 45, 55, 70, 82, 100].map((h, i) => <motion.span key={h} className="flex-1 origin-bottom rounded-t bg-[#00c853]" style={{ height: h + '%' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: .7 + i * .15 }} />)}</div>
    <figcaption className="mt-2 text-sm text-slate-400">Exemplo ilustrativo</figcaption>
  </motion.figure>;
}
export default function Home() {
  return <main>
    <section className="bg-gradient-to-br from-[#090f1f] to-[#0f1a2e] text-white px-6 py-16 md:py-20 grid gap-8 md:grid-cols-2 items-center justify-items-center">
      <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .6 }} className="grid gap-5 max-w-xl"><p className="flex gap-2 items-center text-xl font-semibold"><img src={logo} alt="" className="w-8" />Cofrinho 365</p>
        <h1 className="text-4xl md:text-6xl font-black">Seu dinheiro organizado por objetivos</h1>
        <p className="text-lg text-slate-300">Guarde, acompanhe seu patrimônio e veja quanto ele pode render.</p>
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
