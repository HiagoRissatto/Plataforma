import { motion } from 'motion/react';
import { PiggyBank, TrendingUp, Target, List, Calculator, Users, FileText } from 'lucide-react';
const recursos = [[PiggyBank, 'Cofrinhos', 'Separe o dinheiro por objetivo.'], [TrendingUp, 'Rendimento CDI', 'Veja a estimativa bruta, impostos e líquido.'], [Target, 'Metas', 'Defina valor e prazo do seu jeito.'],
  [List, 'Histórico', 'Consulte depósitos, retiradas e transferências.'], [Calculator, 'Simulador', 'Projete aportes ao longo do tempo.'], [Users, 'Compartilhados', 'Junte dinheiro com outras pessoas.'], [FileText, 'Extratos', 'Baixe seu histórico em PDF ou CSV.']];
const passos = ['Crie sua conta', 'Cadastre seus cofrinhos', 'Registre depósitos e retiradas', 'Acompanhe rendimentos e metas', 'Gere seus extratos'];
const ir = id => document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
const Cadastro = () => <a href="#cadastro" className="btn inline-block">Criar conta</a>;
export default function Home() {
  return <main>
    <section className="bg-gradient-to-br from-indigo-950 to-indigo-700 text-white px-6 py-16 grid gap-8 md:grid-cols-2 items-center justify-items-center">
      <div className="grid gap-4 max-w-md"><p className="flex gap-2 font-black text-amber-400"><PiggyBank />Cofrinho 365</p>
        <h1 className="text-4xl md:text-5xl font-black">Seu dinheiro organizado por objetivos</h1>
        <p className="text-indigo-200">Guarde, acompanhe seu patrimônio e veja quanto ele pode render.</p>
        <div className="flex flex-wrap gap-4 items-center"><Cadastro /><a href="#entrar" className="underline">Já tenho conta</a></div></div>
      <motion.div initial={{ scale: .8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-full bg-amber-400 p-12 text-indigo-950"><PiggyBank size={120} /></motion.div>
    </section>
    <div className="max-w-5xl mx-auto p-6 grid gap-12">
      <section><h2 className="text-2xl font-black mb-2">Sobre a plataforma</h2><p>Você cria cofrinhos para cada objetivo, registra as movimentações e acompanha o patrimônio e os rendimentos estimados. Os valores são informados por você; a plataforma não movimenta dinheiro.</p></section>
      <section id="recursos"><h2 className="text-2xl font-black mb-4">Funcionalidades</h2><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{recursos.map(([I, t, x]) => <div key={t} className="box"><I className="text-indigo-500 mb-2" /><h3 className="font-bold">{t}</h3><p className="text-sm opacity-70">{x}</p></div>)}</div></section>
      <section id="como"><h2 className="text-2xl font-black mb-4">Como funciona</h2><ol className="grid gap-3 md:grid-cols-5">{passos.map((p, i) => <li key={p} className="box"><b className="text-3xl text-amber-500">{i + 1}</b><p>{p}</p></li>)}</ol></section>
      <section className="box text-center grid gap-3 justify-items-center py-10"><h2 className="text-2xl font-black">Comece a organizar suas finanças</h2><Cadastro /></section>
    </div>
    <footer className="border-t border-slate-500/20 p-6 text-center text-sm grid gap-2"><nav className="flex justify-center gap-4"><button onClick={() => ir('recursos')}>Funcionalidades</button><button onClick={() => ir('como')}>Como funciona</button><a href="#entrar">Entrar</a></nav><p>Cofrinho 365 · Organização financeira pessoal</p></footer>
  </main>;
}
