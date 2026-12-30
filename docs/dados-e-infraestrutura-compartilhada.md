# Dados e infraestrutura compartilhados — reconciliação somente leitura

**Data da verificação:** 30/12/2026. **Escopo:** inventário de metadados, bindings e catálogo de schema para orientar futuras alterações; nenhuma alteração de produção foi feita.

## Limites e método

No D1 foram lidos metadados, `sqlite_schema` e resultados de quatro `SELECT` agregados para vínculos Mapa–Leis e chaves. Todas as consultas reportaram `changed_db=false` e `rows_written=0`; nenhum ID, texto ou registro individual foi retornado. Em R2 foram lidos metadados dos buckets, regras de lifecycle e a primeira página de metadados, reduzida a agregados; chaves e corpos não foram retornados. A paginação do bucket `pinheiro-dados` não foi concluída, então seus totais abaixo são limites inferiores. Não houve backup, teste de restauração, deploy, mutação, exportação ou limpeza.

## D1 compartilhado

O D1 `pinheiro-dados` está na versão `production`. Os `wrangler.toml` locais de Entende Lei (`DB`) e Mapa (`DB`) apontam ao mesmo banco; o binding `MAPA_DB` do Worker `pinheiro-respostas-api` também corresponde a esse identificador. A consulta direta de catálogo e o detalhe do banco reportam **54 tabelas**. Em contraste, o endpoint de listagem resumida retornou `num_tables=0`; esse campo é inconsistente com o detalhe e o catálogo e não deve ser usado como contagem confiável.

| Domínio | Schema local observado | Schema live observado | Resultado |
| --- | --- | --- | --- |
| Leis | O repositório gera o site a partir do SQLite local `db/legislacao_pinheiro.db`; não foi localizado arquivo SQL de migração/DDL no clone. | Tabelas legislativas, inclusive `normas`, `dispositivos`, `proposicoes`, `autores` e `materia`, estão no D1. | O SQLite que alimenta as páginas e o D1 consultado pelas Functions são fontes distintas; não há sincronização automática demonstrada. Falta uma baseline/migração versionada para comparar toda a estrutura de Leis. |
| Mapa | `sql/schema.sql` declara 7 tabelas `mapa_*`. | O catálogo live tem 10 tabelas `mapa_*`. Além das sete locais, existem `mapa_comentarios`, `mapa_correcoes` e `mapa_planilha_publicacoes`. | Há deriva estrutural confirmada. Também diferem definições de colunas, nulabilidade, checks, defaults e regras de chave estrangeira; por exemplo, `mapa_eventos.publicado` tem default `0` local e `1` live. **Não aplicar o `schema.sql` local em produção** nem tentar “alinhar” por exclusão. A origem das três tabelas e das diferenças ainda precisa ser identificada. |

O prefixo `mapa_` é uma boa convenção de ownership, mas a propriedade deve ser confirmada por domínio antes de alterar tabelas. As tabelas sem prefixo são compartilhadas/legislativas na estrutura observada. Leis e Mapa têm dependência cruzada: `mapa_eventos.materia_id` e `mapa_problema_materia.materia_id` apontam numericamente para matérias, sem FK entre domínios. Manter o D1 compartilhado enquanto houver essa dependência; antes de qualquer separação, introduzir e validar uma referência estável/crosswalk e preservar o mapeamento dos IDs antigos. Nenhuma tabela, linha ou ID foi alterado.

Quatro consultas agregadas retornaram 0 linhas em `mapa_eventos`, `mapa_problema_materia` e `mapa_planilha_publicacoes` no momento da verificação. Portanto, não há vínculos atuais nas duas primeiras tabelas para classificar como órfãos. A busca por grupos repetidos na chave composta `materia` (`tipo`, `origem`, `numero`, `ano`) retornou 0. Isso não é auditoria geral de duplicidades: outras entidades, como `autores`/`vereador`, não foram comparadas, e a tabela vazia de publicação não prova que o Worker esteja inativo.

## Forms, Sheets e Worker

O repositório local do Mapa descreve intake externo, revisão humana e publicação administrativa; não contém código de sincronização Forms/Sheets→D1. A verificação live encontrou o Worker `pinheiro-respostas-api` com binding D1 `MAPA_DB` apontado ao banco compartilhado e um binding secreto chamado `INTAKE_TOKEN` (o valor não foi lido). O schema live também contém `mapa_planilha_publicacoes`, com `source_id`, `codigo` único e origem `form`/`manual`; a contagem agregada dessa tabela retornou 0.

Esses sinais são compatíveis com uma integração prevista, mas **não provam** que o Worker esteja sendo chamado por um gatilho ativo nem esclarecem validação, deduplicação, retries, campos recebidos ou destino da planilha. Não documentar nem operar uma automação Forms→Sheets→Worker→D1 como confirmada até revisar, com o responsável, o código/configuração do Worker, o owner e os gatilhos do Forms/Sheets, permissões, retries e o fluxo de teste não produtivo. O caminho local verificável permanece revisão editorial e publicação administrativa.

## Pages e bindings

Os seis projetos correspondentes aos sites auditados aparecem na conta Cloudflare e usam branch de produção `main`. Os nomes de Pages observados são `leis-pinheiro`, `pinheiro-ma`, `igrejas-pinheiro`, `tecnocivismo`, `entende-contas` e `retrato-cidadao`. A listagem/detalhe da API Pages consultada não expôs arrays de bindings D1/R2 na resposta examinada; portanto, **não se conclui que os bindings dos projetos estejam ausentes**, e o ambiente efetivo de cada Pages continua por confirmar. Nos arquivos locais, `igrejas` e `contas` diferem dos nomes Pages `igrejas-pinheiro` e `entende-contas`; isso pode ser intencional, mas os comandos/configurações de publicação devem usar o projeto Pages correto explicitamente.

## R2 e retenção

Os buckets `mapa-cidadao` e `pinheiro-dados` existem, ambos com storage class `Standard`, localização `ENAM` e jurisdição padrão. Conforme a documentação dos produtos, Mapa usa o bucket para fotos privadas e Leis usa o outro para PDFs públicos; o conteúdo não foi inspecionado. A primeira página agregada de `mapa-cidadao` retornou 1 objeto e 657 bytes, atualizado em 02/12/2026; a API não forneceu um total autoritativo nessa resposta. A primeira página de `pinheiro-dados` retornou 1.000 objetos, 311.166.255 bytes, todos `Standard`, com datas entre 30/11/2026 e 03/12/2026; `is_truncated=true` e há cursor, portanto há mais objetos e esses valores são limites inferiores. Nenhum nome de objeto foi incluído no relatório.

Os dois buckets têm somente a regra habilitada de aborto de multipart incompleto após 604.800 segundos (7 dias). Não foi observada regra de expiração de objetos na configuração retornada. Isso não define uma política de retenção adequada: fotos, PDFs/fontes e respostas originais têm classes e obrigações distintas. Não criar lifecycle, versionamento ou proteção de exclusão sem definir owner, finalidade e prazo de retenção.

## Pendências e próximos passos seguros

1. Encontrar a origem/migrações das três tabelas extras e reconciliar as diferenças do schema Mapa; versionar baseline/migrações em revisão local e validar em ambiente não produtivo antes de qualquer aplicação.
2. Fazer a auditoria autorizada do Worker e dos owners de Forms/Sheets para confirmar o fluxo ativo, a idempotência por `source_id`/`codigo`, minimização de dados e tratamento de falhas. Nunca expor o valor de `INTAKE_TOKEN` em documentação.
3. Confirmar bindings de produção/preview dos Pages por uma fonte que os exponha; não tomar `wrangler.toml` como prova isolada do runtime implantado.
4. Antes de qualquer escrita futura: confirmar ambiente, fazer backup/export com checksum e binding, testar restauração em ambiente isolado, planejar rollback e obter aprovação explícita. Backup/restauração e teste de restore não foram executados nesta etapa.
5. A verificação de vínculos foi limitada às quatro consultas agregadas documentadas acima. A paginação completa de R2, duplicidades de outras entidades, campos nulos e contagens gerais de negócio continuam pendentes; não foram consultados valores individuais e nenhuma fusão/limpeza foi realizada.

## Fontes oficiais

- [D1 SQL statements](https://developers.cloudflare.com/d1/sql-api/sql-statements/) — catálogo e PRAGMAs de inspeção.
- [D1 REST query](https://developers.cloudflare.com/d1/best-practices/query-d1/) — consulta e metadados de escrita.
- [Pages bindings](https://developers.cloudflare.com/pages/functions/bindings/) e [Pages API](https://developers.cloudflare.com/pages/configuration/api/) — bindings e configuração de projeto.
- [R2 lifecycle](https://developers.cloudflare.com/r2/buckets/object-lifecycles/) — regras por bucket.
