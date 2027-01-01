# Prévia e publicação

O Portal é HTML/CSS estático. O domínio canônico definido nos metadados e no sitemap é <https://tecnocivismo.com.br/>. O projeto Cloudflare Pages chama-se `tecnocivismo` e publica o diretório `public/`; o domínio e as regras de redirecionamento/canonicalização configurados na conta Cloudflare não são versionados neste repositório.

## Prévia local do build

Na raiz do repositório, gere os arquivos, execute as verificações e sirva o resultado compilado:

```sh
sh build.sh
node --test tests/site.test.cjs
python3 -m http.server 8000 --directory public
```

Abra <http://localhost:8000>. Confira também `/robots.txt`, `/sitemap.xml` e `/static/design-tokens.css` no mesmo host. O sitemap inclui somente a homepage canônica; não há rotas públicas adicionais neste Portal estático.

## Cloudflare Pages

O projeto `tecnocivismo` está ligado ao repositório no Cloudflare Pages: cada push na branch `main` roda `sh build.sh` e publica `public/` sozinho. O domínio `tecnocivismo.com.br` está apontado para o projeto.

Também dá para publicar manualmente pela conta Cloudflare:

```sh
wrangler login
sh build.sh
node --test tests/site.test.cjs
wrangler pages deploy public --project-name=tecnocivismo
```

Após qualquer publicação, confira por HTTP se a homepage, `robots.txt` e `sitemap.xml` respondem com conteúdo e tipos MIME apropriados; o build local não prova a configuração da produção.

## Dados e infraestrutura compartilhados

A reconciliação somente leitura de D1, R2, Pages e Worker está documentada em [`docs/dados-e-infraestrutura-compartilhada.md`](dados-e-infraestrutura-compartilhada.md). Foram feitas consultas de schema e agregados sem retorno de registros individuais, e uma página agregada de metadados R2 sem chaves ou corpos; a paginação do bucket `pinheiro-dados` continua pendente. Não houve mutação, backup, restauração ou deploy neste registro histórico. A configuração efetiva dos bindings Pages e o fluxo ativo de Forms/Sheets ainda precisam de confirmação antes de qualquer mudança de produção.
