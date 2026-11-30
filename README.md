# Tecno Civismo

Site institucional do projeto cidadão independente Tecno Civismo.

## Pré-visualização local

O site é estático e não requer dependências:

```sh
python3 -m http.server 8000
```

Abra `http://localhost:8000`. Os projetos relacionados estão em [`tecnocivismo/leis-pinheiro`](https://github.com/tecnocivismo/leis-pinheiro) e [`tecnocivismo/pinheiro-ma`](https://github.com/tecnocivismo/pinheiro-ma).

## Publicação

O site é publicado no Cloudflare Pages, no projeto `tecnocivismo`. Para preparar os
arquivos e publicar uma nova versão:

```sh
sh build.sh
wrangler pages deploy public --project-name=tecnocivismo
```

O endereço padrão é https://tecnocivismo.pages.dev.
