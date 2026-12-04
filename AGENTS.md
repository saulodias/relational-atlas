# Orientações para trabalhar no Relational Atlas

## Implementação

- Preserve a execução estática em HTML, CSS e JavaScript nativo e os caminhos relativos para GitHub Pages.
- Use português brasileiro como idioma de referência e mantenha os textos da interface e do catálogo completos em `src/locales/`. Preserve os identificadores e faixas ao alterar traduções. Garanta que os recursos de exploração funcionem por toque e por teclado.
- Mantenha dados em `src/catalog.mjs`, operações de domínio puras em `src/model.mjs` e projeção e interação visual em módulos independentes. Uma visualização alternativa deve poder consumir os mesmos dados.
- Execute `node --test` e verifique seleção, filtros, comparação, rotação e zoom em telas estreitas e largas antes de publicar alterações nesses fluxos.

## Metodologia

- Descreva acordos e práticas observáveis. Diferencie práticas, permissões e preferências, e mantenha desconhecido, ausência de acordo e não aplicável como estados distintos.
- Trate eixos, limites e agrupamentos como hipóteses. Documente alterações de faixas, razões para manter ou incluir rótulos, colisões e limites em `METHODOLOGY.md` e `CHANGELOG.md`.
- Preserve regiões sobrepostas e critérios aplicados de forma neutra, sem presumir valor moral, qualidade do vínculo ou identidade pessoal a partir do posicionamento.
- Use fontes verificáveis em `REFERENCES.md` e explicite o alcance das afirmações que elas sustentam. Consulte usos locais antes de presumir equivalência entre termos.
- Projete o futuro questionário para execução local por padrão. Qualquer coleta posterior deve ser voluntária e separada da exploração local.
