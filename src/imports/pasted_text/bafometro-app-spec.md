# Aplicativo de Controle de Bafômetro — Portaria e Serviço Médico

Crie o protótipo de um aplicativo web/tablet para controle digital do processo de sorteio, check-in na portaria e realização de bafômetro no serviço médico.

O aplicativo será utilizado principalmente em **tablets**, com uma interface extremamente simples, rápida, visual e intuitiva. O operador deve conseguir realizar cada operação em poucos segundos, sem precisar navegar por menus complexos.

## Objetivo do sistema

Substituir o processo atual realizado em planilhas.

Fluxo:

1. Funcionário é sorteado pelo sistema existente.
2. Funcionário chega à portaria.
3. Encosta o crachá em um leitor NFC conectado ao tablet.
4. O aplicativo identifica automaticamente o funcionário pela matrícula do crachá.
5. A tela mostra os dados do funcionário.
6. O sistema registra automaticamente o CHECK-IN.
7. Funcionário segue para o Serviço Médico.
8. Funcionário realiza o bafômetro.
9. Após o procedimento, encosta novamente o crachá no leitor NFC.
10. O sistema identifica o funcionário.
11. O Serviço Médico visualiza os dados do funcionário.
12. O responsável seleciona um dos dois botões grandes:

* POSITIVO
* NEGATIVO

13. O sistema registra o CHECK-OUT e encerra o atendimento.

---

# PRINCÍPIOS DE DESIGN

A interface deve seguir estes princípios:

* Extremamente simples.
* Poucos elementos na tela.
* Botões grandes.
* Textos grandes e fáceis de ler.
* Alto contraste.
* Interface adequada para tablet.
* Operação rápida.
* Sem menus desnecessários.
* Sem excesso de informações.
* Sem necessidade de teclado na maior parte do processo.
* Priorizar leitura NFC.
* Mostrar claramente o estado atual do funcionário.
* Evitar erros humanos.
* Todas as ações importantes devem ter confirmação visual.

O operador deve conseguir entender a tela sem treinamento extenso.

A interface deve ter aparência de um sistema corporativo industrial moderno, limpo e profissional.

Evitar aparência de aplicativo bancário, rede social ou sistema excessivamente sofisticado.

---

# IDENTIDADE VISUAL

Criar uma identidade visual corporativa, moderna e limpa.

Usar predominantemente:

* Branco
* Cinza claro
* Cinza escuro
* Azul corporativo como cor principal
* Verde para ações concluídas/resultado negativo
* Vermelho para resultado positivo ou situações de atenção
* Amarelo/laranja para status de aguardando

Não utilizar cores excessivamente vibrantes em toda a interface.

Usar cores fortes somente para indicar status e ações importantes.

Tipografia:

* Fonte moderna e altamente legível.
* Preferencialmente Inter, Roboto ou similar.
* Textos principais grandes.
* Matrícula e nome com bastante destaque.

---

# HARDWARE

O sistema será utilizado em um tablet.

Na portaria haverá:

* Tablet
* Leitor NFC conectado ao tablet
* Crachá NFC do funcionário

No Serviço Médico haverá:

* Tablet
* Leitor NFC
* Equipamento de bafômetro
* Operador responsável pelo procedimento

Representar visualmente que o leitor NFC está conectado ao dispositivo.

---

# TELA 1 — PORTARIA / CHECK-IN

Criar a tela inicial da Portaria.

Título grande:

"CHECK-IN"

Subtítulo:

"Encoste o crachá no leitor"

No centro da tela, mostrar um grande ícone de NFC.

Texto:

"AGUARDANDO LEITURA DO CRACHÁ"

A tela deve ficar praticamente parada aguardando a aproximação do crachá.

Não mostrar formulários ou campos de digitação.

Adicionar no topo:

* Logo/nome da empresa
* "PORTARIA"
* Data
* Hora atual

Quando o crachá for aproximado, realizar uma animação simples indicando que o cartão foi identificado.

---

# TELA 2 — FUNCIONÁRIO IDENTIFICADO

Depois da leitura NFC, mostrar um card grande com:

Nome:

"JOÃO DA SILVA"

Matrícula:

"123456"

Empresa:

"BRF"

Setor:

"PRODUÇÃO"

Criar uma área visual grande indicando:

✓ CHECK-IN REALIZADO

Mostrar também:

"14:32"

e

"24/08/2026"

O status deve ficar claramente visível.

Exemplo visual:

[ ✓ ]

CHECK-IN REALIZADO

O operador não deve precisar clicar em nada.

O sistema registra automaticamente o check-in.

Depois de alguns segundos, voltar automaticamente para a tela:

"Encoste o crachá no leitor"

---

# TELA 3 — CHECK-IN JÁ REALIZADO

Criar uma tela de erro/prevenção.

Se o funcionário tentar passar o crachá novamente na Portaria, mostrar:

"CHECK-IN JÁ REALIZADO"

Nome:

"JOÃO DA SILVA"

Matrícula:

"123456"

Horário:

"14:32"

Status:

"AGUARDANDO SERVIÇO MÉDICO"

Adicionar botão grande:

"OK"

A interface deve deixar claro que não é necessário realizar outro check-in.

---

# TELA 4 — SERVIÇO MÉDICO

Criar uma segunda interface específica para o Serviço Médico.

No topo:

"SERVIÇO MÉDICO"

Subtítulo:

"Encoste o crachá após realizar o bafômetro"

No centro:

Ícone NFC grande.

Texto:

"AGUARDANDO LEITURA DO CRACHÁ"

O layout deve ser praticamente idêntico ao da Portaria para facilitar o treinamento.

---

# TELA 5 — FUNCIONÁRIO IDENTIFICADO NO SERVIÇO MÉDICO

Após aproximar o crachá, mostrar imediatamente:

Nome:

"JOÃO DA SILVA"

Matrícula:

"123456"

Empresa:

"BRF"

Setor:

"PRODUÇÃO"

Status:

"CHECK-IN REALIZADO"

Horário do check-in:

"14:32"

Criar uma área destacada:

"BAFÔMETRO"

"REGISTRE O RESULTADO"

Abaixo, criar DOIS BOTÕES GIGANTES ocupando boa parte da tela.

Botão 1:

POSITIVO

Botão 2:

NEGATIVO

Os botões devem ser extremamente fáceis de pressionar em um tablet.

---

# BOTÃO POSITIVO

Botão grande vermelho.

Texto:

"POSITIVO"

Adicionar ícone de atenção/alerta.

Antes de registrar definitivamente, abrir uma confirmação:

"CONFIRMAR RESULTADO?"

"Resultado selecionado: POSITIVO"

Botões:

"CANCELAR"

"CONFIRMAR"

O botão de confirmação deve exigir uma ação explícita para evitar erros.

---

# BOTÃO NEGATIVO

Botão grande verde.

Texto:

"NEGATIVO"

Adicionar ícone de confirmação.

Antes de registrar definitivamente, abrir confirmação:

"CONFIRMAR RESULTADO?"

"Resultado selecionado: NEGATIVO"

Botões:

"CANCELAR"

"CONFIRMAR"

---

# TELA 6 — ATENDIMENTO CONCLUÍDO

Após confirmação do resultado, mostrar uma tela de sucesso.

Título:

"ATENDIMENTO CONCLUÍDO"

Mostrar:

Nome
Matrícula
Empresa
Horário do Check-in
Horário do Check-out

Resultado:

"NEGATIVO"

ou

"POSITIVO"

Mostrar um grande indicador visual de conclusão.

Exemplo:

✓

ATENDIMENTO CONCLUÍDO

Adicionar:

"Check-out registrado com sucesso."

Após alguns segundos, retornar automaticamente para:

"Encoste o crachá no leitor"

---

# TELA 7 — FUNCIONÁRIO SEM CHECK-IN

Criar uma tela para quando o funcionário tentar realizar o procedimento no Serviço Médico sem ter passado pela Portaria.

Mensagem:

"CHECK-IN NÃO ENCONTRADO"

Nome:

"JOÃO DA SILVA"

Matrícula:

"123456"

Mensagem:

"Este funcionário não possui um check-in registrado."

Botão:

"OK"

Não permitir registrar o checkout nesse caso.

---

# TELA 8 — FUNCIONÁRIO JÁ FINALIZADO

Criar uma tela para impedir duplicidade.

Mensagem:

"ATENDIMENTO JÁ CONCLUÍDO"

Mostrar:

Nome
Matrícula
Horário
Resultado

Mensagem:

"Este atendimento já foi encerrado."

Botão:

"OK"

---

# DASHBOARD DE SUPERVISÃO

Além das telas operacionais, criar uma interface de Dashboard para supervisores.

Essa tela não precisa ser otimizada somente para tablet e pode ter layout de computador.

Título:

"PAINEL DE CONTROLE"

Mostrar cards grandes:

TOTAL SORTEADOS

CHECK-INS REALIZADOS

ATENDIMENTOS CONCLUÍDOS

PENDENTES

Criar destaque para:

"FUNCIONÁRIOS PENDENTES"

Tabela:

Matrícula | Nome | Empresa | Setor | Check-in | Status | Tempo aguardando

Exemplo:

123456 | João da Silva | BRF | Produção | 14:32 | AGUARDANDO | 18 min

789012 | Carlos Souza | BRF | Expedição | 14:38 | CONCLUÍDO | —

Os funcionários pendentes devem ficar visualmente destacados.

---

# FILTROS DO DASHBOARD

Adicionar filtros simples:

* Data
* Turno
* Empresa
* Setor
* Status
* Matrícula

Adicionar botão:

"EXPORTAR EXCEL"

---

# RELATÓRIOS

Criar uma tela de relatórios com:

"RELATÓRIOS"

Opções:

1. Atendimentos do dia
2. Funcionários pendentes
3. Atendimentos concluídos
4. Resultados positivos
5. Resultados negativos
6. Relatório por setor
7. Relatório por turno
8. Histórico

Permitir selecionar período:

DATA INICIAL

DATA FINAL

E botão:

"GERAR RELATÓRIO"

---

# HISTÓRICO

Criar uma tabela detalhada:

Data
Hora Check-in
Hora Check-out
Matrícula
Nome
Empresa
Setor
Resultado
Portaria
Serviço Médico

Permitir pesquisar por matrícula ou nome.

---

# STATUS DO SISTEMA

Criar indicadores no topo da interface:

● NFC CONECTADO

● INTERNET CONECTADA

● SISTEMA ONLINE

Caso algum componente esteja indisponível, mostrar claramente:

"LEITOR NFC DESCONECTADO"

ou

"SEM CONEXÃO"

---

# EXPERIÊNCIA DO USUÁRIO

O fluxo operacional deve funcionar praticamente assim:

PORTARIA:

[ ENCOSTE O CRACHÁ ]

↓

[ FUNCIONÁRIO IDENTIFICADO ]

↓

✓ CHECK-IN REALIZADO

↓

Volta automaticamente para a tela inicial.

SERVIÇO MÉDICO:

[ ENCOSTE O CRACHÁ ]

↓

[ FUNCIONÁRIO IDENTIFICADO ]

↓

[ REALIZAR BAFÔMETRO ]

↓

[ POSITIVO ] [ NEGATIVO ]

↓

[ CONFIRMAR ]

↓

✓ ATENDIMENTO CONCLUÍDO

↓

Volta automaticamente para a tela inicial.

---

# REQUISITOS IMPORTANTES

Não criar campos de texto desnecessários.

Não exigir que o operador digite matrícula manualmente durante o fluxo normal.

Não criar menus complexos nas telas operacionais.

Priorizar:

NFC → identificação → ação → confirmação → conclusão.

Todos os botões operacionais devem ser grandes o suficiente para uso confortável em tablet.

Usar espaçamento generoso entre botões para evitar toques acidentais.

Criar estados de:

* aguardando NFC
* lendo NFC
* funcionário encontrado
* check-in realizado
* check-in não encontrado
* atendimento já realizado
* aguardando resultado
* confirmação de resultado
* atendimento concluído
* erro
* leitor desconectado
* sistema offline

Criar protótipo navegável no Figma conectando todas essas telas.

Utilizar componentes reutilizáveis para:

* Header
* Card de funcionário
* Status
* Botões
* Alertas
* Modal de confirmação
* Tabela
* Cards de dashboard

O resultado final deve parecer um sistema real pronto para ser utilizado em uma empresa industrial, e não apenas um mockup conceitual.

Priorizar simplicidade, velocidade, legibilidade e prevenção de erros.
