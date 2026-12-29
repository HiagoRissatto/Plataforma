import { useEffect, useState } from 'react';
export default function useHash() {
  const [hash, set] = useState(location.hash);
  useEffect(() => { const h = () => set(location.hash); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  return hash;
}
