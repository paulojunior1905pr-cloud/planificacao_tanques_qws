/* Ajustes de layout das páginas dos tanques (14/12/2026): menu Ferramentas, notas recolhíveis,
   legenda do teto abaixo do 3D no celular e idade do levantamento. Incluído via ferramentas/layout_paginas.py. */
(function () {
  function pronto(f) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', f) : f(); }
  pronto(function () {
    // 11. Botões de levantamento e de imagem num menu "Ferramentas" (o menu só aparece no modo Paulo)
    var cab = document.querySelector('header > div');
    if (cab && !cab.querySelector('.ferr')) {
      var grupos = [];
      var lev = [].slice.call(cab.querySelectorAll(':scope > a[id^="levantamento-"]'));
      var png = [].slice.call(cab.querySelectorAll(':scope > [id$="-png"]'));
      if (lev.length) grupos.push(['Levantamentos', lev]);
      if (png.length) grupos.push(['Baixar imagem', png]);
      // páginas com barra agrupada (.tbar/.tgrp): cada grupo vira uma seção do menu
      var tbar = cab.querySelector(':scope > .tbar');
      if (tbar) [].slice.call(tbar.querySelectorAll('.tgrp')).forEach(function (g) {
        var lb = g.querySelector('.tlb'), nome = lb ? lb.textContent.replace(/^[^A-Za-zÀ-ú]+/, '').trim() : '';
        if (/png|imagen/i.test(nome)) nome = 'Baixar imagem';
        var itens = [].slice.call(g.querySelectorAll('a,button'));
        if (itens.length) grupos.push([nome, itens]);
      });
      if (grupos.length) {
        var d = document.createElement('details'); d.className = 'ferr so-paulo';
        d.innerHTML = '<summary>Ferramentas ▾</summary><div class="menu"></div>';
        var m = d.querySelector('.menu');
        var ref = tbar || lev[0] || png[0];
        cab.insertBefore(d, ref);
        grupos.forEach(function (gr) {
          var g = document.createElement('div'); g.className = 'grupo'; g.textContent = gr[0]; m.appendChild(g);
          gr[1].forEach(function (x) { x.classList.remove('tb'); m.appendChild(x); });
        });
        if (tbar) tbar.remove();
        m.addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(function () { d.open = false; }, 50); });
        document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') d.open = false; });
      }
    }
    // 8. Nota técnica longa vira "Notas técnicas" recolhível
    var foot = document.querySelector('aside .foot');
    if (foot && !foot.closest('details')) {
      var n = document.createElement('details'); n.className = 'notas';
      n.innerHTML = '<summary>Notas técnicas (desenhos, áreas e convenções)</summary>';
      foot.parentNode.insertBefore(n, foot); n.appendChild(foot);
    }
    // 2. Celular: legenda do teto sai de cima do 3D
    var rb = document.getElementById('roofbar'), st = document.getElementById('stage');
    if (rb && st) {
      var mq = matchMedia('(max-width:900px)');
      var mover = function () {
        if (mq.matches && rb.parentNode === st) { st.parentNode.insertBefore(rb, st.nextSibling); rb.classList.add('abaixo'); }
        else if (!mq.matches && rb.parentNode !== st) { st.appendChild(rb); rb.classList.remove('abaixo'); }
      };
      mover(); mq.addEventListener && mq.addEventListener('change', mover);
    }
    // 4. Idade do levantamento no cabeçalho ("há N dias"; laranja depois de 7 dias)
    var dt = document.querySelector('header .date');
    var mm = dt && dt.textContent.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (mm && !dt.querySelector('.idade')) {
      var h = new Date(); h.setHours(0, 0, 0, 0);
      var dias = Math.round((h - new Date(+mm[3], mm[2] - 1, +mm[1])) / 864e5);
      if (dias >= 0) {
        var s = document.createElement('span'); s.className = 'idade' + (dias > 7 ? ' velho' : '');
        s.textContent = '· ' + (dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : 'há ' + dias + ' dias'); dt.appendChild(s);
      }
    }
    // 12. Celular em pé: abre o campo de visão do 3D para o tanque caber na largura (no computador nada muda)
    var stg = document.getElementById('stage');
    if (stg && typeof camera !== 'undefined' && camera && camera.isPerspectiveCamera) {
      var fov0 = camera.fov, A0 = 1.0;
      var ajustaFov = function () {
        var w = stg.clientWidth, h = stg.clientHeight; if (!w || !h) return;
        var a = w / h, f = fov0;
        if (a < A0) f = Math.min(70, 2 * Math.atan(Math.tan(fov0 * Math.PI / 360) * A0 / a) * 180 / Math.PI);
        if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
      };
      ajustaFov();
      addEventListener('resize', function () { setTimeout(ajustaFov, 0); });
      if (window.ResizeObserver) new ResizeObserver(function () { setTimeout(ajustaFov, 0); }).observe(stg);
    }
    // 14. Vista de cima (fundo interno / teto): afasta a câmera o bastante para o círculo inteiro caber na altura do 3D
    if (typeof setPart === 'function' && typeof R === 'number' && typeof camera !== 'undefined') {
      var _sp = setPart;
      setPart = function (p) {
        _sp(p);
        if (p === 'fundo' || p === 'teto') {
          var meia = Math.min(camera.fov, 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) * 180 / Math.PI) * Math.PI / 360;
          var alt = (R + 8) / Math.tan(meia) + controls.target.y;
          if (camera.position.y < alt) { camera.position.set(0, alt, 8 * alt / 175); controls.update(); }
        }
      };
    }
    // 13. Página com abas de parte (costado / fundo / teto): abre na parte pedida no endereço (#fundo, #teto)
    //     ou na indicada por <meta name="parte-inicial">, em vez de sempre no costado
    var partes = document.querySelectorAll('[data-part]');
    if (partes.length) {
      var meta = document.querySelector('meta[name="parte-inicial"]');
      var pedida = (location.hash.replace('#', '') || (meta && meta.content) || '').toLowerCase();
      var bt = pedida && document.querySelector('[data-part="' + pedida.replace(/[^a-z]/g, '') + '"]');
      if (bt && bt.getAttribute('aria-pressed') !== 'true') bt.click();
    }
  });
})();
