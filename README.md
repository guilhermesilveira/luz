# Luz

Um laboratório de programação visual para crianças. Fórmulas pequenas em português são compiladas com segurança para GLSL e desenhadas em tempo real com WebGL2.

## Desenvolvimento

```bash
npm run dev
```

A aplicação escuta em `http://127.0.0.1:3057`.

## Produção local

```bash
npm run build
npm start
```

O endereço público esperado é `https://luz.matesia.com.br`, servido por Cloudflare Tunnel.

Serviços locais instalados:

- `com.matesia.luz.next` — Next.js em `127.0.0.1:3057`
- `com.cloudflare.cloudflared.luz-matesia` — túnel `luz-matesia`
- `~/.cloudflared/config-luz-matesia.yml` — rota pública

## Linguagem

As saídas `vermelho`, `verde` e `azul` começam automaticamente em zero. `opacidade` começa em um e também aceita o nome técnico `alpha`. Assim, uma única linha já cria uma animação:

```text
vermelho = onda(x * 8 + tempo)
```

Palavras disponíveis: `onda`, `distancia`, `limite`, `degrau`, `ruido`, `angulo`, `absoluto`, `minimo`, `maximo` e `mistura`.

## Aprendizados

A rota `/aprender/[slug]` contém uma trilha de nove aprendizados e dezenas de passos. Cada passo traz uma explicação curta, o código editável e o shader ao vivo.

## Verificação

```bash
npm run check
curl -fsS http://127.0.0.1:3057/api/health
```
