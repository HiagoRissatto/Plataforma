// Envio pela API da Resend. Sem chave, fora de produção, o link aparece no terminal.
export const emailAtivo = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.APP_URL);
export const producao = () => process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
export async function enviarRedefinicao(para, token) {
  const link = `${(process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, '')}/#redefinir=${token}`;
  if (!emailAtivo()) return console.log('[dev] Redefinir senha:', link);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [para], subject: 'Redefinir sua senha - Cofrinho 365',
      text: `Para criar uma nova senha, abra o link abaixo (vale por 1 hora):\n${link}\n\nSe você não pediu, ignore este e-mail.` }),
  });
  if (!r.ok) console.error('Falha ao enviar e-mail:', r.status, await r.text());
}
