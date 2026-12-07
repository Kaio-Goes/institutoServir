# Inscrições do site → Google Sheets

A ficha em `/inscricao/mulheres-que-transformam` envia cada inscrição pelo servidor do site
para um Apps Script ligado a uma planilha Google, que grava uma linha por inscrição.

## 1. Criar a planilha e o script

1. Crie uma planilha no Google Drive da conta do instituto (por exemplo, "Inscrições – Mulheres que Transformam").
2. Na planilha, abra **Extensões > Apps Script**.
3. Apague o conteúdo do arquivo `Código.gs` e cole o conteúdo de [`inscricoes.gs`](./inscricoes.gs).
4. Na linha `const SECRET = 'COLE_AQUI_O_SEGREDO';`, troque o texto por um segredo longo e aleatório.
   Para gerar um, rode no terminal: `openssl rand -hex 32`.
5. Salve.

## 2. Publicar como app da Web

1. Clique em **Implantar > Nova implantação**.
2. Em "Selecionar tipo", escolha **App da Web**.
3. **Executar como:** Eu (a conta dona da planilha).
4. **Quem pode acessar:** Qualquer pessoa.
   O endereço só aceita gravações que trazem o segredo, então ninguém consegue gravar sem ele.
5. Clique em **Implantar**, autorize o acesso à planilha e copie a **URL do app da Web**
   (termina em `/exec`).

Se você alterar o script depois, use **Implantar > Gerenciar implantações > Editar > Nova versão**.
Isso mantém a mesma URL.

## 3. Configurar o site

Defina as duas variáveis de ambiente no servidor do site (na Vercel: Project → Settings →
Environment Variables) e, para testar localmente, num arquivo `.env.local`:

```
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/XXXXXXXX/exec
GOOGLE_SHEETS_WEBHOOK_SECRET=o-mesmo-segredo-do-script
```

Depois de configurar, faça um novo deploy. Sem essas variáveis, o formulário mostra uma
mensagem pedindo para a participante falar com a equipe pelo WhatsApp.

## O que a planilha recebe

- Uma linha por inscrição, com data e hora, na aba **Inscrições**, criada automaticamente.
- CPF repetido no mesmo projeto é recusado, e o site avisa a participante.
- Os dados incluem CPF, RG e endereço. Compartilhe a planilha só com quem organiza o projeto (LGPD).
