"""Liga os ajustes de layout de 14/12/2026 (layout.css e layout.js) em todos os modelos de tanques/.
Uso: python ferramentas/layout_paginas.py   (pode rodar várias vezes; não duplica)
O ?v= muda quando layout.css/layout.js mudam, para o navegador não usar cópia antiga."""
import hashlib, pathlib, re
base = pathlib.Path(__file__).resolve().parent.parent
v = hashlib.sha1((base / "layout.css").read_bytes() + (base / "layout.js").read_bytes()).hexdigest()[:8]
TAG = f'<link id="layout-css" rel="stylesheet" href="../layout.css?v={v}">\n<script id="layout-js" src="../layout.js?v={v}" defer></script>'
for f in sorted((base / "tanques").glob("*.html")):
    t = f.read_text(encoding="utf-8")
    t = re.sub(r'<link id="layout-css"[^>]*>\n<script id="layout-js"[^>]*></script>\n?', '', t)
    i = t.lower().find('</head>')
    if i < 0:  # páginas sem </head>: logo depois do último <style> do topo
        i = t.find('<div class="wrap">')
    t = t[:i] + TAG + '\n' + t[i:]
    f.write_text(t, encoding="utf-8"); print("ok:", f.name)
