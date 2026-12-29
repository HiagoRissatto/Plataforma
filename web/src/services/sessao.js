// A sessão vale enquanto houver uma aba aberta. sessionStorage sobrevive a atualizar a página, mas não a fechá-la.
const canal = 'BroadcastChannel' in window ? new BroadcastChannel('cofrinho-sessao') : null;
const aberta = () => sessionStorage.getItem('sessao') === '1';
canal?.addEventListener('message', e => { if (e.data === 'alguem?' && aberta()) canal.postMessage('sim'); });
export const marcarSessao = () => sessionStorage.setItem('sessao', '1');
export const limparSessao = () => sessionStorage.removeItem('sessao');
// Outra aba logada responde; sem resposta, a página tinha sido fechada.
export async function sessaoViva() {
  if (aberta()) return true;
  const outra = canal && await new Promise(res => {
    const ouvir = e => { if (e.data === 'sim') res(true); };
    canal.addEventListener('message', ouvir); canal.postMessage('alguem?');
    setTimeout(() => { canal.removeEventListener('message', ouvir); res(false); }, 300);
  });
  if (outra) marcarSessao();
  return Boolean(outra);
}
