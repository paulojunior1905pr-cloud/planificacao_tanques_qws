/* Acesso do Paulo (modo Paulo).
   Visitantes não veem os botões de levantamento nem os de imagem da planificação (⤓ PNG), e as páginas de levantamento pedem o código de acesso
   (menos as marcadas com pagina-visualizacao, que abrem para todos só para ver; o que tem classe so-editar some para visitantes).
   Para liberar um aparelho: abra o site uma vez com ?acesso=CÓDIGO no fim do endereço (ou digite o código
   na tela de bloqueio). O aparelho fica liberado até clicar em "Sair do modo Paulo" no rodapé do painel.
   Só o resumo (hash SHA-256) do código fica aqui; o código em si não está no site.
   Observação: o site é público e estático; isto esconde as telas de levantamento de quem recebe o link,
   mas não é uma senha de banco. As telas de levantamento não gravam nada no site. */
(function () {
  var H = 'b583b68e4e6b767aaa4d53d47c18b9c3a57bc2897bec2aaa88fb9f3eaa62ba40', K = 'modo-paulo', r = document.documentElement;
  var restrito = !!document.querySelector('meta[name="pagina-restrita"]');
  var soVer = !!document.querySelector('meta[name="pagina-visualizacao"]');  // visitante vê, só o Paulo edita
  var st = document.createElement('style');
  st.textContent =
    'html:not(.modo-paulo) .so-paulo,html:not(.modo-paulo) [id^="levantamento-"],html:not(.modo-paulo) .tgrp:has([id^="levantamento-"]),html:not(.modo-paulo) [id$="-png"],html:not(.modo-paulo) .tgrp:has([id$="-png"]){display:none!important}' +
    'html.restrito:not(.modo-paulo) body>*:not(#trava){display:none!important}' +
    'html.visualizacao:not(.modo-paulo) .so-editar{display:none!important}html.visualizacao.modo-paulo .so-visitante{display:none!important}' +
    '#trava{position:fixed;inset:0;display:grid;place-items:center;background:#12171D;color:#E7EBEE;font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;z-index:99999;padding:20px}' +
    '#trava form{max-width:380px;width:100%;background:#1A2129;border:1px solid #2C3640;border-radius:12px;padding:26px 24px}' +
    '#trava h1{margin:0 0 6px;font-size:22px}#trava p{margin:0 0 16px;color:#9AA5B0}' +
    '#trava input{width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #3A434C;border-radius:8px;background:#12171D;color:inherit;font:inherit;margin-bottom:10px}' +
    '#trava button{width:100%;padding:10px;border:0;border-radius:8px;background:#E7EBEE;color:#12171D;font:600 15px system-ui,sans-serif;cursor:pointer}' +
    '#trava .erro{color:#FF8A80;min-height:1.5em;margin:0 0 6px;font-size:14px}#trava a{color:#9AA5B0;display:inline-block;margin-top:14px;font-size:14px}';
  (document.head || r).appendChild(st);
  if (restrito) r.classList.add('restrito');
  if (soVer) r.classList.add('visualizacao');
  function ligado() { try { return localStorage.getItem(K) === H; } catch (e) { return false; } }
  if (ligado()) r.classList.add('modo-paulo');
  function hash(txt) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt.trim())).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function liberar() { try { localStorage.setItem(K, H); } catch (e) {} r.classList.add('modo-paulo'); }
  // imagens da planificação (botões ⤓ PNG) também só no modo Paulo
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[id$="-png"]');
    if (b && !r.classList.contains('modo-paulo')) { ev.preventDefault(); ev.stopImmediatePropagation(); }
  }, true);
  window.sairModoPaulo = function () { try { localStorage.removeItem(K); } catch (e) {} location.reload(); };
  var u = new URL(location.href), c = u.searchParams.get('acesso');
  if (c !== null) {
    u.searchParams.delete('acesso'); history.replaceState(null, '', u.toString());
    if (window.crypto && crypto.subtle) hash(c).then(function (h) { if (h === H) { var era = r.classList.contains('modo-paulo'); liberar(); if ((restrito || soVer) && !era) location.reload(); } });
  }
  if (restrito && !ligado()) {
    var montar = function () {
      if (ligado() || document.getElementById('trava')) return;
      var d = document.createElement('div'); d.id = 'trava';
      d.innerHTML = '<form><h1>Área restrita</h1><p>Esta tela é de uso interno da planificação. Digite o código de acesso para continuar.</p>' +
        '<input type="password" autocomplete="current-password" placeholder="Código de acesso" aria-label="Código de acesso" required>' +
        '<div class="erro" aria-live="polite"></div><button type="submit">Entrar</button><a href="./">&larr; Ir para o painel</a></form>';
      document.body.appendChild(d);
      var f = d.querySelector('form'), i = d.querySelector('input'), e = d.querySelector('.erro');
      f.addEventListener('submit', function (ev) {
        ev.preventDefault();
        hash(i.value).then(function (h) { if (h === H) { liberar(); location.reload(); } else { e.textContent = 'Código incorreto.'; i.select(); } });
      });
      i.focus();
    };
    if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
  }
})();
