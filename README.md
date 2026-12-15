# Tanques em 3D

Página inicial com os modelos 3D offline dos tanques, publicada pelo GitHub Pages.

## Adicionar um tanque
1. Coloque o modelo em `tanques/` (ex.: `tanques/TQ-70000.html`).
2. (Opcional) Coloque uma imagem de prévia em `imagens/` (ex.: `imagens/TQ-70000.png`).
3. Acrescente um bloco em `tanques.json`:

```json
{
  "id": "TQ-70000",
  "descricao": "Pintura do costado · Ø 50 m",
  "desenho": "DE-....",
  "modelo": "tanques/TQ-70000.html",
  "imagem": "imagens/TQ-70000.png"
}
```

Lembre da vírgula entre um bloco e outro. A ordem no arquivo é a ordem na página.

## Retirar um tanque
Apague o bloco dele em `tanques.json` (e, se quiser, os arquivos em `tanques/` e `imagens/`).

## Botão "← Tanques"
Cada modelo tem um botão para voltar à página inicial. Ao adicionar um modelo novo, rode
`python ferramentas/botao_voltar.py` para colocar o botão nele (não duplica nos que já têm).

## Tema escuro / claro
A página inicial e cada modelo têm um botão "☾ Escuro / ☀ Claro". A escolha fica guardada no navegador
e vale para todas as páginas (sem escolha, segue o tema do aparelho). As cores das etapas não mudam.
Ao adicionar um modelo novo, rode `python ferramentas/tema.py` para colocar o botão nele (não duplica).

## Botão "⤓ Planificação (PNG)"
Cada modelo tem um botão que gera no navegador a imagem da planificação no layout da planilha
(faixa única de 360°, um anel por linha, cada chapa na posição real, sem número de chapa) e baixa o PNG
(`TQ-xxxxx_planificacao_DD-MM-AAAA.png`). Usa os dados que já estão na página; o desenho fica em `planificacao.js`.
Ao adicionar um modelo novo, acrescente a faixa da escada em `ferramentas/botao_planificacao.py` e rode
`python ferramentas/botao_planificacao.py` (não duplica).
Sempre que `planificacao.js` mudar, rode `python ferramentas/versao_js.py`: ele põe `?v=<hash>` no `<script>` das páginas
para o navegador não usar uma cópia antiga do desenho. Ao regravar uma página de tanque, mantenha o botão, o tema e os
`<script>` do final (`planif-cfg` e `planificacao.js`).

## Botão "⤓ Teto (PNG)"
Nas páginas com teto flutuante (`const ROOF_P=`), o botão baixa a vista de cima do lençol com a limpeza
(`TQ-xxxxx_teto_planificacao_DD-MM-AAAA.png`, modelo A escolhido pelo Paulo em 24/11/2026).
Padrão aprovado (24/11/2026): vista de cima, legenda com só 2 itens, **Limpo** e **Não limpo** (sem "limpeza parcial");
chapa limpa em parte mostra a parte limpa em azul e o resto em bege; cartões Limpo / Não limpo (m² e % do lençol) + Lençol limpo (%);
só o lençol, sem o flutuador/pontão e sem o costado (25/11/2026); BVs do teto (laranja) e ângulos a cada 30° em volta do lençol. O desenho fica em
`planificacao_teto.js`. Para pôr o botão num tanque novo com teto: `python ferramentas/botao_teto.py` e depois `python ferramentas/versao_js.py`.

## Levantamento manual (`levantamento.html`)
Nos modelos de pintura do costado, o botão "✎ Levantamento do costado" abre `levantamento.html#TQ-xxxxx`. Nela o avanço é marcado
direto na planificação 360°: clique pinta a chapa inteira, arrastar pinta só a área do retângulo, e o modo "Parcial (%)" (antes "Em andamento"; desde 02/12/2026 não há mais estado em andamento: a chapa fica na cor cheia da etapa mais avançada iniciada)
marca a chapa com o % digitado. O avanço por etapa e o global (média das 3 etapas) recalculam na hora, e a lista mostra as
chapas alteradas. A base é o último levantamento do próprio modelo (a página lê `DATA`, `FAIXAS`, `NUM`, a escada e a data
direto de `tanques/TQ-xxxxx.html`, então não precisa regravar nada quando o modelo muda). O resultado sai por
"Copiar resultado para o chat" (JSON só com as chapas alteradas) ou pelos botões ⤓ JSON / ⤓ CSV; a página sempre abre no último levantamento real (nada fica salvo no navegador).
Tanque novo de pintura: rode `python ferramentas/botao_levantamento.py` (não duplica).

## Levantamento do teto (`levantamento_teto.html`)
Nos modelos com teto flutuante (`const ROOF_P=`), o botão "✎ Levantamento do teto" abre `levantamento_teto.html#TQ-xxxxx`:
vista de cima do lençol (norte para cima), marcando **Limpo / Não limpo** com clique (chapa inteira), arrastar (só a área) ou
"Limpeza parcial" (% da chapa, a partir do lado leste, como no PNG do teto). Mostra m² limpo, % do lençol limpo e as chapas
alteradas; sai por "Copiar resultado para o chat", ⤓ JSON e ⤓ CSV (`limpo` = fração da chapa, mesma chave `fiada-chapa` de `ROOF_L`).
A base vem de `ROOF_P`/`ROOF_L` do próprio modelo. O botão é colocado por `ferramentas/botao_levantamento.py`.

**Parte Flutuador** (modelos com `const FLUT_S=`; abre direto com `#TQ-xxxxx&flutuador`): 72 porões (P1 sob a escada, anti-horário),
setor interno e externo. Clique marca o setor inteiro; "Limpeza parcial" marca o % a partir do início do porão (ang_ini), como no
PNG do flutuador. O JSON sai com valores absolutos de todos os setores:
`{"data":..,"fonte":"levantamento manual site","limpeza":{"P1-interno":1,...},"alterados":[..]}` (mesma chave de `FLUT_L`).

**Flutuador em pintura (3 etapas, desde 06/12/2026):** quando `FLUT_L` tem listas (`{"P1-interno":[H,F,A]}`), o 3D, o PNG do flutuador e o
levantamento usam Hidrojato `#7F878E`, Fundo `#7A3E22`, Acabamento branco e Não iniciado bege (`#B3AC9C` no 3D, `#E2DCCB` no 2D). O avanço físico do
flutuador é a média das 3 etapas e fica separado do costado. A página 3D é convertida com `tq61006/teto/aplicar_flutuador_pintura.py`.
No levantamento, escolha a Etapa e marque o setor (marcar uma etapa completa as anteriores; desmarcar zera as seguintes). O JSON sai com
valores absolutos: `{"parte":"flutuador","data":..,"fonte":"levantamento manual site","etapas":{"P1-interno":[1,1,0.5],...},"alterados":[..]}`.

## Painel (página inicial) e modo Paulo (desde 07/12/2026)
A página inicial mostra, para cada tanque, a situação (Em andamento / Concluído / A iniciar), o avanço global, as barras por etapa
e os extras (lençol, flutuador, fundo interno). Os números vêm de `resumo.json`, e as miniaturas de `imagens/`. Depois de atualizar
qualquer modelo, rode `node ferramentas/resumo_painel.js` (precisa do playwright; `--sem-imagens` só refaz o resumo).

**Modo Paulo:** `acesso.js` esconde os botões de levantamento e os de imagem (⤓ PNG) para visitantes e bloqueia as páginas `levantamento*.html` com um código
de acesso (só o hash SHA-256 do código fica no site). Para liberar um aparelho, abra qualquer página com `?acesso=CÓDIGO` no fim do
endereço ou digite o código na tela de bloqueio; para sair, use "Sair do modo Paulo" no rodapé do painel. É uma proteção simples: o site
continua público e estático, mas as telas de levantamento não gravam nada nele. Página nova ou tanque novo: rode `python ferramentas/acesso.py`.

## Ajustes de layout (14/12/2026)
- Painel: cartões com "Costado" e "Outras frentes" em barras, "costado ✓" quando o costado terminou e há outras frentes,
  idade do levantamento ("há N dias", laranja depois de 7 dias), "Aguardando o primeiro levantamento" no lugar de barras zeradas,
  e filtros numa linha no celular.
- Miniaturas: `imagens/TQ-xxxxx.png` (claro) e `imagens/escuro/TQ-xxxxx.png` (escuro), mesmo ângulo. Para refazer: `node ferramentas/miniaturas.js`.
- Páginas dos tanques: `layout.css` e `layout.js` (3D na altura da tela com a coluna da direita rolando, legenda do teto abaixo do 3D no celular,
  notas técnicas recolhíveis, menu "Ferramentas ▾" no modo Paulo, idade do levantamento no cabeçalho).
  Tanque novo ou página regravada: rode `python ferramentas/layout_paginas.py` (não duplica; atualiza o `?v=`).

## Ajustes de layout (15/12/2026)
- Painel: quando o costado já terminou e ainda há outras frentes (ex.: TQ-61007), o número grande do cartão passa a ser a média das
  frentes em aberto, as frentes vêm primeiro e o costado fica numa linha só ("3 etapas ✓ concluído"). A idade do levantamento só fica
  laranja em tanque não concluído. No celular, cabeçalho mais compacto e filtros numa linha sem cortar.
- Páginas dos tanques (`layout.js`): no celular em pé o 3D abre o campo de visão para o tanque caber na largura; a vista de cima
  (fundo interno e teto) afasta a câmera para o círculo caber inteiro; páginas com abas abrem na parte de `<meta name="parte-inicial">`
  ou do endereço (`#fundo`, `#teto`). TQ-61007 abre no fundo interno.
