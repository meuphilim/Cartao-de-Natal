# Cartão de Natal — papercraft pop-up

- `index.html` — página de exemplo com o modal (folha de papel-cartão) e o botão "Abrir o cartão".
- `cartao/` — a cena pop-up em three.js: `scene.js` (a vila) + `harness.js` (harness fixo da skill papercraft).
- `papercraft/lib/` — kit da skill [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT, ver LICENSE-papercraft).

- `vendor/three/` — Three.js r187 minificado (`three.module.min.js` + `three.core.min.js`, MIT) local, sem dependência de CDN.

## Rodar
Precisa ser servido por http (ES modules), ex.: `npx serve .` ou `python3 -m http.server` e abrir `/index.html`.

## Integrar no seu site
Copie o `<dialog id="cartao">`, o CSS e o `<script>` de `index.html`; ajuste `SCENE_URL` para o caminho de `cartao/index.html`
(mesma origem). A cena carrega só na primeira abertura e pausa quando o modal fecha.
