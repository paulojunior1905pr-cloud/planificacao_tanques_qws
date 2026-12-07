// Gera resumo.json (avanço de cada tanque) e as miniaturas limpas em imagens/ para a página inicial.
// Abre cada modelo de tanques.json num navegador sem janela e lê os números que a própria página calcula.
// Uso (na raiz do site): node ferramentas/resumo_painel.js        (precisa do pacote playwright)
//   --sem-imagens  só atualiza o resumo.json
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const raiz = path.resolve(__dirname, '..');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0].split('#')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
}).listen(0);
const curto = s => s.replace(/^Avanço físico (global|do flutuador)$/i, (m, a) => a === 'global' ? 'Costado' : 'Flutuador')
  .replace(/^Avanço do fundo interno.*$/i, 'Fundo interno').replace(/\s*–\s*acabamento$/i, '').replace(/^Lençol limpo$/i, 'Lençol limpo');
(async () => {
  const porta = srv.address().port, imagens = !process.argv.includes('--sem-imagens');
  const tanques = JSON.parse(fs.readFileSync(path.join(raiz, 'tanques.json'), 'utf8'));
  const b = await chromium.launch(), out = {};
  for (const t of tanques) {
    const p = await b.newPage({ viewport: { width: 1400, height: 900 }, colorScheme: 'light' });
    await p.goto(`http://localhost:${porta}/${t.modelo}`, { waitUntil: 'networkidle' }).catch(() => {});
    await p.waitForTimeout(2500);
    const r = await p.evaluate(() => {
      const num = s => parseFloat(String(s).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.'));
      const g = document.getElementById('g');
      const card1 = g && g.closest('.card');
      const lbl1 = card1 ? card1.querySelector('.lbl').textContent.trim() : '';
      let sts = [...document.querySelectorAll('#stages .st, aside .st')];
      const vistos = new Set(); sts = sts.filter(e => !vistos.has(e) && vistos.add(e));
      const etapas = [];
      for (const s of sts) {  // as primeiras etapas do primeiro bloco (costado)
        const nome = s.querySelector('.name').textContent.trim();
        if (etapas.some(e => e.nome === nome)) break;
        const sw = s.querySelector('.sw'); const cs = sw ? getComputedStyle(sw) : null;
        etapas.push({ nome, pct: num(s.querySelector('.pct').textContent), cor: cs ? (cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor) : '' });
      }
      const extras = [...document.querySelectorAll('aside .big')].filter(e => e !== g).map(e => {
        const c = e.closest('.card'), l = c && c.querySelector('.lbl');
        return { nome: l ? l.textContent.trim() : '', pct: num(e.textContent), cor: getComputedStyle(e).color };
      });
      const dt = (document.querySelector('.date') || {}).textContent || '';
      const m = dt.match(/\d{2}\/\d{2}\/\d{4}/);
      return { data: m ? m[0] : '', global: g ? num(g.textContent) : null, rotulo: lbl1, etapas, extras };
    });
    r.extras.forEach(e => e.nome = curto(e.nome));
    out[t.id] = r;
    if (imagens) {  // miniatura: só o 3D, sem botões nem legendas
      await p.addStyleTag({ content: '.stage>*:not(canvas){display:none!important}aside{display:none!important}.main{display:block!important;flex:none!important}.stage{width:960px!important;height:600px!important;min-height:0!important}' });
      await p.evaluate(() => dispatchEvent(new Event('resize')));
      await p.waitForTimeout(1500);
      const st = await p.$('#stage');
      if (st) await st.screenshot({ path: path.join(raiz, 'imagens', t.id + '.png') });
    }
    await p.close();
    console.log(t.id, r.global, r.data);
  }
  fs.writeFileSync(path.join(raiz, 'resumo.json'), JSON.stringify(out, null, 1) + '\n');
  await b.close(); srv.close();
})();
