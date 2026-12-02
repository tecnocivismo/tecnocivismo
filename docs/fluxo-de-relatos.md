# Como um relato chega ao Mapa Cidadão

Este documento explica, sem expor respostas de moradores ou credenciais, como um
relato passa do formulário até aparecer no Mapa Cidadão.

![Diagrama do fluxo do formulário à publicação no Mapa Cidadão](fluxo-de-relatos.svg)

## Explicação simples

1. A pessoa envia o Google Forms. O Google guarda a resposta na aba **Respostas** da
   planilha.
2. O Apps Script ligado à planilha encaminha a resposta para um serviço protegido.
   Ele guarda o relato completo em uma área privada; arquivos enviados ficam em um
   armazenamento privado separado.
3. Na planilha, a equipe revisa e prepara os campos que poderão ser públicos.
   Informações de contato e o motivo de uma recusa não são enviados ao site.
4. Ao mudar **Decisão** para **Aprovada**, o Apps Script pede ao serviço que publique
   o caso. Não existe uma segunda confirmação.
5. O Mapa Cidadão consulta os casos públicos e mostra o novo registro. Não é preciso
   reconstruir nem publicar novamente o site.

A aba **Casos manuais** permite cadastrar um problema que não veio do formulário. A
equipe preenche os mesmos campos públicos e, ao aprovar, ele segue o mesmo caminho.

## O que pode aparecer no site

O caso público contém apenas os campos revisados para o Mapa: título, descrição,
categoria, bairro, localização no mapa, data, situação e informações públicas
adicionais. Latitude e longitude são necessárias para posicionar o caso.

O fluxo atual não publica fotos nem documentos enviados pelo formulário: eles
permanecem privados. Dados de contato, respostas originais completas e o motivo da
recusa também não são enviados ao Mapa.

Ao reprovar um caso, ele não aparece no site. Se um caso já publicado for reprovado
depois, ele é ocultado, não apagado. Se a equipe editar os campos públicos de um caso
aprovado, a publicação é atualizada no mesmo código do Mapa, sem criar um caso
duplicado.

## Funcionamento técnico

### Quando chega uma resposta

- O Google Forms salva a resposta na planilha.
- Um gatilho instalável do Apps Script, autorizado pelo proprietário da planilha,
  lê a nova linha e acrescenta os campos de revisão.
- O script envia a resposta ao Worker `pinheiro-respostas-api` pelo endpoint
  `POST /api/submissions`.
- Se houver arquivos, o script os encaminha ao endpoint
  `POST /api/submissions/:id/attachments`.
- O Worker guarda os campos originais no D1 privado de respostas e os arquivos no
  R2 privado. O site público não tem uma rota para consultar esses registros
  privados.

### Quando a equipe aprova, edita ou recusa

- Um gatilho instalável de edição observa as colunas de revisão na planilha.
- Ao escolher `Aprovada`, o script valida os campos e envia **somente os dados
  públicos** ao endpoint protegido `POST /api/publications`.
- O Worker confere o token de integração, valida os campos e grava o caso no D1
  usado pelo Mapa, na tabela `mapa_problemas`, como publicado.
- A tabela `mapa_planilha_publicacoes` associa o identificador interno da linha ao
  código público `MC-0001`, por exemplo. Essa associação permite atualizar ou ocultar
  o mesmo caso e evita duplicações se uma tentativa precisar ser repetida.
- Ao escolher `Reprovada`, o Worker oculta um caso que já tenha sido publicado. O
  motivo da recusa fica apenas na planilha.
- A aba **Casos manuais** usa o mesmo endpoint, sem enviar respostas de formulário.

O Worker não fornece uma rota pública para ler as respostas privadas. A API de
consulta do Mapa só retorna casos marcados como publicados. A atualização pode levar
até cerca de um minuto para aparecer por causa do cache.

## Por que o site não precisa de novo deploy

O Cloudflare Pages entrega as páginas do site e também executa funções de leitura
para consultar o D1 do Mapa. Essas funções são somente para consulta pública; elas
não recebem nem aprovam relatos. O Worker protegido é o componente separado que
grava os casos aprovados.

Assim, a aprovação altera os dados do Mapa, não os arquivos do site. A equipe não
precisa usar GitHub, Wrangler ou a tela do Cloudflare para cada novo relato.

## Privacidade e segurança

- A planilha contém as respostas originais. Compartilhe-a somente com pessoas
  autorizadas a ver esses dados; esconder uma coluna não impede que um editor a leia.
- O contato é tratado como dado privado. O consentimento permite guardá-lo para a
  equipe, mas não o torna público.
- O token de integração fica nas propriedades privadas do Apps Script e como secret
  no Worker. Ele não deve ser colocado no código, na planilha, no GitHub ou em
  mensagens.
- O endpoint de publicação exige autenticação; conhecer o endereço não basta para
  aprovar ou alterar casos.
- A publicação não transforma os arquivos privados em links públicos.
- Não registrar neste repositório respostas reais, nomes, telefones, e-mails, links
  privados de arquivos, IDs de planilhas, tokens ou identificadores de contas.

O site ser composto principalmente por páginas estáticas ajuda a reduzir a
quantidade de código exposto, mas não torna qualquer dado automaticamente seguro
para publicar. O cuidado principal continua sendo revisar o conteúdo antes de
aprovar e manter privados os dados pessoais.

## Preparação e situação

A rota protegida do Worker e a tabela de associação já foram preparadas. O script
precisa ser instalado no Apps Script aberto **a partir da planilha** e autorizado
pelo proprietário antes que os gatilhos da planilha funcionem. As propriedades
privadas `INTAKE_URL` e `INTAKE_TOKEN` também precisam estar configuradas nesse novo
projeto Apps Script.

Depois de instalar o novo script, remova o gatilho antigo do projeto Apps Script
aberto pelo Google Forms para que uma resposta não seja enviada duas vezes. Até a
configuração da planilha ser concluída, nenhuma aprovação feita nela inicia a
publicação.
