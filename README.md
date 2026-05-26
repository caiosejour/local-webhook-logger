# Webhook Inspector

Servidor simples para debugar webhooks em tempo real no navegador. Console.log remoto via SSE.

## Requisitos

- Node.js 18+
- [ngrok](https://ngrok.com/) (para expor a porta 3000 publicamente)

## Instalação

```bash
npm install
```

## Uso

1. Subir o servidor:

   ```bash
   npm start
   ```

   Servidor roda em `http://localhost:3000`.

2. Em outro terminal, abrir túnel com ngrok:

   ```bash
   ngrok http 3000
   ```

3. Cadastrar webhook no serviço externo usando o endereço público do ngrok:

   ```
   https://<id>.ngrok-free.app/webhooks/evolutiongo
   ```

4. Abrir `http://localhost:3000` no navegador. Cada requisição recebida em `/webhooks/*` aparece na lista em tempo real, com headers, query e body.

## Endpoints

- `GET  /` — UI de inspeção.
- `GET  /stream` — stream SSE de eventos.
- `GET  /history` — últimos 200 eventos em JSON.
- `ANY  /webhooks/*` — recebe qualquer requisição (POST, GET, etc), aceita JSON, form-urlencoded ou texto cru.

## Observações

- Sem autenticação. Uso pessoal/local.
- Histórico em memória — reinício do servidor limpa tudo.
