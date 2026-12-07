"""Coloca o acesso.js (modo Paulo) nas páginas do site.
- Modelos em tanques/: os botões de levantamento somem para visitantes e aparecem só no aparelho liberado.
- Páginas levantamento*.html: ficam bloqueadas (pedem o código de acesso) e com noindex.
Uso: python ferramentas/acesso.py   (pode rodar várias vezes; não duplica). Rode também depois de criar um tanque novo."""
import pathlib, re
raiz = pathlib.Path(__file__).resolve().parent.parent
def por(t, tag):
    if tag in t: return t
    m = re.search(r'<script id="tema-cedo">.*?</script>\n?', t, re.S) or re.search(r'<script>try\{var t=localStorage.*?</script>\n?', t, re.S)
    if m: return t[:m.end()] + tag + '\n' + t[m.end():]
    m = re.search(r'<meta charset="utf-8">\n?', t)
    return t[:m.end()] + tag + '\n' + t[m.end():]
# Visual dos botões do topo nos modelos (07/12/2026): todos no mesmo estilo, com fundo de cartão.
VISUAL = ('<style id="visual-painel">header #voltar-tanques,header #tema-toggle,header>div>[id$="-png"],header>div>a[id^="levantamento-"]'
          '{border:1px solid var(--line)!important;background:var(--panel)!important;border-radius:8px!important;padding:6px 12px!important;'
          'opacity:1!important;font:600 13px var(--body,system-ui),sans-serif!important;transition:border-color .15s}'
          'header #voltar-tanques:hover,header #tema-toggle:hover,header>div>[id$="-png"]:hover,header>div>a[id^="levantamento-"]:hover{border-color:var(--muted)!important}'
          'header>div>a[id^="levantamento-"]{border-style:dashed!important}'
          '.tgrp{border-radius:8px!important;background:var(--panel)!important}</style>')
for f in sorted((raiz / "tanques").glob("*.html")):
    t = f.read_text(encoding="utf-8"); n = por(t, '<script src="../acesso.js"></script>')
    if 'id="visual-painel"' not in n: n = n.replace('</style>', '</style>\n' + VISUAL, 1)
    if n != t: f.write_text(n, encoding="utf-8"); print("ok:", f.name)
for f in sorted(raiz.glob("levantamento*.html")):
    t = f.read_text(encoding="utf-8")
    n = por(t, '<script src="acesso.js"></script>')  # entra logo depois do tema...
    n = por(n, '<meta name="pagina-restrita" content="1"><meta name="robots" content="noindex">')  # ...e a marca fica antes dele
    if n != t: f.write_text(n, encoding="utf-8"); print("ok:", f.name)
