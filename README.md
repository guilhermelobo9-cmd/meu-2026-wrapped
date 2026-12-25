# Meu 2026 Wrapped ✨

🔗 **Acesse:** https://guilhermelobo9-cmd.github.io/meu-2026-wrapped/

Web app mobile-first em **pt-BR**, zero dependências, sem login, sem IA e 100% local no navegador.
Você responde 11 perguntas rápidas (incluindo foto opcional) e recebe até **10 cards animados no formato Stories (1080×1920)** com trilha sonora sintetizada, prontos pra baixar e compartilhar antes da virada.

## Tendências reunidas & recursos
- Retrospectiva estilo **Spotify Wrapped**
- **Upload de foto opcional** (recortada localmente, nunca sai do celular)
- **Trilha sonora e SFX** gerados via Web Audio API (com botão de mudo)
- **Bolo de Conquistas** (uma vela acesa por conquista)
- **"2026 é o novo 2016"** (card dividido retrô vs. neon)
- **Lista de Natal de adulto**
- **Arquétipo de 2026** com barras de atributos (*Caos*, *Resistência*, *Main Character*)
- **Confetes** no card final de resumo
- Ironia do **"acho que não fiz muita coisa este ano…"**
- Movimento **anti-IA / autêntico** (tudo roda no celular, nada sai dele)

## Como rodar localmente

Precisa apenas de [Node.js](https://nodejs.org/). Na pasta do projeto:

```bash
node serve.js
```

Depois abra `http://localhost:5173` no navegador.

## Publicação

Este projeto já está publicado gratuitamente via **GitHub Pages** em [guilhermelobo9-cmd.github.io/meu-2026-wrapped](https://guilhermelobo9-cmd.github.io/meu-2026-wrapped/).

Se quiser publicar uma cópia própria:
- **GitHub Pages:** faça fork/subida desta pasta para um repositório e ative Pages na branch `main` (raiz `/`).
- **Netlify Drop:** acesse [app.netlify.com/drop](https://app.netlify.com/drop) e arraste a pasta `meu-2026-wrapped`.
- **Cloudflare Pages:** crie um projeto e envie os arquivos estáticos (sem comando de build).

> A constante `SITE_URL` no topo de `cards.js` já aponta para `guilhermelobo9-cmd.github.io/meu-2026-wrapped` (se usar domínio próprio, basta alterar lá).

## Arquivos
- `index.html` — estrutura das 3 telas (início, quiz, story viewer)
- `styles.css` — visual mobile-first, gradientes e animações
- `audio.js` — trilha sonora lo-fi e efeitos sonoros via Web Audio API
- `cards.js` — renderizadores em Canvas 2D (1080×1920 PNG)
- `app.js` — perguntas, upload local de foto, `localStorage`, player de Stories, export e compartilhamento
- `serve.js` — servidor estático local
- `manifest.webmanifest` — metadados básicos de PWA
