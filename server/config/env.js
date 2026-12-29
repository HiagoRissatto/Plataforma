export const { DATABASE_URL, JWT_SECRET, PORT = 3000 } = process.env;
if (!JWT_SECRET) throw Error('Defina JWT_SECRET no .env');
export const cookieOpts = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' }; // cookie de sessão, sem validade fixa no navegador
