"""Tira o estado "Em andamento" da pintura do costado (pedido do Paulo, 02/12/2026).
Chapa com alguma etapa iniciada passa a ter a cor cheia da etapa mais avançada presente nela
(ex.: hidrojato em parte = Hidrojato; hidrojato feito e fundo em parte = Fundo). Sem riscos cruzados.
O avanço (%) continua por área (m²) lançada; só muda a cor.
Uso: python ferramentas/sem_andamento.py [tanques/*.html]  (sem argumentos: todos os modelos de pintura; não duplica)
Depois: python ferramentas/versao_js.py (por causa do planificacao.js)."""
import pathlib, re, sys
BASE = pathlib.Path(__file__).resolve().parent.parent
NOVO_COLOR = ("function colorOf(d){ // sem 'em andamento' (02/12/2026): cor cheia da etapa mais avançada iniciada\n"
  "  if(view==='geral'){let top=-1;for(let i=0;i<STAGES.length;i++)if((d.pr||d.p)[i]>0)top=i;return top>=0?PC(top,d):null;}\n"
  "  const i=+view;return (d.pr||d.p)[i]>0?PC(i,d):null;\n}\n")
def html(t):
    if "sem 'em andamento'" in t or 'function partOf(d)' not in t: return None
    t, n = re.subn(r"function colorOf\(d\)\{\n.*?\n\}\n", lambda m: NOVO_COLOR, t, count=1, flags=re.S)
    if not n: raise SystemExit('colorOf não encontrado')
    t = re.sub(r"function partOf\(d\)\{.*?\}\n", "function partOf(d){return null;}\n", t, count=1)
    return t
def js(t):
    if 'etapa mais avançada iniciada' in t: return None
    a = t.index('  // cor da chapa: última etapa concluída'); b = t.index('  function riscos(')
    novo = ("  // cor da chapa (02/12/2026): cor cheia da etapa mais avançada iniciada; sem 'em andamento'\n"
      "  function corChapa(d, iso) {\n"
      "    if (iso) { if (d.p >= 1) return { c: C.rem }; if (d.p > 0) return { c: C.ni, s: C.rem }; return null; }\n"
      "    var p = d.pr ? etapas({ p: d.pr }) : etapas(d), E = [C.hidro, C.fundo, d.a === 1 ? C.acab1 : C.acab], top = -1;\n"
      "    for (var i = 0; i < 3; i++) { if (p[i] > 0) top = i; }\n"
      "    return top < 0 ? null : { c: E[top] };\n  }\n")
    t = t[:a] + novo + t[b:]
    R = [("      item(andam, 'Em andamento', null);\n", ""),
         ("      txt('Acabamento: preto no anel 1, branco nos demais · em andamento = riscos na cor da etapa', 40, yy + 58, '400 24px ' + FONT_B, C.muted);",
          "      txt('Acabamento: preto no anel 1, branco nos demais', 40, yy + 58, '400 24px ' + FONT_B, C.muted);"),
         ("      sw(andam, lx, by + 6, 70, 50); txt('Em andamento: riscos na cor da etapa', lx + 86, by + 31, '600 32px ' + FONT_B);\n", ""),
         ("[[hatch, 'Não iniciada'], [riscos(x, '#FFFFFF', C.muted), 'Em andamento']]", "[[hatch, 'Não iniciada']]")]
    for o, n in R:
        if o not in t: raise SystemExit('não achei: ' + o[:60])
        t = t.replace(o, n)
    return t
f = BASE / 'planificacao.js'; n = js(f.read_text(encoding='utf-8'))
print('planificacao.js:', 'ok' if n else 'sem mudança'); n and f.write_text(n, encoding='utf-8')
arqs = [pathlib.Path(a) for a in sys.argv[1:]] or sorted((BASE / 'tanques').glob('*.html'))
for f in arqs:
    n = html(f.read_text(encoding='utf-8'))
    print(f.name + ':', 'ok' if n else 'sem mudança'); n and f.write_text(n, encoding='utf-8')
