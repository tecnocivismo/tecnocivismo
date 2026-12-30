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

O workflow `.github/workflows/quality.yml` repete o build e os testes em pushes para `main`/`remediation/tecnocivismo-audit` e em pull requests. O teste inclui verificação de âncoras da homepage e arquivos locais referenciados.

## Cloudflare Pages

A publicação é direta por Wrangler v4 autenticado na conta Cloudflare:

```sh
wrangler login
sh build.sh
node --test tests/site.test.cjs
wrangler pages deploy public --project-name=tecnocivismo
```

O push em `main` aciona a integração Cloudflare Pages deste projeto; pushes a outras branches geram apenas validação CI. Após a publicação, confira por HTTP se a homepage, `robots.txt` e `sitemap.xml` respondem com conteúdo e tipos MIME apropriados. A validação de status de deploy e HTTP deve ser registrada no plano de remediação; o build local, sozinho, não prova a configuração de produção.

## Dados e infraestrutura compartilhados

A reconciliação somente leitura de D1, R2, Pages e Worker está documentada em [`docs/dados-e-infraestrutura-compartilhada.md`](dados-e-infraestrutura-compartilhada.md). Foram feitas consultas de schema e agregados sem retorno de registros individuais, e uma página agregada de metadados R2 sem chaves ou corpos; a paginação do bucket `pinheiro-dados` continua pendente. Nenhum dado foi mutado, nenhum backup/restauração foi testado. A configuração efetiva dos bindings Pages e o fluxo ativo de Forms/Sheets ainda precisam de confirmação antes de qualquer operação nesses dados.
