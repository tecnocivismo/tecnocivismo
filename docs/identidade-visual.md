# Identidade visual e contrato mínimo de interface

## Escopo

Este documento define um vocabulário mínimo para consistência entre os produtos do Tecno Civismo — não uma paleta única nem uma declaração de que todos já o implementam. Cada projeto conserva seu tema e pode sobrescrever os papéis de cor localmente. O arquivo `static/design-tokens.css` é consumido localmente pelo Portal; os demais repositórios não precisam requisitá-lo por URL ou carregar dependência em tempo de execução.

Os nomes dos tokens são papéis, não significados de produto: fundo, superfície, texto, texto secundário, borda e foco. Não atribua significado universal (por exemplo, favor/contra) a cores de marca. Uma mudança de tema deve manter os contratos abaixo e atualizar as medições do projeto afetado.

## Tipografia, foco e espaçamento

- A família de interface do Portal é `Inter, system-ui, sans-serif`; o HTML usa Inter do Google Fonts com fallback local. Outros produtos podem selecionar famílias próprias, desde que registrem fonte e fallback.
- O foco de teclado usa contorno sólido de 2 px, afastamento de 4 px e a cor semântica `--tc-color-focus`. O estilo deve continuar visível sobre o fundo e as superfícies.
- A escala-base é 4, 8, 12, 16, 24, 32, 40 e 56 px CSS (`--tc-space-1` a `--tc-space-14`). Componentes podem usar medidas fluidas ou exceções documentadas; a escala é referência, não grade obrigatória.
- Cada site deve preservar foco visível, link de salto e reflow utilizável em telas estreitas. Este contrato não substitui auditoria WCAG, verificação com leitor de tela nem teste em aparelhos.

## Contraste medido do tema escuro do Portal

As razões abaixo foram calculadas pela fórmula de luminância relativa do WCAG 2.1 para as cores do `static/design-tokens.css`. Valores são arredondados a duas casas. Os pares de texto atingem o mínimo de 4,5:1 para texto normal; o foco supera 3:1 contra os dois fundos medidos.

| Primeiro plano | Fundo/superfície | Contraste medido | Referência mínima |
|---|---|---:|---:|
| Texto `#EAE6DF` | Fundo `#1C1C1A` | 13,72:1 | 4,5:1 |
| Texto `#EAE6DF` | Superfície `#242422` | 12,50:1 | 4,5:1 |
| Texto secundário `#A4A194` | Fundo `#1C1C1A` | 6,59:1 | 4,5:1 |
| Texto secundário `#A4A194` | Superfície `#242422` | 6,00:1 | 4,5:1 |
| Foco `#EAE6DF` | Fundo `#1C1C1A` | 13,72:1 | 3:1 |
| Foco `#EAE6DF` | Superfície `#242422` | 12,50:1 | 3:1 |

A tabela cobre apenas esses pares de cores do tema atual do Portal. Não mede todas as combinações de estados, imagens, temas dos outros produtos ou componentes em um navegador, e não constitui certificação de conformidade.

## Adoção e manutenção

O Portal usa as variáveis semânticas em sua folha `styles.css`; a escala espacial aparece em elementos recorrentes. Os outros projetos ainda exigem mapeamento/medição próprios nas etapas compartilhadas do plano. Ao adotar o contrato em um deles, copie os nomes ou faça mapeamento local, preserve a paleta existente, calcule os contrastes das combinações efetivamente usadas e registre exceções. Não importe este arquivo de um domínio central: os tokens devem ser versionados junto de cada projeto para evitar acoplamento de disponibilidade e mudanças visuais inesperadas.
