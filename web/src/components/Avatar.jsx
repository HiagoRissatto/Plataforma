export function Avatar({ d, size = 40 }) {
  return d.avatar ? <img src={d.avatar} alt="Seu avatar" style={{ width: size, height: size }} className="rounded-full object-cover border-2 border-amber-400" />
    : <span style={{ width: size, height: size, fontSize: size / 2.2 }} className="shrink-0 grid place-items-center rounded-full bg-amber-400 text-slate-900 font-black">{(d.nome || '?')[0].toUpperCase()}</span>;
}
