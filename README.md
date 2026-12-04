# Relational Atlas · v0.4.0

Atlas interativo para explorar e comparar arranjos relacionais em português brasileiro, inglês e espanhol. As regiões do cubo representam combinações ilustrativas de exclusividade, compartilhamento e compromisso. Os eixos são hipóteses de trabalho.

**Endereço do GitHub Pages:** [saulodias.github.io/relational-atlas](https://saulodias.github.io/relational-atlas/).

## Uso

- Abra **Fazer o questionário** e escolha **Explorar os cenários** para ver um perfil de preferências em seis situações hipotéticas.
- Escolha **Mapear um vínculo** para descrever um vínculo existente em 11 perguntas e ver estimativas por eixo quando houver respostas suficientes.

- Arraste o cubo ou use as setas para girar. Use os botões de zoom ou a pinça com dois dedos.
- Escolha um arranjo no catálogo ou toque em seu volume para ver as faixas. Os filtros agrupam os arranjos pelo foco do rótulo.
- Use **Comparar** e escolha uma segunda região. O painel mostra as duas faixas e a interseção nos três eixos.
- Use **Ver regiões do filtro** para voltar à vista geral. **Redefinir vista** restaura a orientação e o zoom.
- Pelo teclado, use Tab para chegar aos controles, Enter ou Espaço para ativá-los e as setas para girar o cubo em foco. Home restaura a vista.
- Selecione o idioma no cabeçalho. A troca preserva a exploração em andamento e o idioma escolhido fica na URL para compartilhamento. [Português](https://saulodias.github.io/relational-atlas/?lang=pt-BR) · [English](https://saulodias.github.io/relational-atlas/?lang=en) · [Español](https://saulodias.github.io/relational-atlas/?lang=es)

## Execução local

Sirva a raiz usando qualquer servidor HTTP estático. Com Python 3 instalado:

```sh
python -m http.server 8000
```

Abra [http://localhost:8000](http://localhost:8000/). Os módulos JavaScript são carregados pelo navegador via HTTP. A aplicação usa HTML, CSS e JavaScript nativo e funciona sem instalação de dependências de frontend ou build.

Com Node.js 22 ou superior, execute os testes:

```sh
node --test
```

## Estrutura

- `src/catalog.mjs` define identificadores, eixos, filtros, faixas e propriedades.
- `src/locales/` contém os textos da interface e das fichas por idioma. `src/i18n.mjs` registra os idiomas e formata os textos.
- `src/model.mjs` contém funções puras para filtrar, selecionar e calcular interseções.
- `src/preference-model.mjs` define a escala, os cenários e o perfil de preferências.
- `src/quiz-model.mjs` define as perguntas, o cálculo exploratório e a busca de regiões por coordenada. Os textos do questionário ficam em `src/quiz-locales/`.
- `src/geometry.mjs` e `src/cube.mjs` implementam a projeção e as interações com o Canvas. O renderizador recebe as regiões visíveis e informa a seleção por identificador.
- `src/app.mjs` integra o catálogo, o cubo e o painel sem incorporar regras de classificação ao renderizador.
- `tests/` cobre o catálogo, a comparação, a geometria e a cobertura dos idiomas. O GitHub Actions executa a mesma suíte.

Para incluir um idioma, adicione seu módulo em `src/locales/`, registre-o em `src/i18n.mjs`, registre a pasta dos documentos em `src/documents.mjs` e execute os testes de cobertura. Revise as acepções dos rótulos com falantes do idioma.

A aplicação apresenta a metodologia e as referências em `leitura.html` a partir dos arquivos Markdown do repositório. Os originais em português ficam na raiz, e as traduções ficam em `docs/en/` e `docs/es/`. Mantenha os dados bibliográficos e as URLs idênticos nas três edições. O leitor usa [Marked](https://marked.js.org/) localmente para analisar os arquivos e monta os elementos de texto no navegador. [Licença incluída](assets/vendor/MARKED-LICENSE.txt)

## Linguagem visual

A interface adota o estilo de um atlas editorial para um público geral. A tipografia diferencia títulos e controles, a superfície clara enquadra o cubo escuro e a cor ajuda a identificar eixos e regiões. Rótulos e estados de seleção acompanham as cores.

Ícones Lucide de contorno fino sinalizam navegação, filtros e tipos de painel. Rótulos breves acompanham os ícones de contexto, e as ações da barra do cubo têm nomes acessíveis. O subconjunto fica em `assets/icons.svg`. Consulte a [biblioteca Lucide](https://lucide.dev/icons/) e os [avisos de licença incluídos](assets/LUCIDE-LICENSE.txt).

Mantenha dimensões e traço nos elementos SVG para que os controles funcionem com uma versão anterior da folha de estilos em cache. Ao publicar, atualize o parâmetro `v` nas URLs dos recursos alterados que precisam ser carregados juntos.

## Publicação

No repositório `saulodias/relational-atlas`, configure **Settings → Pages → Build and deployment → Deploy from a branch**, selecione `main` e `/ (root)`, e salve. O arquivo `.nojekyll` permite publicar os arquivos estáticos diretamente. Os caminhos relativos funcionam sob `/relational-atlas/`. [Documentação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Metodologia e próximos passos

[Metodologia](METHODOLOGY.md) · [Referências](REFERENCES.md) · [Histórico de mudanças](CHANGELOG.md) · [Orientações de contribuição](AGENTS.md)

O mapa e o questionário funcionam localmente no navegador. As respostas ficam apenas na memória da página e são descartadas ao sair ou recarregar. A hospedagem recebe as requisições necessárias para servir os arquivos. O roteiro inclui visualizações alternativas, eventual coleta voluntária com consentimento separado, validação dimensional e revisão contínua da taxonomia.
