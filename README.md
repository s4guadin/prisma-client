# Prisma Client — Landing Page

Landing page estática de um cliente avançado de DDNet/Teeworlds, com identidade própria
(roxo, preto e vermelho) e experiência inspirada em [bestclient.fun](https://bestclient.fun/).
Tudo é HTML/CSS/JS puro — **sem build, sem dependências**.

## Como rodar

Basta abrir `index.html` no navegador (duplo clique funciona).

Se preferir um servidor local (evita restrições de `file://` em alguns navegadores):

```powershell
# PowerShell, a partir da pasta do projeto
powershell -ExecutionPolicy Bypass -File tools\serve.ps1
# depois abra http://localhost:8000/
```

Para usar outra porta: `powershell -ExecutionPolicy Bypass -File tools\serve.ps1 -Port 8080`.

Ou qualquer outro servidor estático (`python -m http.server`, `npx serve`, extensão Live Server do VS Code…).

> Dica: `index.html?panel=2` abre direto no painel de Performance (0–3).

## Estrutura

```
index.html            # marcação completa + ícones SVG inline
assets/css/styles.css # design system, cena, painéis, responsivo
assets/js/main.js     # navegação horizontal, interações e easter eggs
assets/img/prisma-logo.png  # logo completa do hero (PNG transparente)
assets/img/prisma-mark.png  # marca do prisma usada no favicon
assets/img/map-bg.png       # fundo do mapa (desfocado via CSS)
assets/img/og-cover.svg
tools/serve.ps1       # servidor estático simples (HttpListener) para testes
preview/              # capturas: prisma-home.png e prisma-download.png
```

## Seções

A página é uma faixa horizontal de 4 painéis controlada pela rolagem vertical (desktop) —
no mobile ela vira rolagem vertical normal:

1. **Hero** — logo, tagline, CTAs e meta.
2. **Features** — recursos do Prisma Client em destaque.
3. **Performance** — stats e medidor de FPS/input lag.
4. **Download** — build exclusivo para Windows e botão de download.

## Interações

- Rolagem vertical → movimento horizontal com interpolação (lerp), parallax da cena e escurecimento progressivo.
- Teclado: `←` `→` `Home` `End` navegam entre painéis; `Esc` fecha menus.
- **F6** alterna as "entidades" do mapa (tees e corações) com toast — easter egg.
- Spotlight que segue o mouse e parallax da cena conforme o ponteiro.
- Suporte a `prefers-reduced-motion` (desliga animações e lerp).

## Personalização rápida

| O que | Onde |
| --- | --- |
| Cores/raio/glow | variáveis em `:root` no topo de `styles.css` (`--violet`, `--red`, `--rose`…) |
| Logo do hero / favicon | `assets/img/prisma-logo.png` e `assets/img/prisma-mark.png` |
| Textos das seções | painéis em `index.html` (`<section class="panel …">`) |
| Números de FPS/lag | medidor no card de Performance em `index.html` |
| Build/requisitos de download | card de Download em `index.html` (`.platform`) |
| Links de comunidade | menu *Socials* e rodapé de download em `index.html` |
| Fundo do mapa / blur | `assets/img/map-bg.png` e `.scene__photo` em `styles.css` |
| Entidades do fundo | SVG `.scene__art` em `index.html` (tees e corações) |

## Notas

- Fontes Montserrat/Montserrat Alternates via Google Fonts (com fallback de sistema).
- Versões/sizes exibidos são fictícios; os links apontam para a comunidade/releases reais do BestClient (não existe comunidade oficial "Prisma Client").
- Logo do hero: `assets/img/prisma-logo.png` com fundo transparente; o favicon usa `assets/img/prisma-mark.png` e o `og-cover.svg` mantém o símbolo vetorial.
