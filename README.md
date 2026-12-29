# Cofrinho 365
## Rodar (Node 20+ e Docker ou PostgreSQL)
1. `docker compose up -d`
2. `cp .env.example .env` e troque o JWT_SECRET
3. `npm install && npm test`
4. Desenvolvimento: `npm run dev` (http://localhost:5173). Produção: `npm run build && npm start` (porta 3000, atrás de HTTPS com NODE_ENV=production).
## Arquitetura
React (web/src/App.jsx) → API Express (server/index.js) → PostgreSQL (server/schema.sql). Cálculo em server/calc.js.
- Valores no banco em NUMERIC; cálculo em centavos.
- Cada escrita é uma transação que recalcula o histórico e recusa saldo negativo.
- CDI: Banco Central, série 4389, guardado por data; sem internet vale a última taxa.
## Limites da estimativa
Dias úteis = segunda a sexta (feriados não descontados). Datas anteriores à primeira taxa guardada usam essa taxa (não há carga do histórico). IR regressivo e IOF aproximados. Sem integração com o Mercado Pago. Excluir cofrinho só o arquiva.

## Publicar na Vercel com Neon
1. No Neon, crie o projeto e copie a connection string (com "pooled connection").
2. Na Vercel, em Settings > Environment Variables, crie DATABASE_URL (a string do Neon) e JWT_SECRET (texto longo e aleatório).
3. Envie esta pasta (a que tem package.json e vercel.json) como raiz do projeto e faça um novo deploy.
4. Erros da API aparecem nos logs do deploy.
# Cofrinho 365
## Rodar (Node 20+ e Docker ou PostgreSQL)
1. `docker compose up -d`
2. `cp .env.example .env` e troque o JWT_SECRET
3. `npm install && npm test`
4. Desenvolvimento: `npm run dev` (http://localhost:5173). Produção: `npm run build && npm start` (porta 3000, atrás de HTTPS com NODE_ENV=production).
## Arquitetura
React (web/src/App.jsx) → API Express (server/index.js) → PostgreSQL (server/schema.sql). Cálculo em server/calc.js.
- Valores no banco em NUMERIC; cálculo em centavos.
- Cada escrita é uma transação que recalcula o histórico e recusa saldo negativo.
- CDI: Banco Central, série 4389, guardado por data; sem internet vale a última taxa.
## Limites da estimativa
Dias úteis = segunda a sexta (feriados não descontados). Datas anteriores à primeira taxa guardada usam essa taxa (não há carga do histórico). IR regressivo e IOF aproximados. Sem integração com o Mercado Pago. Excluir cofrinho só o arquiva.

## Publicar na Vercel com Neon
1. No Neon, crie o projeto e copie a connection string (com "pooled connection").
2. Na Vercel, em Settings > Environment Variables, crie DATABASE_URL (a string do Neon) e JWT_SECRET (texto longo e aleatório).
3. Envie esta pasta (a que tem package.json e vercel.json) como raiz do projeto e faça um novo deploy.
4. Erros da API aparecem nos logs do deploy.

## Conta administradora
Crie sua conta no site e depois, no SQL Editor do Neon, rode (com o seu e-mail):
update users set admin = true where email = 'seu@email.com';

## Conta de administrador
Crie a conta normalmente e, no SQL Editor do Neon, rode: update users set admin = true where email = 'seu@email.com';
Depois atualize o site: aparece o item Administração no menu.
