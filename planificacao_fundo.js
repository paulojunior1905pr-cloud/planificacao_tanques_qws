/* Botão "Fundo (PNG)": desenha no navegador a planificação (vista de cima) do fundo interno do tanque
   com a situação de WAB2 (tratamento) e Acabamento 2930 (pintura) e baixa o PNG. Usa os dados que já estão na página:
   FUNDO (chapas com polígono em metros, x = leste, y = norte), FUNDO_P ("F20-3" -> [WAB2, Acab2930] de 0 a 1),
   BACIAS ([ângulo, raio]), NUM (BVs e PLs do costado) e window.FUNDO_CFG (faixa da escada).
   Cores iguais às do 3D e da planilha: Acabamento 2930 verde, WAB2 cinza aço, em andamento quadriculado,
   não iniciada cinza-claro hachurado. Imagem sempre clara, independente do tema do site. */
(function () {
  'use strict';
  var C = { wab: '#7F878E', acab: '#3E8E5E', ni: '#F2F3F4', niL: '#C3C8CD', edge: '#A9AFB5', ink: '#1B2430', muted: '#5B6672',
    bvC: '#C62828', pl: '#00838F', esc: '#E0B000', card: '#F4F5F3', cardEdge: '#D3D8D4' };
  var FD = "'Barlow Condensed','Arial Narrow',Arial,sans-serif", FB = "'IBM Plex Sans',Arial,sans-serif", FM = "'IBM Plex Mono','Courier New',monospace";
  function g(n) { try { return Function('return typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined')(); } catch (e) { return undefined; } }
  function fmt(x, d) { return x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function pc(v) { return fmt(v * 100, 1) + '%'; }

  function dados() {
    var F = g('FUNDO') || [], P = g('FUNDO_P') || {}, R = 0;
    var ch = F.map(function (f) { var v = P[f.id] || [0, 0]; f.pts.forEach(function (q) { R = Math.max(R, Math.hypot(q[0], q[1])); });
      return { id: f.id, t: f.t, ar: f.ar, poly: f.pts, w: Math.min(1, +v[0] || 0), a: Math.min(1, +v[1] || 0) }; });
    var tot = 0, w = 0, a = 0; ch.forEach(function (d) { tot += d.ar; w += d.ar * d.w; a += d.ar * d.a; });
    var pts = []; (g('NUM') || []).forEach(function (n) { var s = String(n[1]); if (s.indexOf('BV') === 0 || s.indexOf('PL') === 0) pts.push([n[0], s]); });
    var tq = ((document.querySelector('h1') || {}).textContent || document.title).match(/TQ-\d+/);
    return { nw: ch.filter(function (d) { return d.w >= 1; }).length, na: ch.filter(function (d) { return d.a >= 1; }).length, ch: ch, tot: tot, w: w, a: a, R: R || 49.4, pts: pts, bac: g('BACIAS') || [], esc: (window.FUNDO_CFG || {}).escada, tq: tq ? tq[0] : '' };
  }

  var pats = {};
  function padrao(x, tipo) { // hachura (não iniciada) ou quadriculado (em andamento) sobre fundo claro
    if (pats[tipo]) return pats[tipo];
    var c = document.createElement('canvas'), k = 18; c.width = c.height = k; var y = c.getContext('2d');
    if (tipo === 'ni') { y.fillStyle = C.ni; y.fillRect(0, 0, k, k); y.strokeStyle = C.niL; y.lineWidth = 1.6;
      y.beginPath(); y.moveTo(0, k); y.lineTo(k, 0); y.moveTo(-k / 2, k / 2); y.lineTo(k / 2, -k / 2); y.moveTo(k / 2, k * 1.5); y.lineTo(k * 1.5, k / 2); y.stroke(); }
    else { var base = tipo === 'acab' ? '#DADDE0' : '#EEF0F1', cor = tipo === 'acab' ? C.acab : C.wab;
      y.fillStyle = base; y.fillRect(0, 0, k, k); y.strokeStyle = cor; y.lineWidth = 2.6;
      y.beginPath(); y.moveTo(0, 0); y.lineTo(k, k); y.moveTo(k, 0); y.lineTo(0, k); y.stroke(); }
    return (pats[tipo] = x.createPattern(c, 'repeat'));
  }
  function preenchimento(x, d) {
    if (d.a >= 1) return C.acab; if (d.a > 0) return padrao(x, 'acab');
    if (d.w >= 1) return C.wab; if (d.w > 0) return padrao(x, 'wab'); return padrao(x, 'ni');
  }

  function planta(x, D, cx, cy, s) {
    var X = function (m) { return cx + m * s; }, Y = function (m) { return cy - m * s; }, R = D.R, K = Math.PI / 180;
    x.lineJoin = 'round';
    D.ch.forEach(function (d) {
      x.beginPath(); d.poly.forEach(function (q, i) { if (i) x.lineTo(X(q[0]), Y(q[1])); else x.moveTo(X(q[0]), Y(q[1])); }); x.closePath();
      x.fillStyle = preenchimento(x, d); x.fill();
      x.strokeStyle = (d.a >= 1 || d.w >= 1) ? 'rgba(255,255,255,0.7)' : C.edge; x.lineWidth = 1.1; x.stroke();
    });
    x.strokeStyle = C.ink; x.lineWidth = 6; x.beginPath(); x.arc(cx, cy, R * s, 0, 2 * Math.PI); x.stroke();
    // escada
    if (D.esc) { var a0 = Math.min(D.esc[0], D.esc[1]), a1 = Math.max(D.esc[0], D.esc[1]);
      x.strokeStyle = C.esc; x.lineWidth = s * 0.55; x.beginPath(); x.arc(cx, cy, (R + 1.3) * s, (a0 - 90) * K, (a1 - 90) * K); x.stroke();
      var am = (a0 + a1) / 2 * K, re = (R + 3.2) * s; x.fillStyle = '#A07C00'; x.font = '700 ' + Math.round(s * 1.2) + 'px ' + FB; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText('escada', cx + re * Math.sin(am), cy - re * Math.cos(am)); }
    // bacias de dreno
    D.bac.forEach(function (b) { var t = b[0] * K; x.fillStyle = '#fff'; x.strokeStyle = C.ink; x.lineWidth = 3;
      x.beginPath(); x.arc(X(b[1] * Math.sin(t)), Y(b[1] * Math.cos(t)), s * 0.7, 0, 2 * Math.PI); x.fill(); x.stroke(); });
    // fiadas (lado oeste, ímpares) e segmentos do anular (ímpares)
    x.font = '600 ' + Math.round(s * 0.8) + 'px ' + FM; x.fillStyle = C.muted; x.textAlign = 'right'; x.textBaseline = 'middle';
    var fi = {}; D.ch.forEach(function (d) { if (d.t === 'anular') return; var f = +d.id.split('-')[0].slice(1); var F = fi[f] || (fi[f] = { y: 0, n: 0, x: 1e9 });
      d.poly.forEach(function (q) { F.y += q[1]; F.n++; F.x = Math.min(F.x, q[0]); }); });
    Object.keys(fi).forEach(function (f) { if (f % 2 === 0) return; var F = fi[f]; x.fillText('F' + f, X(F.x) - s * 0.4, Y(F.y / F.n)); });
    x.textAlign = 'center'; x.font = '500 ' + Math.round(s * 0.62) + 'px ' + FM;
    D.ch.forEach(function (d) { if (d.t !== 'anular' || +d.id.slice(1) % 2 === 0) return; var mx = 0, my = 0; d.poly.forEach(function (q) { mx += q[0]; my += q[1]; });
      var t = Math.atan2(mx, my), r = (R - 1.9) * s; x.fillText(d.id, cx + r * Math.sin(t), cy - r * Math.cos(t)); });
    // ângulos e norte
    x.fillStyle = C.muted; x.font = '600 ' + Math.round(s * 1.15) + 'px ' + FM;
    for (var a = 30; a < 360; a += 30) { var ta = a * K, rr = R * s + s * 6.2; x.fillText(a + '°', cx + rr * Math.sin(ta), cy - rr * Math.cos(ta)); }
    var ny = cy - R * s - s * 6; x.fillStyle = C.ink; x.font = '700 ' + Math.round(s * 2) + 'px ' + FD; x.textAlign = 'right'; x.fillText('N  0°', cx - s * 1.2, ny + s * 0.6); x.textAlign = 'center';
    x.beginPath(); x.moveTo(cx, ny - s * 0.5); x.lineTo(cx - s * 0.7, ny + s * 0.9); x.lineTo(cx + s * 0.7, ny + s * 0.9); x.closePath(); x.fill();
    // BVs e PLs do costado
    D.pts.forEach(function (p) { var t = p[0] * K, r = R * s, pl = p[1].indexOf('PL') === 0, px = cx + r * Math.sin(t), py = cy - r * Math.cos(t);
      x.fillStyle = '#fff'; x.strokeStyle = pl ? C.pl : C.bvC; x.lineWidth = 4; x.beginPath();
      if (pl) x.rect(px - s * 0.55, py - s * 0.55, s * 1.1, s * 1.1); else x.arc(px, py, s * 0.65, 0, 2 * Math.PI); x.fill(); x.stroke();
      var r3 = R * s + s * (pl ? 4.4 : 2.6); x.fillStyle = pl ? C.pl : C.bvC; x.font = '700 ' + Math.round(s * 1.25) + 'px ' + FD;
      x.fillText(p[1], cx + r3 * Math.sin(t), cy - r3 * Math.cos(t)); });
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  }

  function txt(x, s, X, Y, f, c) { x.font = f; x.fillStyle = c || C.ink; x.fillText(s, X, Y); return x.measureText(s).width; }
  function sw(x, f, X, Y, w, h) { x.fillStyle = f; x.fillRect(X, Y, w, h); x.strokeStyle = '#555'; x.lineWidth = 1.5; x.strokeRect(X + 0.75, Y + 0.75, w - 1.5, h - 1.5); }
  function cardItem(x, X, Y, w, h, f, nome, val, sub, v) {
    x.fillStyle = C.card; x.fillRect(X, Y, w, h); x.strokeStyle = C.cardEdge; x.lineWidth = 2; x.strokeRect(X + 1, Y + 1, w - 2, h - 2);
    sw(x, f, X + 24, Y + 30, 46, 46); txt(x, nome, X + 88, Y + 66, '700 38px ' + FD);
    x.textAlign = 'right'; txt(x, val, X + w - 24, Y + 68, '700 48px ' + FD); x.textAlign = 'left';
    txt(x, sub, X + 24, Y + 112, '400 22px ' + FB, C.muted);
    x.fillStyle = '#E2E5E7'; x.fillRect(X + 24, Y + h - 22, w - 48, 8); x.fillStyle = f; x.fillRect(X + 24, Y + h - 22, (w - 48) * Math.min(1, v), 8);
  }

  function desenhar(D) {
    var RA = D.R + 8.5, W = 2600, s = 1180 / RA, top = 96, plan = 2 * RA * s, H = top + plan + 330, cx = W / 2, cy = top + RA * s + 10;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H; var x = cv.getContext('2d'); pats = {};
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    x.fillStyle = C.ink; x.fillRect(0, 0, W, 96);
    x.fillStyle = '#FFFFFF'; x.font = '700 50px ' + FD; x.textBaseline = 'middle'; x.fillText((D.tq ? D.tq + ' · ' : '') + 'Fundo interno – WAB2 e Acabamento 2930', 40, 50);
    x.font = '500 24px ' + FB; x.fillStyle = '#C9CED4'; x.textAlign = 'right'; x.fillText('Vista de cima · 0° = Norte · F1 (norte) a F' + Object.keys(D.ch.reduce(function (m, d) { if (d.t !== 'anular') m[d.id.split('-')[0]] = 1; return m; }, {})).length + ' (sul)', W - 40, 50);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    planta(x, D, cx, cy, s);
    var fy = top + plan + 40; x.fillStyle = '#C0C5CA'; x.fillRect(40, fy - 14, W - 80, 1.5);
    var gw = 768, w3 = (W - 80 - gw - 48) / 2;
    cardItem(x, 40, fy, w3, 150, C.wab, 'WAB2', pc(D.w / D.tot), D.nw + ' de ' + D.ch.length + ' chapas concluídas', D.w / D.tot);
    cardItem(x, 40 + w3 + 24, fy, w3, 150, C.acab, 'Acabamento 2930', pc(D.a / D.tot), D.na + ' de ' + D.ch.length + ' chapas concluídas', D.a / D.tot);
    var X = W - 40 - gw, av = (D.w + D.a) / 2 / D.tot; x.fillStyle = C.ink; x.fillRect(X, fy, gw, 150);
    txt(x, 'Avanço do fundo', X + 28, fy + 48, '600 32px ' + FB, '#C9CED4'); txt(x, 'média de WAB2 e Acabamento 2930', X + 28, fy + 86, '400 24px ' + FB, '#9AA5B0');
    x.textAlign = 'right'; txt(x, pc(av), X + gw - 24, fy + 120, '700 84px ' + FD, '#FFFFFF'); x.textAlign = 'left';
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(X + 28, fy + 132, gw - 56, 8); x.fillStyle = C.acab; x.fillRect(X + 28, fy + 132, (gw - 56) * Math.min(1, av), 8);
    // legenda
    var ly = fy + 205, lx = 40, it = [[C.acab, 'Acabamento 2930'], [C.wab, 'WAB2'], [padrao(x, 'acab'), 'Acabamento em andamento'], [padrao(x, 'wab'), 'WAB2 em andamento'], [padrao(x, 'ni'), 'Não iniciada']];
    it.forEach(function (e) { sw(x, e[0], lx, ly, 46, 30); lx += 58 + txt(x, e[1], lx + 58, ly + 24, '500 24px ' + FB) + 34; });
    x.fillStyle = '#fff'; x.strokeStyle = C.ink; x.lineWidth = 3; x.beginPath(); x.arc(lx + 14, ly + 15, 13, 0, 2 * Math.PI); x.fill(); x.stroke(); lx += 40 + txt(x, 'Bacia de dreno', lx + 40, ly + 24, '500 24px ' + FB) + 34;
    x.fillStyle = '#fff'; x.strokeStyle = C.bvC; x.lineWidth = 4; x.beginPath(); x.arc(lx + 12, ly + 15, 11, 0, 2 * Math.PI); x.fill(); x.stroke(); lx += 36 + txt(x, 'BV', lx + 36, ly + 24, '500 24px ' + FB) + 30;
    x.strokeStyle = C.pl; x.strokeRect(lx + 2, ly + 5, 20, 20); txt(x, 'PL', lx + 34, ly + 24, '500 24px ' + FB);
    return cv;
  }

  function baixar() {
    var D = dados(); if (!D.ch.length) return;
    var cv = desenhar(D), d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
    var nome = (D.tq || 'tanque') + '_fundo_planificacao_' + p(d.getDate()) + '-' + p(d.getMonth() + 1) + '-' + d.getFullYear() + '.png';
    cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }, 'image/png');
  }
  window.PLANIF_FUNDO = { dados: dados, desenhar: desenhar, baixar: baixar };
  var b = document.getElementById('fundo-png'); if (b) b.addEventListener('click', function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(baixar); });
})();
