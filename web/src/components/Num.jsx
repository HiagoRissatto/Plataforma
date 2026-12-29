import { useEffect, useState } from 'react';
import { motion, animate, useReducedMotion } from 'motion/react';
import { brl, estaOculto } from '../utils/format.js';
export default function Num({ v }) {
  const [n, set] = useState(0), calmo = useReducedMotion();
  useEffect(() => { if (calmo) return set(v); const a = animate(0, v, { duration: .7, onUpdate: set }); return () => a.stop(); }, [v]);
  return <motion.span key={String(estaOculto())} initial={{ opacity: 0, filter: 'blur(12px)', rotateX: 90 }} animate={{ opacity: 1, filter: 'blur(0px)', rotateX: 0 }} transition={{ duration: .45 }} className="inline-block tabular-nums">{brl(n)}</motion.span>;
}
