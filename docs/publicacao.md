# Prévia e publicação

O site é estático e não requer dependências para a prévia local.

## Prévia local

Na raiz do repositório:

```sh
python3 -m http.server 8000
```

Abra <http://localhost:8000>.

## Cloudflare Pages

O projeto `tecnocivismo` publica em <https://tecnocivismo.pages.dev/>. Para preparar
os arquivos e publicar uma nova versão, use Wrangler v4 autenticado na conta Cloudflare:

```sh
wrangler login
sh build.sh
wrangler pages deploy public --project-name=tecnocivismo
```

O projeto usa publicação direta pelo Wrangler; um `git push` sozinho não inicia um
deploy.
