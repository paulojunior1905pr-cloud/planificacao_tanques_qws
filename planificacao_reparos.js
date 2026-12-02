/* Botões "Reparos · planejamento" e "Reparos · CQ" do grupo Imagens (PNG): carrega a tela do levantamento num quadro oculto e baixa a mesma imagem que ela gera. */
(function () {
  'use strict';
  var tq = (location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  function baixar(btn, pagina) {
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = 'Gerando…';
    var f = document.createElement('iframe'); f.style.cssText = 'position:absolute;left:-9999px;top:0;width:1100px;height:900px;border:0';
    f.src = '../' + pagina + '#' + tq; document.body.appendChild(f);
    var t0 = Date.now();
    function fim(ok) { btn.disabled = false; btn.textContent = ok ? btn.dataset.txt : 'Falhou'; if (!ok) setTimeout(function () { btn.textContent = btn.dataset.txt; }, 2500); setTimeout(function () { f.remove(); }, 1500); }
    (function espera() {
      var w = f.contentWindow;
      if (w && w.reparosPNG) {
        (w.document.fonts ? w.document.fonts.ready : Promise.resolve()).then(function () {
          try {
            var r = w.reparosPNG();
            r.c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = r.n; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); fim(true); }, 'image/png');
          } catch (e) { fim(false); }
        });
        return;
      }
      if (Date.now() - t0 > 20000) return fim(false);
      setTimeout(espera, 200);
    })();
  }
  [['reparos-png', 'levantamento_reparos.html'], ['reparos-cq-png', 'levantamento_reparos_cq.html']].forEach(function (p) {
    var b = document.getElementById(p[0]); if (b) { b.dataset.txt = b.textContent; b.addEventListener('click', function () { baixar(b, p[1]); }); }
  });
})();
