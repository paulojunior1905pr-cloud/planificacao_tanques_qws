// Gera as miniaturas dos cartões do painel (imagens/TQ-xxxxx.png no tema claro e imagens/escuro/TQ-xxxxx.png no escuro),
// todas no mesmo ângulo (215°) e sem os botões do 3D.
// Uso: na pasta do site, rode "python -m http.server 8765" e depois "node ferramentas/miniaturas.js" (precisa do Playwright).
// Tanque novo: acrescente o id e a distância da câmera em TQ abaixo (220 para Ø 98,5 m; ~120 para Ø 50 m).
const {chromium} = require('playwright');
const path = require('path');
const TQ = {'TQ-61006': 220, 'TQ-61007': 220, 'TQ-61009': 220, 'TQ-62025': 120, 'TQ-69024': 105};
const BASE = process.argv[2] || 'http://localhost:8765/';
const RAIZ = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const tema of ['light', 'dark']) for (const [t, dist] of Object.entries(TQ)) {
    const c = await b.newContext({viewport: {width: 1300, height: 900}}); const p = await c.newPage();
    await p.addInitScript(x => localStorage.setItem('tema-tanques', x), tema);
    await p.goto(BASE + 'tanques/' + t + '.html'); await p.waitForTimeout(3000);
    await p.addStyleTag({content: '.views,.modes,.ctrl,.hint,.roofbar,.parts,#tip{display:none!important}.stage{border:0!important;border-radius:0!important}'});
    await p.evaluate(d => { controls.autoRotate = false; camAt(215, d); }, dist);
    await p.waitForTimeout(1500);
    const bb = await (await p.$('#stage')).boundingBox();
    const h = Math.min(bb.height, Math.round(bb.width * 602 / 962)), y = bb.y + Math.max(0, (bb.height - h) / 2);
    const destino = path.join(RAIZ, 'imagens', tema === 'dark' ? 'escuro' : '', t + '.png');
    await p.screenshot({path: destino, clip: {x: bb.x, y, width: bb.width, height: h}});
    console.log('ok:', path.relative(RAIZ, destino)); await c.close();
  }
  await b.close();
})();
