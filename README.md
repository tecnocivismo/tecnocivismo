<p align="center">
  <img src="static/capa-readme.svg" alt="Tecno Civismo — A cidade é de quem nela vive. Dados públicos, fatos com fonte e tecnologia simples." width="100%">
</p>

<p align="center">
  <a href="https://tecnocivismo.com.br/">
    <img src="https://img.shields.io/website?url=https%3A%2F%2Ftecnocivismo.com.br%2F&label=site&style=flat-square&logo=cloudflarepages" alt="Site publicado no Cloudflare Pages">
  </a>
  <a href="https://github.com/tecnocivismo/tecnocivismo/commits/main">
    <img src="https://img.shields.io/github/last-commit/tecnocivismo/tecnocivismo?style=flat-square&label=feito%20com%20cuidado" alt="Último commit">
  </a>
</p>

---

## O que é

O Tecno Civismo é um projeto cristão e cidadão de Pinheiro (MA): dados públicos, fatos com fonte e tecnologia simples para que qualquer pessoa acompanhe o que a cidade decide. O portal em **tecnocivismo.com.br** é a página principal e reúne os projetos. Não substituímos o poder público: documentamos, acompanhamos e cobramos com transparência.

## Projetos

| Projeto | O que é | Site |
| --- | --- | --- |
| **Entende Pinheiro** | Leis, Câmara, Diário Oficial, orçamento, tributos e problemas do povo, com a fonte em cada página. Site independente: não é órgão oficial. | [pinheiro.tecnocivismo.com.br](https://pinheiro.tecnocivismo.com.br/) |
| **Igrejas de Pinheiro** | História das igrejas evangélicas de Pinheiro: onde cada igreja fica, de onde veio, o que declara crer e como se organiza, com a fonte. Em documentação. | [igrejas.tecnocivismo.com.br](https://igrejas.tecnocivismo.com.br/) |
| **Retrato Cidadão** | Indicadores sociais e públicos de Pinheiro (IDHM, IDEB, saúde, saneamento, pobreza, ODS), com a fonte e o período à vista. | [retrato-cidadao.tecnocivismo.com.br](https://retrato-cidadao.tecnocivismo.com.br/) |

Código-fonte: [entende-pinheiro](https://github.com/tecnocivismo/entende-pinheiro), [igrejas-pinheiro](https://github.com/tecnocivismo/igrejas-pinheiro), [retrato-cidadao](https://github.com/tecnocivismo/retrato-cidadao).

O site de teologia [Westminsteriano](https://westminsteriano.pages.dev) é mantido na mesma conta do GitHub, mas fica fora do portal: é outro projeto, com domínio próprio.

## Princípios do tecnocivismo

1. **Deus primeiro.** A verdade, a justiça e a glória de Deus são o fim — não a tecnologia. (1 Coríntios 10:31; Miqueias 6:8)
2. **Mordomia.** O que é público é recebido, não possuído: quem administra o público presta contas dele. (1 Coríntios 4:2; Confissão de Westminster 23.1)
3. **A Palavra acima das confissões.** As confissões acima das nossas opiniões. (2 Timóteo 3:16-17; Confissão de Westminster 1.6)
4. **Verdade verificável.** Cada número com a fonte ao lado; fato vem com fonte e data, análise é identificada como análise. (Provérbios 11:1; Lei 12.527/2011, art. 8º)
5. **Linguagem de gente.** Explicar sem jargão; o formal fica para o documento. (Neemias 8:8)
6. **Clareza e ordem.** Um dado, um lugar; menos texto, mesma saída. (1 Coríntios 14:33)
7. **Serviço a todos.** Crentes e não crentes: a graça comum aos que não são da fé; a catolicidade aos que não são reformados. (Provérbios 11:11; Gálatas 6:10)

O projeto é confessional: a fé não é escondida nem imposta, e o trabalho serve a crentes e não crentes.

## Como o site é publicado e atualizado

- O portal é HTML/CSS estático na raiz deste repositório (`index.html`, `styles.css`, `static/`).
- O projeto Cloudflare Pages `tecnocivismo` está ligado a este repositório: cada push na branch `main` roda `sh build.sh` e publica `public/` sozinho em <https://tecnocivismo.com.br/>.
- Prévia local e testes:

```sh
sh build.sh
node --test tests/site.test.cjs
python3 -m http.server 8000 --directory public
```

- Detalhes de publicação e dados compartilhados: [docs/publicacao.md](docs/publicacao.md).

## Links

- Site: <https://tecnocivismo.com.br/>
- GitHub: <https://github.com/tecnocivismo>
- Instagram: [@sivaldodavi.politica](https://www.instagram.com/sivaldodavi.politica/)
- Responsável: Sivaldo Davi
