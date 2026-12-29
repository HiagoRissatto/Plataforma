import { useEffect, useState } from 'react';
import { quando } from '../utils/format.js';
export default function Relogio() {
  const [t, set] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => set(Date.now()), 15000); return () => clearInterval(i); }, []);
  return <span className="text-sm opacity-70">{quando(t)}</span>;
}
