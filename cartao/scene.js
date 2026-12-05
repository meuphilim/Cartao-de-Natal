// Cartão de Natal: vila nevada na noite de Natal, um diorama pop-up (skill papercraft, caminho 3D).
// harness.js é o harness fixo da skill, mantido como está; este arquivo é o mundo do cartão.
//
// PAPER SPEC ---------------------------------------------------------------------------------------------------------
// BRIEF    cartão de Natal elegante e profissional, aberto num modal; estilo livro pop-up desenhado à mão, feito só
//          com código. Véspera de Natal ao anoitecer, neve caindo, janelas quentes. Precisa ter: a grande árvore
//          enfeitada, a capela, casinhas, presentes, boneco de neve. Não pode: copiar a paleta ou as peças do exemplo
//          ou da galeria; ter texto dentro da cena; ter brilho plástico.
// SUBJECT  a praça de um vilarejo com o grande pinheiro enfeitado no centro (o primeiro olhar), a capela com rosácea
//          acesa atrás, a trilha pisada que sobe do canto inferior direito até a praça.
// STOCK    papel-cartão frio (stock #eef0f5), fibra discreta; neve impressa no próprio chão.
// PALETTE  chão neve #e4e7ee / deriva lilás #b8c0d6; família principal verde-abeto #3d5b4b #4f6e58 #2a4034;
//          acentos cranberry #b0353b e ouro #d6a84c; pedra #c9bba5, reboco #ead9bd, madeira #6e4630;
//          janela #ffc45a; tinta #2e2636; sombra lilás-azul #585c9c; névoa #a9a6c8.
// LIGHT    anoitecer sobre a neve: luz-chave pêssego #ffcaa2 2.7, ~33 graus de altura, ~55 graus fora do eixo; fill
//          violeta #8288c4 0.95; vazamento de sombra #585c9c; janelas e lampiões levam o calor.
// LENS     fov 26, pitch 46, dist 56; faixa nítida na praça (~40 % do quadro), blur máx. 18 px@1080; pinheiros grandes
//          desfocados na borda de baixo.
// FORMAT   janela do modal: ~16:9.5 no desktop, ~4:5 no celular (o harness reenquadra; rotate cobre os dois).
// GROUND   neve azul-clara com manchas de deriva lilás rasgadas, a trilha pisada com pegadas, a praça de pedras.
// LAYOUT   trilha em S do canto inferior direito à praça, com ramais para a capela e para a casa da direita;
//          árvore um pouco à esquerda do centro; grupos de 3-6 peças diferentes; pinheiros fecham o fundo.
// MOTION   tudo sobe dobrando do papel em ordem de pilha (o mais próximo primeiro) quando o cartão abre; clique
//          dobra e desdobra; balanço leve só em pinheiros e arbustos.
// LIFE     flocos de papel caindo, fumaça das chaminés, cervos pastando.
// TYPES    cruz cheia: pinheiros, a grande árvore, lampiões; dobra em caixa: casas e nave da capela; prisma com
//          pirâmide: torre; cartão em camadas: arbustos; pilha de velas: derivas; cartões de frente: presentes,
//          boneco, trenó, cerca, lenha, cervos, cantores.
// SOUND    as dobras suaves do harness (só depois de um clique dentro da cena).
// BANNED   look.md 12; cinza ou preto puro; neve bege; verde de videogame; contorno de adesivo.
// QA       quadro aberto, meio da subida, só a luz-chave (?diag=key), 16:9 e 4:5.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from './harness.js';

const S = P2.shade, M = P2.mix, A = P2.rgba, D = P2.draw2;

// ---- 1. palette -----------------------------------------------------------------------------------------------------
const C = {
  snow: '#e4e7ee', snowB: '#d6dbe7', drift: '#b8c0d6', snowCap: '#f3f3f0', snowRoof: '#f1f1ee',
  lane: '#d8cfc6', laneDark: '#a99a8e', plaza: '#cbc3bc', cobble: '#a1958d',
  fir: '#3d5b4b', firB: '#4f6e58', firDark: '#2a4034', firBlue: '#3c5560',
  berry: '#b0353b', cranberry: '#7e2630', gold: '#d6a84c', goldLight: '#f0cf78',
  stone: '#c9bba5', stoneB: '#b7aa98', rock: '#9fa3b4', wall: '#ead9bd', wallB: '#e3cfae', timber: '#6e4630', bark: '#4a3530',
  slate: '#5d6680', roofRed: '#8f3d36', roofPlum: '#6d4250', window: '#ffc45a', door: '#7a2f30', iron: '#3d3846',
  ink: '#2e2636', deer: '#a8764e', deerLight: '#efe0c6', gift2: '#3f6a58', gift3: '#e8dcc2', coat1: '#2f4f6a', coat2: '#8f3d36',
};
const SHADOW = 'rgba(52,56,112,0.42)';            // a layer's shadow on snow: lilac-blue, never grey

// the world's own light: dusk on snow (lights.json dusk / snow-bright, look.md 8: lilac haze, neutral tint)
const VESPERA = {
  key: '#ffcaa2', ki: 2.7, dir: [-0.82, 0.62, 0.5], fill: '#8288c4', fi: 0.95, sky: '#b4b4dc', skyG: '#4e4a70', si: 0.85,
  leak: '#585c9c', wrap: 0.32, glow: 1.15, lamp: 5.5,
  post: { exposure: 0.98, tint: [1.0, 0.985, 1.0], saturation: 1.0, haze: '#a9a6c8', hazeStart: 26, hazeEnd: 85, hazeAmount: 0.4,
    vignette: 0.12, vignetteColor: '#191a36', shadowTint: '#1c1f48', shadowLift: 0.035 },
};

const TREE = [-1.5, -6];                          // the landmark: the great decorated fir in the square
const PLAZA = [-1.5, -5.2], PLAZA_R = 6.6;
const H = createHarness({
  ground: C.snow, stock: '#eef0f5', bounds: { x0: -64, x1: 64, z0: -66, z1: 36 },
  view: { pitch: 46, dist: 56, target: [0, 1.5, -5] }, focus: [TREE[0], 3.2, TREE[1]], subject: TREE, rotate: true,
  moods: { ...MOODS, vespera: VESPERA }, mood: 'vespera', autoOpen: false,
  light: { distance: 130, shadowExtent: 48, leak: VESPERA.leak, maxPenumbra: 1.0 },
  lens: { greenDesat: 0.12, aoTint: '#2e3266', haze: VESPERA.post.haze },
});

// ---- 2. the leading lines and the places pieces must stay off ---------------------------------------------------------
const lanes = [
  P2.pathLine([[19, 34], [14, 18], [8.5, 9], [4, 3], [0.5, -0.4]]),
  P2.pathLine([[-5.5, -9.5], [-8, -12.5], [-10.8, -14.6]]),
  P2.pathLine([[3.6, -9.8], [6.4, -12.6], [9.6, -14.4]]),
];
const keep = [];
const mark = (x, z, r) => keep.push([x, z, r]);
const onLane = (x, z, m = 0) => lanes.some((L) => L.dist(x, z) < 2.1 + m);
const inPlaza = (x, z, m = 0) => Math.hypot(x - PLAZA[0], z - PLAZA[1]) < PLAZA_R + m;
const free = (x, z, m = 0) => !onLane(x, z, m) && !inPlaza(x, z, m) && keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m);
const blob = (cx, cz, rx, rz, rot, wob, r) => Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2, k = 1 + wob * Math.sin(a * 3 + r * 6) + wob * 0.6 * Math.sin(a * 5 + r * 2);
  const x = Math.cos(a) * rx * k, z = Math.sin(a) * rz * k;
  return [cx + x * Math.cos(rot) - z * Math.sin(rot), cz + x * Math.sin(rot) + z * Math.cos(rot)];
});

// ---- 3. the printed ground: snow, lilac drifts, the trodden lane, the cobbled square ----------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  washes([C.snowB, C.snow, '#dde1ec', '#e9e9ef']);
  for (let i = 0; i < 34; i++) {                       // drift shadows: torn lilac paper, long and low
    const x = -60 + rnd() * 120, z = -62 + rnd() * 94;
    torn(blob(x, z, 3 + rnd() * 6, 1 + rnd() * 1.6, (rnd() - 0.5) * 0.6, 0.12, rnd()), A(C.drift, 0.22 + rnd() * 0.14), 'rgba(250,250,255,0.55)');
  }
  // the square: torn pale stone, cobbles in two tones, a few snow patches over it
  torn(blob(PLAZA[0], PLAZA[1], PLAZA_R + 0.5, PLAZA_R * 0.82, 0.1, 0.05, 0.3), A(C.drift, 0.45));
  torn(blob(PLAZA[0], PLAZA[1], PLAZA_R, PLAZA_R * 0.78, 0.1, 0.05, 0.3), C.plaza, 'rgba(248,248,252,0.75)');
  for (let k = 0; k < 520; k++) {
    const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * PLAZA_R * 0.93, x = PLAZA[0] + Math.cos(a) * rr, z = PLAZA[1] + Math.sin(a) * rr * 0.78;
    g.fillStyle = rnd() < 0.6 ? A(C.cobble, 0.35) : A('#efeae4', 0.5);
    g.beginPath(); g.ellipse(X(x), Z(z), (0.18 + rnd() * 0.12) * ppu, (0.13 + rnd() * 0.07) * ppu, rnd() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, rr = PLAZA_R * (0.55 + rnd() * 0.4); torn(blob(PLAZA[0] + Math.cos(a) * rr, PLAZA[1] + Math.sin(a) * rr * 0.78, 0.8 + rnd(), 0.4 + rnd() * 0.4, rnd(), 0.2, rnd()), C.snowB); }
  // the lanes: a lilac fringe, the trodden paper strip, a worn middle, footprints
  for (const L of lanes) torn(bandOf(L.pts, 2.0), A(C.drift, 0.5), 'rgba(250,250,255,0.4)');
  for (const L of lanes) torn(bandOf(L.pts, 1.55), C.lane, 'rgba(250,250,255,0.75)');
  for (const L of lanes) line(L.pts, 1.0, A(C.laneDark, 0.18));
  for (const L of lanes) L.pts.forEach(([x, z], i) => {
    if (i % 2 || i + 1 >= L.pts.length) return;
    const [nx, nz] = L.pts[i + 1], dx = nx - x, dz = nz - z, n = Math.hypot(dx, dz) || 1, side = (i / 2) % 2 ? 1 : -1, o = 0.28 + rnd() * 0.25;
    g.fillStyle = A(C.laneDark, 0.32);
    g.beginPath(); g.ellipse(X(x - dz / n * o * side), Z(z + dx / n * o * side), 0.11 * ppu, 0.2 * ppu, Math.atan2(dz, dx) + Math.PI / 2, 0, 7); g.fill();
  });
  drifts((x, y) => {                                   // snow crust: sparse pale glints and lilac ticks, gathered in drifts
    if (rnd() < 0.6) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(x, y, 1.4 + rnd() * 1.4, 0, 7); g.fill(); }
    else { g.strokeStyle = A('#9aa3c4', 0.45); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4 + rnd() * 5, y + (rnd() - 0.5) * 2); g.stroke(); }
  }, { n: 7000 });
});

// ---- 4. the pieces: outlines + layered prints designed for this village -------------------------------------------
let rnd = P2.rng(2412);
const between = (a, b) => a + rnd() * (b - a);
const opts = (x, z, scale = 1) => H.cardOpts(x, z, scale);

// a snow cap or blanket over the upper part of a print, its lower edge dripping (the card's cut clips it to the outline)
function capPath(g, box, f, r, { drip = 0.55, step = 0.16 } = {}) {
  const y = box.y0 + box.h * f, n = Math.max(2, Math.round(box.w / (box.w * step))), sw = (box.w + 2) / n;
  g.beginPath(); g.moveTo(box.x0 - 1, y);
  for (let i = 0; i < n; i++) { const x0 = box.x0 - 1 + i * sw, d = sw * drip * (0.6 + r() * 0.6); g.quadraticCurveTo(x0 + sw / 2, y - d, x0 + sw, y + (r() - 0.5) * sw * 0.15); }
  g.lineTo(box.x1 + 1, box.y1 + 1); g.lineTo(box.x0 - 1, box.y1 + 1); g.closePath();
}
const snowLayer = (P, f, o = {}) => P.layer((g) => { capPath(g, P.box, f, P.r, o); g.fill(); }, C.snowCap, { lip: 0.9, shadow: 0.9, shadowColor: SHADOW });
const starPath = (g, cx, cy, R, rIn = 0.45) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? R * rIn : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); };

// -- conifers: tiers laid from the bottom up, scalloped lower edges, needles printed, snow on every tier
function firSpec(w, h, n, { star = 0 } = {}) {
  const trunkH = h * 0.08, apex = h - star, body = apex - trunkH, tiers = [];
  for (let k = 0; k < n; k++) {
    const yb = trunkH + body * (k / n) * 0.86, hw = (w / 2) * (1 - (k / n) * 0.74);
    tiers.push({ yb, hw, top: k === n - 1 ? apex : Math.min(apex, yb + body * 0.42) });
  }
  return { w, h, n, star, apex, trunkH, trunkW: w * 0.11, tiers };
}
function tierPath(g, t, T) {
  const n = Math.max(3, Math.round((t.hw * 2) / (T.w * 0.2))), sw = (t.hw * 2.1) / n, dep = Math.min(sw * 0.35, T.h * 0.028);
  g.beginPath(); g.moveTo(-t.hw * 1.05, t.yb + dep);
  for (let i = 0; i < n; i++) { const x0 = -t.hw * 1.05 + i * sw; g.quadraticCurveTo(x0 + sw / 2, t.yb - dep, x0 + sw, t.yb + dep); }
  g.lineTo(0, t.top); g.closePath();
}
function tierSnow(g, t, T, f, r) {
  const sy = t.yb + (t.top - t.yb) * f, sx = t.hw * (1 - f) * 1.05, n = Math.max(2, Math.round((sx * 2) / (T.w * 0.15))), sw = (sx * 2) / n;
  g.beginPath(); g.moveTo(-sx, sy);
  for (let i = 0; i < n; i++) { const x0 = -sx + i * sw; g.quadraticCurveTo(x0 + sw / 2, sy - sw * (0.45 + r() * 0.3), x0 + sw, sy); }
  g.lineTo(0, t.top + T.h * 0.004); g.closePath();
}
const firOutline = (T) => P2.fromDrawing((g) => {
  D.rect(g, -T.trunkW / 2, 0, T.trunkW, T.trunkH + T.h * 0.05);
  for (const t of T.tiers) { tierPath(g, t, T); g.fill(); }
  if (T.star) { starPath(g, 0, T.apex + T.star * 0.3, T.star * 0.56); g.fill(); D.rect(g, -T.w * 0.02, T.apex - T.star * 0.3, T.w * 0.04, T.star * 0.5); }
}, { w: T.w * 1.16, h: T.h * 1.02, name: 'fir' });
const paintFir = (T, { col, snow = 0.42, deco = false }) => (P) => {
  const { r } = P, pale = M(col, '#e4ecd6', 0.55), dark = S(col, -0.45);
  P.fill(S(col, -0.25)); P.felt(0.8);
  P.layer((g) => g.fillRect(-T.trunkW / 2, -0.2, T.trunkW, T.trunkH + T.h * 0.06), C.bark, { lip: 0.6 });
  T.tiers.forEach((t, k) => {
    P.layer((g) => { tierPath(g, t, T); g.fill(); }, k % 2 ? col : M(col, '#8fae94', 0.14), { rim: 1, lip: 0.7 });
    P.draw((g) => {
      const hh = t.top - t.yb;
      for (const [cc, m] of [[pale, 7], [dark, 4]]) {
        g.fillStyle = A(cc, 0.75);
        for (let i = 0; i < m; i++) { const f = 0.1 + r() * 0.45, half = t.hw * (1 - f) * 0.8, x = (r() - 0.5) * 2 * half; P2.fillLeaf(g, x, t.yb + hh * f, hh * (0.17 + r() * 0.1), -Math.PI / 2 + (x / t.hw) * 0.6, 0.17); }
      }
    });
    if (snow) P.layer((g) => { tierSnow(g, t, T, snow, r); g.fill(); }, C.snowCap, { lip: 0.9, shadow: 0.9, shadowColor: SHADOW });
  });
  if (deco) {
    P.draw((g) => {                                     // garlands: gold bead chains swagged across each tier
      g.fillStyle = C.gold;
      T.tiers.forEach((t) => { const hh = t.top - t.yb, y0 = t.yb + hh * 0.22, hw = t.hw * 0.78 * 0.95;
        for (let i = 0; i <= 24; i++) { const u = i / 24; g.beginPath(); g.arc(-hw + 2 * hw * u, y0 + hh * 0.16 * u - Math.sin(u * Math.PI) * hh * 0.12, T.w * 0.011, 0, 7); g.fill(); } });
    });
    const balls = [], lights = [];
    T.tiers.forEach((t) => {
      const hh = t.top - t.yb;
      for (let i = 0, m = Math.max(1, Math.round((t.hw / T.w) * 8)); i < m; i++) { const f = 0.06 + r() * 0.24, half = t.hw * (1 - f) * 0.82; balls.push([(r() - 0.5) * 2 * half, t.yb + hh * f, T.w * (0.028 + r() * 0.012), [C.berry, C.gold, C.berry, '#efe2c6'][i % 4]]); }
      for (let i = 0, m = Math.round((t.hw / T.w) * 14) + 2; i < m; i++) { const f = 0.12 + r() * 0.55, half = t.hw * (1 - f) * 0.84; lights.push([(r() - 0.5) * 2 * half, t.yb + hh * f]); }
    });
    P.layer((g) => { for (const [x, y, rr, c] of balls) { g.fillStyle = c; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); } }, C.berry, { lip: 1, shadow: 1 });
    P.draw((g) => { g.fillStyle = A('#fff6e0', 0.85); for (const [x, y, rr] of balls) { g.beginPath(); g.arc(x - rr * 0.35, y + rr * 0.35, rr * 0.26, 0, 7); g.fill(); } });
    P.draw((g) => { g.fillStyle = '#ffdc8f'; for (const [x, y] of lights) { g.beginPath(); g.arc(x, y, T.w * 0.012, 0, 7); g.fill(); } });
    P.glow((g) => { for (const [x, y] of lights) { g.beginPath(); g.arc(x, y, T.w * 0.012, 0, 7); g.fill(); } });
    if (T.star) {
      const cy = T.apex + T.star * 0.3;
      P.layer((g) => { starPath(g, 0, cy, T.star * 0.56); g.fill(); }, C.gold, { lip: 1, shadow: 0.8 });
      P.layer((g) => { starPath(g, 0, cy, T.star * 0.3); g.fill(); }, C.goldLight, { lip: 0.6, shadow: 0.6 });
      P.glow((g) => { g.globalAlpha = 0.55; starPath(g, 0, cy, T.star * 0.5); g.fill(); });
    }
  }
  P.innerShade(S(col, -0.6), { alpha: 0.3, blurPx: 10 });
};

// -- snowy bushes: a darker body card and a lighter front card with holly berries (one hinge)
const paintBush = (col, { berries = false } = {}) => (P) => {
  const { box, r } = P;
  P.gradient(S(col, 0.1), S(col, -0.12), 0.5); P.felt(0.8);
  P.marks('leaf', { color: S(col, -0.35), alpha: 0.5, size: 0.17, density: 0.55, angle: 1.1 });
  P.marks('leaf', { color: M(col, '#dfe8cf', 0.4), alpha: 0.45, size: 0.14, density: 0.3, angle: -0.9 });
  snowLayer(P, 0.58);
  if (berries) P.layer((g) => {
    for (let i = 0; i < 5; i++) { const x = box.x0 + box.w * (0.15 + 0.7 * r()), y = box.y0 + box.h * (0.2 + 0.32 * r());
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + Math.cos(k * 2.1) * box.h * 0.05, y + Math.sin(k * 2.1) * box.h * 0.05, box.h * 0.055, 0, 7); g.fill(); } }
  }, C.berry, { lip: 0.8, shadow: 0.8 });
  P.innerShade(S(col, -0.6), { alpha: 0.3, blurPx: 8 });
};
let BUSH_POOL = null;
function bushPool() {
  if (BUSH_POOL) return BUSH_POOL;
  const specs = [[C.fir, true, 4.4], [C.firB, true, 3.8], [C.fir, false, 4.2], [C.firB, false, 3.6]];
  BUSH_POOL = specs.map(([col, berries, w]) => {
    const bPts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.5, lobes: 6, depth: 0.2 }), rnd);
    const fPts = P2.roughen(P2.shape.mound(rnd, { w: w * 0.7, h: w * 0.33, lobes: 5, depth: 0.16 }), rnd).map(([px, py]) => [px + w * 0.08, py]);
    return { col, berries, w, bPts, fPts, bMat: H.printed(bPts, paintBush(S(col, -0.12))), fMat: H.printed(fPts, paintBush(M(col, '#9db5a0', 0.25), { berries })) };
  });
  return BUSH_POOL;
}
function bush(x, z, { scale = 1, col = rnd() < 0.5 ? C.fir : C.firB, berries = rnd() < 0.6 } = {}) {
  const pool = bushPool();
  const v = pool.find((b) => b.col === col && b.berries === berries) || pool[Math.floor(rnd() * pool.length)];
  const k = scale * between(0.85, 1.12);
  const node = new H.THREE.Group();
  const back = makeCard(v.bPts, { materials: v.bMat }), front = makeCard(v.fPts, { materials: v.fMat });
  front.position.z = 0.4;
  node.add(back, front);
  if (rnd() < 0.5) node.scale.x = -1;
  mark(x, z, v.w * 0.4 * k);
  return H.popup(null, null, { node, height: v.w * 0.5, x, z, scale: k, sway: 0.3 });
}
// -- rocks under snow
const paintRock = (P) => {
  const { box } = P, c = C.rock;
  P.gradient(S(c, 0.12), S(c, -0.14), 0.7); P.felt(0.7);
  P.layer((g) => { g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0 - 1); g.lineTo(box.x1 + 1, box.y0 - 1); g.lineTo(box.x1 + 1, box.y1); g.lineTo(box.x0 + box.w * 0.45, box.y1); g.closePath(); g.fill(); }, S(c, -0.2), { lip: 0.7 });
  P.marks('dot', { color: S(c, -0.4), alpha: 0.35, size: 0.04, density: 0.4 });
  snowLayer(P, 0.62, { drip: 0.4 });
  P.innerShade('#2a2c50', { alpha: 0.35, blurPx: 8 });
};
let ROCK_POOL = null;
function rock(x, z, scale = 1) {
  if (!ROCK_POOL) ROCK_POOL = [2.4, 2.9, 3.3].map((w) => {
    const pts = P2.roughen(P2.shape.mound(rnd, { w, h: w * 0.55, lobes: 4, depth: 0.12 }), rnd);
    return { w, pts, m: H.printed(pts, paintRock) };
  });
  const v = ROCK_POOL[Math.floor(rnd() * ROCK_POOL.length)];
  const k = scale * between(0.88, 1.12);
  mark(x, z, v.w * 0.4 * k);
  return H.popup(v.pts, null, { materials: v.m, x, z, scale: k });
}
// -- snow drifts: nested sails stepped in value, the back one tallest and darkest (a stack, each on its own hinge)
const paintDrift = (tone) => (P) => {
  const { box } = P;
  P.gradient(S(tone, 0.05), S(tone, -0.08), 0.4); P.felt(0.5);
  P.layer((g) => { capPath(g, box, 0.62, P.r, { drip: 0.12, step: 0.3 }); g.fill(); }, M(tone, '#ffffff', 0.45), { lip: 0.8, shadow: 0.5, shadowColor: SHADOW });
  P.draw((g) => { g.fillStyle = A('#8790b8', 0.25); g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.16); });
  P.marks('dot', { color: '#ffffff', alpha: 0.6, size: 0.03, density: 0.25 });
  P.innerShade('#3a3f78', { alpha: 0.25, blurPx: 10 });
};
let DRIFT_POOL = null;
function driftStack(x, z, w = 7, h = 2.6) {
  const tones = ['#b9c0d7', '#c9cfe1', '#d8dcea', '#e7e9f1'];
  if (!DRIFT_POOL) DRIFT_POOL = tones.map((t, k) => [0, 1].map(() => {
    const pts = P2.roughen(P2.shape.mound(rnd, { w: 7 * (1 - k * 0.1), h: 2.5 * (1 - k * 0.2), lobes: 2 + (k % 2), depth: 0.1 }), rnd);
    return { pts, m: H.printed(pts, paintDrift(t)) };
  }));
  mark(x, z, w * 0.45);
  const y0 = Math.atan2(H.camera.position.x - x, H.camera.position.z - z), nx = Math.sin(y0), nz = Math.cos(y0), sc = w / 7;
  return DRIFT_POOL.map((variants, k) => {
    const v = variants[Math.floor(rnd() * variants.length)], d = k * 0.65, dx = (k - 1.5) * w * 0.07;
    return H.popup(v.pts, null, { materials: v.m, x: x + nx * d + nz * dx, z: z + nz * d - nx * dx, yaw: y0, scale: sc });
  });
}

// -- cottages: half-timbered box folds, lit windows with shutters, a wreath on the door, a heavy snow roof
function paintWindow(P, x, y, ww, wh, col) {
  P.layer((g) => g.fillRect(x - ww * 0.62, y - wh * 0.08, ww * 0.18, wh * 1.06), col.shutter, { lip: 0.7 });      // shutters
  P.layer((g) => g.fillRect(x + ww * 0.44, y - wh * 0.08, ww * 0.18, wh * 1.06), col.shutter, { lip: 0.7 });
  P.layer((g) => g.fillRect(x - ww * 0.48, y - wh * 0.1, ww * 0.96, wh * 1.14), col.timber, { lip: 0.8 });       // frame
  const pane = (g) => g.fillRect(x - ww * 0.38, y, ww * 0.76, wh * 0.94);
  P.layer(pane, C.window, { lip: 0.4, shadow: 0.9 });
  P.draw((g) => { const gr = g.createRadialGradient(x, y + wh * 0.5, 0, x, y + wh * 0.5, ww * 0.5); gr.addColorStop(0, A('#fff1c4', 0.9)); gr.addColorStop(1, A('#fff1c4', 0)); g.fillStyle = gr; pane(g);
    g.fillStyle = col.timber; g.fillRect(x - ww * 0.04, y, ww * 0.08, wh * 0.94); g.fillRect(x - ww * 0.38, y + wh * 0.45, ww * 0.76, wh * 0.07); });
  P.glow((g) => { g.globalAlpha = 0.9; pane(g); });
  P.layer((g) => g.fillRect(x - ww * 0.56, y - wh * 0.26, ww * 1.12, wh * 0.18), col.timber, { lip: 0.7 });       // window box
  P.layer((g) => { capPath(g, { x0: x - ww * 0.56, x1: x + ww * 0.56, y0: y - wh * 0.13, y1: y - wh * 0.02, w: ww * 1.12, h: wh * 0.11 }, 0, P.r, { drip: 0.3, step: 0.3 }); g.fill(); }, C.snowCap, { lip: 0.8, shadow: 0.8, shadowColor: SHADOW });
  P.layer((g) => { for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x - ww * 0.36 + i * ww * 0.24, y - wh * 0.06, ww * 0.06, 0, 7); g.fill(); } }, C.berry, { lip: 0.6, shadow: 0.6 });
}
function paintDoor(P, x, dw, dh, col) {
  const arch = (g, k = 1) => { g.beginPath(); g.moveTo(x - dw * k / 2, -0.1); g.lineTo(x - dw * k / 2, dh - dw * k / 2); g.arc(x, dh - dw * k / 2, dw * k / 2, Math.PI, 0, true); g.lineTo(x + dw * k / 2, -0.1); g.closePath(); g.fill(); };
  P.layer((g) => arch(g, 1.22), col.timber, { lip: 0.8 });
  P.layer((g) => arch(g, 1), C.door, { lip: 0.7, shadow: 1 });
  P.draw((g) => { g.fillStyle = A(S(C.door, -0.4), 0.7); for (const u of [-0.17, 0.17]) g.fillRect(x + dw * u - dw * 0.02, 0, dw * 0.04, dh * 0.85); g.fillStyle = C.gold; g.beginPath(); g.arc(x + dw * 0.32, dh * 0.42, dw * 0.05, 0, 7); g.fill(); });
  const wy = dh * 0.62, wr = dw * 0.27;                 // the wreath: a ring of leaves, berries and a red bow
  P.layer((g) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; P2.fillLeaf(g, x + Math.cos(a) * wr * 0.8, wy + Math.sin(a) * wr * 0.8, wr * 0.65, a + 1.9, 0.38); } }, C.firB, { lip: 0.7, shadow: 1 });
  P.layer((g) => { for (let i = 0; i < 5; i++) { const a = 0.5 + i * 1.2; g.beginPath(); g.arc(x + Math.cos(a) * wr * 0.85, wy + Math.sin(a) * wr * 0.85, wr * 0.13, 0, 7); g.fill(); }
    g.beginPath(); g.ellipse(x - wr * 0.3, wy - wr * 0.85, wr * 0.32, wr * 0.18, 0.4, 0, 7); g.ellipse(x + wr * 0.3, wy - wr * 0.85, wr * 0.32, wr * 0.18, -0.4, 0, 7); g.fill(); }, C.berry, { lip: 0.8, shadow: 0.8 });
}
const footDrift = (P, hgt = 0.1) => P.layer((g) => {
  const { box, r } = P; g.beginPath(); g.moveTo(box.x0 - 1, box.y0 - 1);
  for (let i = 0; i <= 10; i++) { const x = box.x0 + (box.w * i) / 10; g.lineTo(x, box.y0 + box.h * hgt * (0.5 + 0.6 * Math.abs(Math.sin(i * 1.3 + r() * 2)))); }
  g.lineTo(box.x1 + 1, box.y0 - 1); g.closePath(); g.fill();
}, C.snowCap, { lip: 0.9, shadow: 0.8, shadowColor: SHADOW });
const paintCottageFront = (col, { windows = 2 } = {}) => (P) => {
  const { box } = P, W = box.w, Hh = box.h, t = W * 0.045;
  P.gradient(S(col.wall, 0.06), S(col.wall, -0.1), 0.5); P.felt(0.8);
  P.marks('dab', { color: S(col.wall, -0.18), alpha: 0.22, size: 0.05, density: 0.35 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y1 - t * 1.3, W + 2, t * 1.3); g.fillRect(box.x0 - 1, box.y0 + Hh * 0.6, W + 2, t * 0.9); for (const u of [0.03, 0.97]) g.fillRect(box.x0 + W * u - t / 2, box.y0, t, Hh);
    g.save(); g.beginPath(); g.rect(box.x0, box.y0 + Hh * 0.6, W, Hh * 0.4); g.clip(); g.lineWidth = t * 0.8; g.strokeStyle = col.timber;
    for (const [a, b] of [[0.03, 0.2], [0.97, 0.8]]) { g.beginPath(); g.moveTo(box.x0 + W * a, box.y0 + Hh * 0.6); g.lineTo(box.x0 + W * b, box.y1); g.stroke(); } g.restore(); }, col.timber, { lip: 0.7, depth: 0.8 });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, W + 2, Hh * 0.13 + 1), S(C.stone, -0.06), { lip: 0.7 });
  P.marks('brick', { color: S(C.stone, -0.45), alpha: 0.45, size: 0.05, region: { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y0 + Hh * 0.13 } });
  const ww = W * 0.17, wh = Hh * 0.22, xs = windows === 1 ? [box.x0 + W * 0.26] : [box.x0 + W * 0.2, box.x0 + W * 0.8];
  for (const x of xs) paintWindow(P, x, box.y0 + Hh * 0.3, ww, wh, col);
  paintDoor(P, windows === 1 ? box.x0 + W * 0.68 : box.x0 + W * 0.5, W * 0.19, Hh * 0.5, col);
  footDrift(P);
  P.innerShade(S(col.wall, -0.6), { alpha: 0.28, blurPx: 10 });
};
const paintCottageGable = (col) => (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2, ww = box.w * 0.2;
  P.gradient(S(col.wall, 0.02), S(col.wall, -0.14), 0.5); P.felt(0.8);
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.12 + 1); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.55, box.w + 2, box.w * 0.04); }, col.timber, { lip: 0.7 });
  P.layer((g) => { g.beginPath(); g.arc(cx, box.y0 + box.h * 0.72, ww * 0.62, 0, 7); g.fill(); }, col.timber, { lip: 0.8 });
  P.layer((g) => { g.beginPath(); g.arc(cx, box.y0 + box.h * 0.72, ww * 0.46, 0, 7); g.fill(); }, C.window, { lip: 0.4 });
  P.glow((g) => { g.globalAlpha = 0.85; g.beginPath(); g.arc(cx, box.y0 + box.h * 0.72, ww * 0.46, 0, 7); g.fill(); });
  P.layer((g) => { const x = cx + box.w * 0.02, y = box.y0 + box.h * 0.3; g.fillRect(x - ww * 0.4, y, ww * 0.8, ww * 0.9); }, C.window, { lip: 0.4 });
  P.glow((g) => { const x = cx + box.w * 0.02, y = box.y0 + box.h * 0.3; g.globalAlpha = 0.8; g.fillRect(x - ww * 0.4, y, ww * 0.8, ww * 0.9); });
  P.draw((g) => { const x = cx + box.w * 0.02, y = box.y0 + box.h * 0.3; g.fillStyle = col.timber; g.fillRect(x - ww * 0.03, y, ww * 0.06, ww * 0.9); g.fillRect(x - ww * 0.44, y - ww * 0.05, ww * 0.88, ww * 0.08); });
  footDrift(P, 0.08);
  P.innerShade(S(col.wall, -0.6), { alpha: 0.35, blurPx: 10 });
};
const paintSnowRoof = (roof) => (P) => {
  const { box, r } = P;
  P.fill(roof); P2.scallopTiles(P, box, { color: roof, rows: 6 });
  P.layer((g) => { capPath(g, box, 0.2, r, { drip: 0.5, step: 0.09 }); g.fill(); }, C.snowRoof, { lip: 0.8, shadow: 1.1, rim: 0.4, shadowColor: SHADOW });
  P.draw((g) => { g.fillStyle = A('#cdd8ee', 0.85); for (let x = box.x0 + 0.15; x < box.x1; x += 0.22 + r() * 0.25) { const y = box.y0 + box.h * 0.2, l = 0.12 + r() * 0.3; g.beginPath(); g.moveTo(x - 0.05, y); g.lineTo(x + 0.05, y); g.lineTo(x, y - l); g.closePath(); g.fill(); } });
  P.marks('dab', { color: '#ffffff', alpha: 0.35, size: 0.06, density: 0.25, region: { ...box, y0: box.y0 + box.h * 0.3 } });
  P.marks('dab', { color: '#9aa6c8', alpha: 0.18, size: 0.05, density: 0.2, region: { ...box, y0: box.y0 + box.h * 0.3 } });
  P.innerShade('#3a3f70', { alpha: 0.22, blurPx: 8 });
};
const LIFE = { chimneys: [], deer: [] };
function chimney(node, { w, roofH, x, z, seed }) {
  const cw = w * 0.13, chH = roofH * 0.66, o = opts(x, z);
  const ch = makeCard(P2.shape.rect(cw, chH), { ...o, seed: seed + 11, back: 'kraft', paint: (P) => {
    P.gradient('#9a5a44', '#7a4232', 0.5); P.felt(0.6); P.marks('brick', { color: '#3e1e16', alpha: 0.5, size: 0.14 });
    P.layer((g) => g.fillRect(P.box.x0 - 1, P.box.y1 - P.box.h * 0.13, P.box.w + 2, P.box.h * 0.14), '#5a3328', { lip: 0.7 });
    snowLayer(P, 0.86, { drip: 0.6, step: 0.35 });
  } });
  ch.position.set(-w * 0.24, -roofH * 0.2, 0); node.userData.ridge.add(ch);
  LIFE.chimneys.push({ object: ch, offset: [0, chH * 1.02, 0] });
}
function cottage(x, z, { w, d, wallH, roofH, yaw, roof, windows = 2, seed }) {
  const col = { wall: rnd() < 0.5 ? C.wall : C.wallB, timber: C.timber, shutter: roof === C.slate ? '#4f6a5c' : S(roof, -0.05) };
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.32, paper: H.paper, seed, print: opts(x, z),
    paints: { front: paintCottageFront(col, { windows }), gable: paintCottageGable(col), roof: paintSnowRoof(roof) } });
  chimney(node, { w, roofH, x, z, seed });
  const h = H.popup(null, null, { node, height: wallH + roofH, x, z, yaw });
  H.glowing(h.group); H.lamp(x + Math.sin(yaw) * 2.4, 2.1, z + Math.cos(yaw) * 2.4, 0.9, 9);
  mark(x, z - d / 2, Math.max(w, d) * 0.72);
  return h;
}

// -- the chapel: a stone nave (box fold) with a rose window, and a bell tower (prism with a pyramid spire)
const stoneBase = (P, c = C.stone) => {
  const { box } = P;
  P.gradient(S(c, 0.07), S(c, -0.12), 0.5); P.felt(0.8);
  P.marks('brick', { color: S(c, -0.4), alpha: 0.3, size: 0.07 });
  P.layer((g) => { const s = box.w * 0.08; for (const xe of [box.x0, box.x1 - s]) for (let y = box.y0, k = 0; y < box.y1; y += s * 0.8, k++) g.fillRect(xe + (k % 2 ? (xe === box.x0 ? 0 : s * 0.3) : 0), y, s * (k % 2 ? 0.7 : 1), s * 0.7); }, S(c, 0.08), { lip: 0.8, depth: 0.8 });
};
const lancet = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y + h - w * 0.6); g.quadraticCurveTo(x - w / 2, y + h, x, y + h); g.quadraticCurveTo(x + w / 2, y + h, x + w / 2, y + h - w * 0.6); g.lineTo(x + w / 2, y); g.closePath(); g.fill(); };
function litLancet(P, x, y, w, h) {
  P.layer((g) => lancet(g, x, y - w * 0.12, w * 1.35, h + w * 0.3), S(C.stone, -0.12), { lip: 0.8 });
  P.layer((g) => lancet(g, x, y, w, h), C.window, { lip: 0.4, shadow: 1 });
  P.draw((g) => { g.fillStyle = A('#b05a3a', 0.35); g.fillRect(x - w / 2, y + h * 0.5, w, h * 0.5); g.fillStyle = A(S(C.stone, -0.5), 0.8); g.fillRect(x - w * 0.05, y, w * 0.1, h * 0.9); });
  P.glow((g) => { g.globalAlpha = 0.85; lancet(g, x, y, w, h); });
}
const paintChapelFront = (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2, W = box.w, Hh = box.h;
  stoneBase(P);
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, W + 2, Hh * 0.08), S(C.stone, -0.18), { lip: 0.7 });
  const rr = W * 0.17, ry = Hh * 0.74;                 // the rose window: a stone ring, glowing panes, tracery
  P.layer((g) => { g.beginPath(); g.arc(cx, ry, rr * 1.2, 0, 7); g.fill(); }, S(C.stone, -0.14), { lip: 0.9 });
  P.layer((g) => { g.beginPath(); g.arc(cx, ry, rr, 0, 7); g.fill(); }, C.window, { lip: 0.4, shadow: 1 });
  P.draw((g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = A(['#c2463c', '#3f6a8a', '#d6a84c', '#4f7a5a'][i % 4], 0.45); g.beginPath(); g.moveTo(cx, ry); g.arc(cx, ry, rr, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4); g.closePath(); g.fill(); }
    g.strokeStyle = A(S(C.stone, -0.55), 0.9); g.lineWidth = rr * 0.09;
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(cx, ry); g.lineTo(cx + Math.cos(a) * rr, ry + Math.sin(a) * rr); g.stroke(); }
    g.beginPath(); g.arc(cx, ry, rr * 0.36, 0, 7); g.stroke(); g.fillStyle = C.goldLight; g.beginPath(); g.arc(cx, ry, rr * 0.2, 0, 7); g.fill();
  });
  P.glow((g) => { g.globalAlpha = 0.8; g.beginPath(); g.arc(cx, ry, rr, 0, 7); g.fill(); });
  for (const u of [0.18, 0.82]) litLancet(P, box.x0 + W * u, Hh * 0.3, W * 0.1, Hh * 0.32);
  paintDoor(P, cx, W * 0.2, Hh * 0.46, { timber: S(C.stone, -0.3) });
  footDrift(P, 0.07);
  P.innerShade('#3a2f40', { alpha: 0.3, blurPx: 10 });
};
const paintChapelGable = (P) => { const { box } = P; stoneBase(P, C.stoneB); litLancet(P, (box.x0 + box.x1) / 2, box.h * 0.28, box.w * 0.13, box.h * 0.36); footDrift(P, 0.06); P.innerShade('#3a2f40', { alpha: 0.35, blurPx: 10 }); };
const paintTowerWall = (P) => {
  const { box } = P, cx = (box.x0 + box.x1) / 2, W = box.w, Hh = box.h;
  stoneBase(P, C.stoneB);
  P.layer((g) => { g.fillRect(box.x0 - 1, Hh * 0.62, W + 2, Hh * 0.025); g.fillRect(box.x0 - 1, box.y1 - Hh * 0.03, W + 2, Hh * 0.03); }, S(C.stone, 0.06), { lip: 0.8 });
  P.layer((g) => lancet(g, cx, Hh * 0.68, W * 0.46, Hh * 0.24), S(C.stone, -0.16), { lip: 0.8 });          // the belfry
  P.layer((g) => lancet(g, cx, Hh * 0.7, W * 0.34, Hh * 0.2), '#3a3448', { lip: 0.3, shadow: 1 });
  P.layer((g) => { g.beginPath(); g.moveTo(cx - W * 0.12, Hh * 0.72); g.quadraticCurveTo(cx - W * 0.12, Hh * 0.82, cx, Hh * 0.83); g.quadraticCurveTo(cx + W * 0.12, Hh * 0.82, cx + W * 0.12, Hh * 0.72); g.closePath(); g.fill(); }, C.gold, { lip: 0.9, shadow: 0.8 });
  P.layer((g) => { g.beginPath(); g.arc(cx, Hh * 0.5, W * 0.17, 0, 7); g.fill(); }, '#efe6d2', { lip: 0.8, shadow: 0.8 });   // the clock face
  P.draw((g) => { g.strokeStyle = C.ink; g.lineWidth = W * 0.025; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, Hh * 0.5); g.lineTo(cx, Hh * 0.5 + W * 0.12); g.moveTo(cx, Hh * 0.5); g.lineTo(cx + W * 0.08, Hh * 0.5 + W * 0.02); g.stroke();
    g.fillStyle = C.ink; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.beginPath(); g.arc(cx + Math.cos(a) * W * 0.14, Hh * 0.5 + Math.sin(a) * W * 0.14, W * 0.012, 0, 7); g.fill(); } });
  litLancet(P, cx, Hh * 0.18, W * 0.2, Hh * 0.17);
  footDrift(P, 0.04);
  P.innerShade('#3a2f40', { alpha: 0.3, blurPx: 10 });
};
const paintSpire = (P) => {
  const { box, r } = P;
  P.fill(C.slate); P2.scallopTiles(P, box, { color: C.slate, rows: 7 });
  P.layer((g) => { for (let i = 0; i < 6; i++) { const x = box.x0 + box.w * (0.1 + 0.8 * r()), y = box.y0 + box.h * (0.1 + 0.6 * r()), w = box.w * 0.12, h = box.h * (0.12 + 0.12 * r()); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - h * 0.4, x + w / 2, y); g.lineTo(x + w * 0.2, y + h); g.lineTo(x - w * 0.2, y + h); g.closePath(); g.fill(); } }, C.snowRoof, { lip: 0.8, shadow: 0.9, shadowColor: SHADOW });
  P.layer((g) => g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.06), C.snowRoof, { lip: 0.8, shadow: 0.8, shadowColor: SHADOW });
  P.innerShade('#252a48', { alpha: 0.25, blurPx: 8 });
};
function chapel(x, z, yaw) {
  const w = 6.2, d = 5.4, wallH = 4.6, roofH = 3.4;
  const nave = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed: 501, print: opts(x, z), paints: { front: paintChapelFront, gable: paintChapelGable, roof: paintSnowRoof(C.slate) } });
  const hn = H.popup(null, null, { node: nave, height: wallH + roofH, x, z, yaw });
  H.glowing(hn.group); H.lamp(x + Math.sin(yaw) * 2.8, 2.4, z + Math.cos(yaw) * 2.8, 1.2, 11);
  const tx = x - Math.cos(yaw) * 4.9, tz = z + Math.sin(yaw) * 4.9 + 0.9, s = 2.9;
  const tower = prismFold([[-s / 2, 0], [s / 2, 0], [s / 2, -s], [-s / 2, -s]], { h: 8.2, roof: 'pyramid', roofH: 5.2, paper: H.paper, seed: 521, print: opts(tx, tz), paints: { wall: paintTowerWall, roof: paintSpire } });
  const ht = H.popup(null, null, { node: tower, height: 13.4, x: tx, z: tz, yaw });
  H.glowing(ht.group);
  mark(x, z - d / 2, 5.4); mark(tx, tz - s / 2, 2.8);
}

// -- small cards: lamp posts, presents, a snowman, a sled, fences, a woodpile, deer, carolers
const lampPts = P2.fromDrawing((g) => {
  D.rect(g, -0.28, 0, 0.56, 0.22, 0.05); D.rect(g, -0.09, 0, 0.18, 3.0); D.rect(g, -0.32, 2.85, 0.64, 0.12, 0.03);
  D.poly(g, [[-0.26, 2.95], [0.26, 2.95], [0.34, 3.55], [-0.34, 3.55]]); D.poly(g, [[-0.46, 3.52], [0.46, 3.52], [0, 3.9]]); D.ell(g, 0, 3.94, 0.08, 0.08);
}, { w: 1.0, h: 4.05, name: 'lamp post' });
const paintLamp = (P) => {
  const { box } = P;
  P.gradient(S(C.iron, 0.18), S(C.iron, -0.1), 0.4); P.felt(0.5);
  const pane = (g) => { g.beginPath(); g.moveTo(-0.19, 3.0); g.lineTo(0.19, 3.0); g.lineTo(0.25, 3.48); g.lineTo(-0.25, 3.48); g.closePath(); g.fill(); };
  P.layer(pane, C.window, { lip: 0.4, shadow: 0.8 });
  P.draw((g) => { g.fillStyle = A('#fff2c8', 0.8); g.beginPath(); g.arc(0, 3.24, 0.1, 0, 7); g.fill(); g.fillStyle = C.iron; g.fillRect(-0.02, 3.0, 0.04, 0.48); });
  P.glow((g) => pane(g));
  P.layer((g) => { g.beginPath(); g.ellipse(-0.17, 2.2, 0.17, 0.1, 0.5, 0, 7); g.ellipse(0.17, 2.2, 0.17, 0.1, -0.5, 0, 7); g.fill(); g.fillRect(-0.12, 1.85, 0.08, 0.32); g.fillRect(0.04, 1.85, 0.08, 0.32); }, C.berry, { lip: 0.8, shadow: 0.8 });
  P.layer((g) => { capPath(g, { ...box, y0: 3.55, h: box.y1 - 3.55 }, 0.1, P.r, { drip: 0.4, step: 0.3 }); g.fill(); }, C.snowCap, { lip: 0.8, shadow: 0.8, shadowColor: SHADOW });
};
let LAMP_MAT = null;
function lampPost(x, z) {
  if (!LAMP_MAT) LAMP_MAT = H.printed(lampPts, paintLamp, { cross: true });
  const h = H.popup(lampPts, null, { materials: LAMP_MAT, x, z, cross: true, scale: 1.0 });
  h.group.traverse((o) => { if (o.material === LAMP_MAT && LAMP_MAT[0].emissiveMap) o.userData.setGlow = (v) => { LAMP_MAT[0].emissiveIntensity = v; }; });
  H.glowing(h.group); H.lamp(x, 3.4, z + 0.3, 0.7, 9); mark(x, z, 0.8); return h;
}

const giftPts = (w, h) => P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, h * 0.78, 0.03); D.rect(g, -w * 0.54, h * 0.74, w * 1.08, h * 0.12, 0.03); D.ell(g, -w * 0.16, h * 0.93, w * 0.19, h * 0.1, 0.5); D.ell(g, w * 0.16, h * 0.93, w * 0.19, h * 0.1, -0.5); }, { w: w * 1.2, h: h * 1.08, name: 'gift' });
const paintGift = (c, rib, pattern) => (P) => {
  const { box, r } = P, cx = (box.x0 + box.x1) / 2;
  P.gradient(S(c, 0.08), S(c, -0.12), 0.5); P.felt(0.6);
  if (pattern === 'dots') P.marks('dot', { color: M(c, '#fff6e2', 0.5), alpha: 0.7, size: 0.16, density: 0.5 });
  if (pattern === 'stripe') P.marks('stripe', { color: M(c, '#fff6e2', 0.35), alpha: 0.55, size: 0.1 });
  if (pattern === 'star') P.draw((g) => { g.fillStyle = A(C.goldLight, 0.7); for (let i = 0; i < 5; i++) { starPath(g, box.x0 + box.w * r(), box.y0 + box.h * 0.7 * r(), box.w * 0.07); g.fill(); } });
  P.layer((g) => { g.fillRect(cx - box.w * 0.07, box.y0 - 1, box.w * 0.14, box.h * 0.85); g.fillRect(box.x0 - 1, box.y0 + box.h * 0.36, box.w + 2, box.w * 0.12); }, rib, { lip: 0.8 });
  P.layer((g) => { g.fillRect(box.x0 - 1, box.y0 + box.h * 0.68, box.w + 2, box.h * 0.12); }, S(c, -0.05), { lip: 0.8, shadow: 0.9 });
  P.layer((g) => { g.beginPath(); g.ellipse(cx - box.w * 0.15, box.y0 + box.h * 0.87, box.w * 0.17, box.h * 0.09, 0.5, 0, 7); g.ellipse(cx + box.w * 0.15, box.y0 + box.h * 0.87, box.w * 0.17, box.h * 0.09, -0.5, 0, 7); g.fill(); }, rib, { lip: 0.9, shadow: 0.9 });
  P.innerShade(S(c, -0.6), { alpha: 0.3, blurPx: 6 });
};
const GIFTS = [[C.berry, C.gold, 'dots'], [C.gift2, C.goldLight, 'stripe'], [C.gift3, C.berry, 'star'], [C.cranberry, C.gift3, 'stripe'], ['#e0b65a', C.berry, 'dots'], [C.firBlue, C.gift3, 'star']];
function gift(x, z, k, s = 1) { const [c, rib, pat] = GIFTS[k % GIFTS.length], w = between(1.25, 1.8) * s, h = w * between(0.8, 1.2); return H.popup(giftPts(w, h), paintGift(c, rib, pat), { x, z }); }

const snowmanPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#5a4034'); D.poly(g, [[0.36, 1.5], [0.98, 1.86], [1.02, 1.76], [0.4, 1.36]]); D.poly(g, [[-0.36, 1.5], [-0.95, 1.8], [-0.99, 1.7], [-0.4, 1.36]]);
  g.fillStyle = ink('#e9ebf2'); D.ell(g, 0, 0.56, 0.64, 0.56);
  g.fillStyle = ink('#eff0f5'); D.ell(g, 0, 1.4, 0.47, 0.43);
  g.fillStyle = ink('#f3f4f7'); D.ell(g, 0, 2.04, 0.35, 0.33);
  g.fillStyle = ink(C.berry); D.rect(g, -0.42, 1.68, 0.84, 0.17, 0.07); D.rect(g, 0.1, 1.18, 0.18, 0.54, 0.06);
  g.fillStyle = ink(S(C.berry, -0.25), 'print'); D.rect(g, 0.1, 1.3, 0.18, 0.05); D.rect(g, 0.1, 1.42, 0.18, 0.05);
  g.fillStyle = ink('#2f2b3a'); D.rect(g, -0.38, 2.28, 0.76, 0.09, 0.03); D.rect(g, -0.25, 2.33, 0.5, 0.42, 0.05);
  g.fillStyle = ink(C.berry, 'print'); D.rect(g, -0.25, 2.4, 0.5, 0.08);
  g.fillStyle = ink(C.goldLight, 'print'); D.ell(g, 0.15, 2.44, 0.05, 0.05);
  g.fillStyle = ink('#2f2b3a', 'print'); D.ell(g, -0.12, 2.1, 0.04, 0.045); D.ell(g, 0.12, 2.1, 0.04, 0.045);
  for (const y of [1.48, 1.28, 0.8, 0.55]) D.ell(g, -0.04, y, 0.045, 0.045);
  g.fillStyle = ink('#d9772e'); D.poly(g, [[0, 2.02], [0.3, 1.97], [0, 1.93]]);
  g.fillStyle = ink('#c3c9de', 'print'); D.ell(g, 0.2, 0.3, 0.3, 0.16, -0.4);
}, { w: 2.2, h: 2.85, name: 'snowman' });
const sledPiece = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#5a4034'); D.rect(g, -1.0, 0, 2.0, 0.1, 0.05); D.poly(g, [[0.92, 0], [1.12, 0.06], [1.18, 0.36], [1.06, 0.4], [1.04, 0.14], [0.92, 0.1]]);
  D.rect(g, -0.72, 0.05, 0.1, 0.34); D.rect(g, 0.52, 0.05, 0.1, 0.34);
  g.fillStyle = ink(C.berry); D.rect(g, -0.96, 0.36, 1.92, 0.18, 0.05);
  g.fillStyle = ink(C.gold, 'print'); for (const x of [-0.6, -0.1, 0.4]) D.rect(g, x, 0.4, 0.22, 0.04);
  g.fillStyle = ink(C.gift2); D.rect(g, -0.55, 0.52, 0.62, 0.5, 0.04);
  g.fillStyle = ink(C.goldLight); D.rect(g, -0.27, 0.52, 0.07, 0.5); D.ell(g, -0.3, 1.06, 0.14, 0.07, 0.4); D.ell(g, -0.14, 1.06, 0.14, 0.07, -0.4);
  g.fillStyle = ink(C.gift3); D.rect(g, 0.12, 0.52, 0.42, 0.34, 0.04);
  g.fillStyle = ink(C.berry); D.rect(g, 0.3, 0.52, 0.06, 0.34);
}, { w: 2.5, h: 1.25, name: 'sled' });
const fencePiece = (w = 4.6, h = 1.6, n = 6) => {
  const pts = P2.fromDrawing((g) => { for (let i = 0; i < n; i++) { const x = -w / 2 + (i * (w - 0.22)) / (n - 1); D.poly(g, [[x, 0], [x + 0.22, 0], [x + 0.22, h - 0.12], [x + 0.11, h], [x, h - 0.12]]); } D.rect(g, -w / 2, h * 0.32, w, 0.16); D.rect(g, -w / 2, h * 0.66, w, 0.16); }, { w: w + 0.2, h: h + 0.05, name: 'fence' });
  const paint = (P) => { const c = '#8a5c3e'; P.gradient(S(c, 0.1), S(c, -0.12), 0.4); P.felt(0.6); P.marks('hatch', { color: S(c, -0.35), alpha: 0.3, size: 0.04, angle: 1.4 });
    P.layer((g) => { g.fillRect(P.box.x0, h * 0.32 + 0.16, w, 0.07); g.fillRect(P.box.x0, h * 0.66 + 0.16, w, 0.07); for (let i = 0; i < n; i++) { const x = -w / 2 + (i * (w - 0.22)) / (n - 1); g.beginPath(); g.moveTo(x - 0.02, h - 0.16); g.lineTo(x + 0.11, h + 0.02); g.lineTo(x + 0.24, h - 0.16); g.closePath(); g.fill(); } }, C.snowCap, { lip: 0.8, shadow: 0.8, shadowColor: SHADOW });
    P.innerShade('#2a1a20', { alpha: 0.3, blurPx: 5 }); };
  return [pts, paint];
};
const woodPiece = () => {
  const pts = P2.roughen(P2.fromDrawing((g) => { D.rect(g, -1.2, 0, 2.4, 1.1, 0.1); D.ell(g, 0, 1.05, 1.15, 0.35); }, { w: 2.6, h: 1.5, name: 'woodpile' }), rnd);
  const paint = (P) => {
    const { box, r } = P; P.fill('#5a3a2c');
    P.layer((g) => { for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - (row === 2 ? 1 : 0); i++) { const x = -1.0 + i * 0.4 + (row % 2) * 0.2, y = 0.2 + row * 0.36; g.fillStyle = M('#c99a64', '#a87444', r()); g.beginPath(); g.arc(x, y, 0.18, 0, 7); g.fill(); } }, '#c99a64', { lip: 0.8, shadow: 1 });
    P.draw((g) => { g.strokeStyle = A('#6e4630', 0.6); g.lineWidth = 0.025; for (let row = 0; row < 3; row++) for (let i = 0; i < 6; i++) { const x = -1.0 + i * 0.4 + (row % 2) * 0.2, y = 0.2 + row * 0.36; g.beginPath(); g.arc(x, y, 0.09, 0, 7); g.stroke(); } });
    snowLayer(P, 0.72, { drip: 0.5, step: 0.2 });
    P.innerShade('#2a1a20', { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
};
const deerPiece = (coat = C.deer) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(S(coat, -0.18)); D.rect(g, -0.62, 0, 0.12, 0.78, 0.04); D.rect(g, 0.42, 0, 0.12, 0.78, 0.04);
  g.fillStyle = ink(coat); D.ell(g, 0, 0.98, 0.72, 0.34);
  D.rect(g, -0.46, 0, 0.13, 0.84, 0.05); D.rect(g, 0.56, 0, 0.13, 0.84, 0.05);
  D.poly(g, [[0.42, 1.08], [0.72, 1.0], [0.98, 1.7], [0.74, 1.8]]);
  D.ell(g, 0.97, 1.8, 0.29, 0.17, -0.35);
  g.fillStyle = ink(C.deerLight); D.ell(g, 0.05, 0.76, 0.46, 0.13); D.ell(g, -0.73, 1.14, 0.1, 0.12);
  g.fillStyle = ink(S(coat, -0.1)); D.ell(g, 0.73, 1.97, 0.13, 0.06, 0.6);
  g.fillStyle = ink('#6b4a33'); D.poly(g, [[0.83, 1.9], [0.9, 1.92], [0.82, 2.38], [0.75, 2.36]]); D.poly(g, [[0.8, 2.1], [0.6, 2.27], [0.57, 2.22], [0.79, 2.03]]); D.poly(g, [[0.82, 2.22], [1.0, 2.44], [0.95, 2.47], [0.79, 2.29]]);
  g.fillStyle = ink('#2a2230', 'print'); D.ell(g, 1.02, 1.84, 0.032, 0.036); D.ell(g, 1.22, 1.73, 0.045, 0.04);
  g.fillStyle = ink(C.deerLight, 'print'); for (const [x, y] of [[-0.3, 1.18], [-0.1, 1.24], [0.12, 1.2], [-0.2, 1.06], [0.02, 1.1]]) D.ell(g, x, y, 0.045, 0.04);
}, { w: 2.7, h: 2.6, name: 'deer' });
const carolersPiece = () => {
  const lantern = [0.95, 1.55];
  const [pts, paint] = P2.drawnPiece((g, ink) => {
    for (const [ox, coat, hat] of [[-0.45, C.coat1, C.berry], [0.45, C.coat2, '#e8dcc2']]) {
      g.fillStyle = ink('#2f2b3a'); D.rect(g, ox - 0.18, 0, 0.14, 0.5, 0.04); D.rect(g, ox + 0.04, 0, 0.14, 0.5, 0.04);
      g.fillStyle = ink(coat); D.poly(g, [[ox - 0.36, 0.4], [ox + 0.36, 0.4], [ox + 0.24, 1.45], [ox - 0.24, 1.45]]);
      g.fillStyle = ink('#f1d9bf'); D.ell(g, ox, 1.72, 0.24, 0.26);
      g.fillStyle = ink(hat); D.ell(g, ox, 1.9, 0.25, 0.17); D.ell(g, ox, 2.1, 0.08, 0.08);
      g.fillStyle = ink(hat === C.berry ? '#e8dcc2' : C.gift2); D.rect(g, ox - 0.26, 1.42, 0.52, 0.12, 0.05);
      g.fillStyle = ink('#2a2230', 'print'); D.ell(g, ox - 0.08, 1.74, 0.03, 0.035); D.ell(g, ox + 0.08, 1.74, 0.03, 0.035); D.ell(g, ox, 1.6, 0.05, 0.03);
      g.fillStyle = ink(S(coat, -0.25), 'print'); for (const y of [0.7, 0.95, 1.2]) D.ell(g, ox, y, 0.03, 0.03);
    }
    g.fillStyle = ink('#e9ebf2'); D.rect(g, -0.8, 0, 1.6, 0.14, 0.06);
    g.fillStyle = ink('#efe6d2'); D.rect(g, -0.62, 0.95, 0.42, 0.32, 0.03);                     // the song sheet
    g.fillStyle = ink('#3d3846'); D.rect(g, 0.62, 1.1, 0.07, 0.6); D.rect(g, 0.62, 1.66, 0.36, 0.06);
    D.poly(g, [[lantern[0] - 0.13, 1.4], [lantern[0] + 0.13, 1.4], [lantern[0] + 0.09, 1.66], [lantern[0] - 0.09, 1.66]]);
    g.fillStyle = ink(C.window); D.rect(g, lantern[0] - 0.08, 1.44, 0.16, 0.18, 0.02);
  }, { w: 2.3, h: 2.25, name: 'carolers' });
  return [pts, (P) => { paint(P); P.glow((g) => g.fillRect(lantern[0] - 0.08, 1.44, 0.16, 0.18)); }];
};

// ---- 5. ?test: the material on a few cards under the final light and lens ----------------------------------------------
if (H.flags.TEST) {
  const T = firSpec(6, 9, 5);
  H.popup(firOutline(T), paintFir(T, { col: C.fir }), { x: -2, z: -8, cross: true });
  bush(5, -5); rock(1, -3); H.popup(...snowmanPiece(), { x: 7, z: -8, scale: 1.2 });
  cottage(10, -14, { w: 5, d: 4.2, wallH: 3.4, roofH: 2.5, yaw: -0.25, roof: C.roofRed, seed: 71 });
} else buildWorld();

function buildWorld() {
  // -- the landmark: the great fir, dressed for Christmas (a full cross: the front print reads, the cross gives depth)
  { const T = firSpec(9, 15, 6, { star: 1.5 }); const h = H.popup(firOutline(T), paintFir(T, { col: C.fir, snow: 0.7, deco: true }), { x: TREE[0], z: TREE[1], cross: true, sway: 0.12 }); H.glowing(h.group); mark(TREE[0], TREE[1], 3.2); }
  // presents under it, of different sizes and turns
  [[-3.6, -3.6, 0, 1.1], [-2.3, -3.1, 1, 0.9], [-0.8, -3.4, 2, 1.25], [0.7, -3.9, 3, 0.85], [-4.6, -4.4, 4, 0.8], [1.6, -4.6, 5, 1.0]].forEach(([x, z, k, s]) => gift(x, z, k, s));
  // the chapel behind the square, a lamp at the fork of its lane
  chapel(-11.5, -17.8, 0.3);
  // the cottages
  cottage(10.5, -16.8, { w: 5.2, d: 4.4, wallH: 3.6, roofH: 2.6, yaw: -0.22, roof: C.roofRed, seed: 71 });
  cottage(18.6, -7.8, { w: 4.6, d: 3.8, wallH: 3.2, roofH: 2.4, yaw: -0.6, roof: C.slate, windows: 1, seed: 73 });
  cottage(-19.5, -4.2, { w: 4.4, d: 3.8, wallH: 3.2, roofH: 2.4, yaw: 0.55, roof: C.roofPlum, windows: 1, seed: 79 });
  cottage(1.8, -27, { w: 5.0, d: 4.0, wallH: 3.4, roofH: 2.5, yaw: 0.05, roof: C.roofRed, seed: 83 });
  cottage(-27, -20, { w: 4.6, d: 3.8, wallH: 3.2, roofH: 2.4, yaw: 0.4, roof: C.slate, seed: 89 });
  // lamp posts along the lanes
  for (const [x, z] of [[6.4, 6.4], [3.6, -1.6], [-6.9, -8.6], [7.6, -11.4], [12.4, 15]]) lampPost(x, z);
  // little scenes: each a group of different pieces
  { const sm = H.popup(...snowmanPiece(), { x: 9.2, z: -2.2, scale: 1.35 }); mark(9.2, -2.2, 1.4); H.popup(...sledPiece(), { x: 11.8, z: -1.0, scale: 1.1 }); mark(11.8, -1, 1.4); bush(7.4, -4.4, { scale: 0.85 }); rock(12.6, -3.6, 0.8); void sm; }
  { H.popup(...carolersPiece(), { x: -7.4, z: -2.0, scale: 1.3 }); mark(-7.4, -2, 1.6); H.lamp(-6.2, 2.4, -1.7, 0.45, 6); }
  { const [fPts, fPaint] = fencePiece(), fMat = H.printed(fPts, fPaint); for (const [x, z, yaw] of [[6.6, -12.4, -0.2], [13.6, -12.8, -0.25], [-16.2, -0.6, 0.5]]) { H.popup(fPts, null, { materials: fMat, x, z, yaw }); mark(x, z, 2.4); } }
  { H.popup(...woodPiece(), { x: 21.6, z: -4.6, scale: 1.1 }); mark(21.6, -4.6, 1.5); }
  { const deerCache = new Map(); for (const [x, z, s, c] of [[16, 3.2, 1.25, C.deer], [19.4, 5.6, 1.1, '#b5855a'], [-15.8, 4.8, 1.2, C.deer]]) { let d = deerCache.get(c); if (!d) { const [pts, paint] = deerPiece(c); d = { pts, m: H.printed(pts, paint) }; deerCache.set(c, d); } const h = H.popup(d.pts, null, { materials: d.m, x, z, scale: s }); LIFE.deer.push(h); mark(x, z, 1.6); } }
  // drifts: nested sails in the middle ground and at the edges
  for (const [x, z, w, h] of [[-10.5, 5.5, 7, 2.4], [15.5, 10.5, 8, 2.8], [-22, -11, 7, 2.4], [24, -15, 7, 2.6], [-3.8, 11, 6, 2.0], [4.5, -20.5, 6, 2.2]]) driftStack(x, z, w, h);
  // bushes and rocks at the doors and corners
  for (const [x, z] of [[6.8, -15.2], [14.4, -15.6], [15.6, -5.8], [-16.6, -7.2], [-17.6, -1.6], [-9.2, -15.4], [-18.8, -14.2], [4.6, 1.2], [-9.4, 1.6], [-5.5, -12.5]]) bush(x, z, { scale: between(0.8, 1.1) });
  for (const [x, z] of [[2.2, 4.5], [-12.4, -7], [20.4, -1.2], [-4.4, -15.6]]) rock(x, z, between(0.8, 1.1));

  // -- the fill: snow-laden pines stamped from six prints, clustered by a slow noise; the open ground stays near the lanes
  const PINES = [[C.fir, 6.2, 9.4, 5], [C.firB, 5.4, 8.2, 4], [C.firDark, 6.6, 10.4, 5], [C.firBlue, 5.0, 7.6, 4], [C.fir, 4.4, 6.4, 4], [C.firB, 7.0, 11.2, 6]].map(([col, w, h, n]) => {
    const T = firSpec(w, h, n), pts = firOutline(T); return { pts, h, m: H.printed(pts, paintFir(T, { col }), { cross: true }) };
  });
  const rf = P2.rng(77), noise = (x, z) => Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.17 + 0.4) + 0.6 * Math.sin(x * 0.07 - z * 0.11 + 2);
  for (let z = -64; z < 34; z += 2.4) for (let x = -66; x < 66; x += 2.4) {
    const px = x + (rf() - 0.5) * 2.2, pz = z + (rf() - 0.5) * 2.2, roll = rf(), pick = rf(), sc = 0.75 + rf() * 0.5;
    if (!H.inFrame(px, pz, 0.1, 3) || !free(px, pz, 0.9)) continue;
    const edge = pz < -21 || Math.abs(px - 0.5 * pz * 0) > 23 || pz > 9, n = noise(px, pz);
    const p = edge ? (n > -0.2 ? 0.85 : 0.3) : (n > 0.3 ? 0.4 : 0.12);
    if (roll > p) continue;
    if (!edge && pick < 0.45) { if (pick < 0.3) bush(px, pz, { scale: 0.7 + rf() * 0.4 }); else rock(px, pz, 0.7 + rf() * 0.4); continue; }
    const v = PINES[Math.floor(pick * PINES.length) % PINES.length], s = pz > 9 ? sc * 1.3 : sc;
    H.popup(v.pts, null, { materials: v.m, x: px, z: pz, cross: true, scale: s, sway: 0.25 });
    mark(px, pz, 1.6 * s);
  }
}

// ---- 6. a living world: paper snowflakes, chimney smoke, deer grazing ------------------------------------------------
if (!H.flags.TEST) {
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 12, wind: [0.6, 0.35], box: { w: 16, d: 14, h: 5 } });
  life.fallers({ count: 240, cut: 'flake', colors: ['#f7f6f1', '#eceff7', '#e2e6f3'], size: [0.1, 0.17], fall: [0.3, 0.55], sway: 0.4, tumble: 1.1, land: 5, wind: 0.22 });
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 5, rise: 0.4, size: [0.2, 0.42], colors: ['#eeedf2', '#dedfea'] });
  for (const h of LIFE.deer) life.critter(h.group, { behaviour: 'graze', roam: 0.8 });
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

H.start();

// ---- 7. the card's wiring: the modal page tells the scene when to rise, fold and rest --------------------------------
const hook = window.__papercraft;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let open = false, modalPaused = false, playTimer = null;
const tell = (m) => { if (window.parent !== window) window.parent.postMessage(m, location.origin); };
function setOpen(v) { open = v; hook.setOpen(v); if (reduce) { hook.step(2.5); hook.resume(); } tell({ type: 'cartao:state', open: v }); }
function play(delay = 0.25) {
  clearTimeout(playTimer); modalPaused = false;
  hook.restart(); hook.resume(); open = false; tell({ type: 'cartao:state', open: false });
  playTimer = setTimeout(() => { playTimer = null; if (!modalPaused) setOpen(true); }, delay * 1000);
}
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  const { type } = e.data;
  if (type === 'cartao:play') play(e.data.delay ?? 0.25);
  else if (type === 'cartao:toggle') setOpen(!open);
  else if (type === 'cartao:pause') { modalPaused = true; clearTimeout(playTimer); hook.step(0); }
  else if (type === 'cartao:resume') { modalPaused = false; if (!document.hidden) hook.resume(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hook.step(0);
  else if (!modalPaused) hook.resume();
});
// a click (not a drag) on the scene folds it flat or raises it again
let down = null;
H.renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
H.renderer.domElement.addEventListener('pointerup', (e) => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) setOpen(!open); down = null; });
if (window.parent === window) play(0.4);          // opened on its own: rise straight away
else tell({ type: 'cartao:ready' });
