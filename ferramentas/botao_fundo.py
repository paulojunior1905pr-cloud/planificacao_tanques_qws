"""Nos modelos que têm o fundo interno no 3D (const FUNDO=), põe o link "✎ Levantamento do fundo" (abre levantamento_fundo.html
já no tanque) e o botão "⤓ Fundo (PNG)" (desenho em planificacao_fundo.js), mais a faixa da escada em window.FUNDO_CFG.
Uso: python3 ferramentas/botao_fundo.py   (pode rodar várias vezes; não duplica). Ordem sugerida das ferramentas:
botao_planificacao.py → botao_fundo.py → botao_levantamento.py → botao_teto.py → versao_js.py
Tanque novo com fundo: acrescente a faixa da escada (graus, 0° = Norte) em ESCADA."""
import pathlib, re, json
ESCADA = {"TQ-61007": [239, 260]}
EST = 'display:inline-block;margin:0 0 6px 6px;padding:4px 10px;border:1px solid currentColor;border-radius:6px;font:600 13px system-ui,sans-serif;color:inherit;'
raiz = pathlib.Path(__file__).resolve().parent.parent / "tanques"
for f in sorted(raiz.glob("*.html")):
    t = f.read_text(encoding="utf-8")
    if "const FUNDO=" not in t: continue
    link = (f'<a id="levantamento-fundo" href="../levantamento_fundo.html#{f.stem}" title="Marcar WAB2 e Acabamento 2930 clicando ou arrastando nas chapas do fundo" '
            f'style="{EST}text-decoration:none;opacity:.8">&#9998; Levantamento do fundo</a>')
    botao = (f'<button id="fundo-png" type="button" title="Baixar a imagem do fundo interno (vista de cima, WAB2 e Acabamento 2930)" '
             f'style="{EST}background:transparent;cursor:pointer;opacity:.8">&#10515; Fundo (PNG)</button>')
    t = re.sub(r'\s*<a id="levantamento-fundo".*?</a>', '', t, flags=re.S)
    t = re.sub(r'\s*<button id="fundo-png".*?</button>', '', t, flags=re.S)
    t = re.sub(r'\n?<script id="fundo-cfg">[^<]*</script>', '', t)
    t = re.sub(r'\n?<script src="\.\./planificacao_fundo\.js(\?v=[0-9a-f]+)?"></script>', '', t)
    t, n = re.subn(r'(<button id="tema-toggle".*?</button>)', lambda m: m.group(1) + '\n    ' + link, t, count=1, flags=re.S)
    if not n: print("sem lugar para o botão:", f.name); continue
    if 'id="teto-png"' in t:
        t = re.sub(r'(    )(<button id="teto-png")', lambda m: m.group(1) + botao + '\n' + m.group(1) + m.group(2), t, count=1)
    else:
        ult = list(re.finditer(r'<a id="levantamento-[a-z]+".*?</a>', t, flags=re.S))[-1]
        t = t[:ult.end()] + '\n    ' + botao + t[ult.end():]
    cfg = json.dumps({"escada": ESCADA.get(f.stem)})
    t = t.rstrip() + f'\n<script id="fundo-cfg">window.FUNDO_CFG={cfg};</script>\n<script src="../planificacao_fundo.js"></script>\n'
    f.write_text(t, encoding="utf-8"); print("ok:", f.name)
