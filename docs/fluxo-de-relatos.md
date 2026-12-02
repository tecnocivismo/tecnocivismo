# Como um relato chega ao Mapa Cidadão

Este guia explica o fluxo sem incluir respostas de moradores, contatos ou
credenciais.

![Diagrama do fluxo do formulário à publicação no Mapa Cidadão](fluxo-de-relatos.svg)

## Em linguagem simples

1. A pessoa envia o Google Forms. O Google salva as respostas na aba `Respostas` e
   os arquivos no Google Drive.
2. O Apps Script prepara as colunas de revisão na planilha. O recebimento da resposta
   não envia uma cópia ao Worker.
3. A equipe corrige os campos públicos e preenche as coordenadas.
4. Ao mudar `Decisão` para `Aprovada`, o script envia somente os campos públicos ao
   Worker protegido.
5. O Worker grava o caso no banco do Mapa. O site consulta esse banco e apresenta o
   caso, sem precisar publicar novamente as páginas.

A aba `Casos manuais` permite cadastrar casos que não vieram do formulário. Eles
passam pela mesma revisão e publicação.

## Dados e armazenamento

- Respostas originais, contatos e anexos permanecem no Google Sheets/Drive, com
  acesso limitado pelas permissões da conta e da planilha.
- A publicação leva somente título, descrição, categoria, bairro, coordenadas,
  data, status e demais campos públicos revisados. Contatos, links de arquivos e
  motivo de recusa não são enviados.
- Os arquivos anexados ao Forms não são copiados ao R2 nem publicados
  automaticamente.
- O R2 `mapa-cidadao` continua sendo um recurso do Mapa e deve permanecer. Ele pode
  conter arquivos já associados a casos publicados; o novo fluxo do formulário não
  o substitui nem o apaga.
- O D1 `pinheiro-dados` é o banco público compartilhado usado pelo Mapa. Ele não
  recebe as respostas completas do formulário.
- O D1 privado e as rotas que o usavam pertenciam ao fluxo antigo; o Worker não tem
  mais esse binding nem essas rotas. Remova o gatilho antigo do Form para impedir
  tentativas a endpoints desativados.

## Aprovar, editar e recusar

- `Aprovada` envia os campos públicos revisados. Editar esses campos depois atualiza
  o mesmo código, sem criar um segundo caso.
- `Reprovada` exige um motivo interno. Se o caso já estiver no Mapa, ele será
  ocultado, não apagado.
- Se faltarem coordenadas, data ou categoria válida, a planilha mostrará o erro para
  correção. Não adivinhe uma localização.
- O código público, como `MC-0001`, e o resultado ficam registrados na planilha.

## Por que não é necessário publicar o site de novo

Cloudflare Pages entrega as páginas e oferece consultas de leitura ao banco do Mapa.
O Worker protegido é separado e grava somente o caso que a equipe aprovou. Assim,
a equipe não precisa usar GitHub, Wrangler ou a tela do Cloudflare para cada relato.
Uma atualização pode levar cerca de um minuto para aparecer por causa do cache.

## Proteção e limites

- Compartilhe a planilha somente com pessoas que podem ver as respostas originais;
  esconder uma coluna não protege seus dados.
- O token de integração fica nas propriedades privadas do Apps Script e como secret
  no Worker. Nunca o coloque no código, na planilha, no GitHub ou em mensagens.
- O endpoint de publicação exige autenticação. O endereço público do Worker, sozinho,
  não permite aprovar ou alterar casos.
- A aprovação não publica os anexos do Google Drive.
- Não registre respostas reais, contatos, links privados de arquivo, tokens ou
  identificadores privados nos repositórios.

## Situação da instalação

O Apps Script simplificado é mantido separadamente do código do site. Ele precisa
ser instalado no Apps Script aberto pela planilha, com as propriedades privadas
`INTAKE_URL` e `INTAKE_TOKEN`, e inicializado por `configurarPlanilha`. O Worker
simplificado já está implantado. Remova o gatilho antigo do Form antes de usar a
integração nova.
