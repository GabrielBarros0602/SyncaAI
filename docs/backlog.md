# Backlog

O que está aberto, e em que ordem. Atualizado em 2026-08-26, quando o design voltou e a
execução passou para o Claude Code.

## O critério de ordenação

A tela da semana **foi** redesenhada, e as telas estão em `docs/design/`. O critério que
ordenou a rodada 1 continua valendo para tudo que ainda não é visual:

> **Primeiro o que um redesenho não pode invalidar.**

Lógica de agrupamento, correção de servidor, teste e migration sobrevivem a qualquer mudança
visual. Um botão, um estado de hover e um ícone não sobrevivem.

**Isso pesa mais a partir de 2026-10-22:** o design vai passar por uma terceira rodada, com
mudanças grandes prováveis (brief local em `docs/design-brief-3.md`). Tudo o que é tela pode
ser refeito; servidor, ADR, teste e CI não.

---

## Decisões de 2026-10-22

Fecham perguntas que estavam abertas abaixo. Cada uma diz onde vai parar e se sobrevive ao
redesign.

| # | Pergunta | Decisão | O que exige | Sobrevive ao redesign? |
|---|---|---|---|---|
| 1 | O que a regra do passado recusa | **Correção limitada:** numa tarefa que já começou, a edição pode pôr o início até 24h antes de agora; criar no passado continua proibido | ✅ ADR-0027, serviço e testes | sim |
| 2 | Mover tarefa concluída | **Não oferecer**, como a PR 5 já faz. A correção do horário (1) cobre o caso real | nada | — |
| 3 | A caixa de concluir perde o foco | **Devolver o foco também a ela**, pelo mesmo caminho da PR 5 | front, pequeno | provavelmente não, mas é barato |
| 4 | Paradas de tabulação | **Decidir quando todas as telas estiverem prontas e definitivas.** Provável: padrão grid da ARIA | ADR na hora | — |
| 5 | Etiqueta digitada errado | **Sugerir as existentes enquanto digita e avisar quando a etiqueta é nova** | front (`GET /tags` já existe); entra no redesign | não |
| 6 | Como editar a checklist | **Recurso próprio** (`/tasks/{id}/items`), mais organizado e mais seguro para a API | ✅ ADR-0028, rotas e testes | sim |
| 7 | Conclusão tardia | **Voltar a mostrar o número, e o número é o tempo real decorrido** (`+53h52`). A fórmula do design era um atalho para preencher o protótipo; uma métrica de autoconhecimento sobre planejamento tem que refletir o relógio com exatidão, e um número plausível mas errado destrói a confiança na ferramenta | front; entra no redesign | não |
| 8 | Tema claro e eixos de tema | **Seguir o sistema e ter seletor nas configurações.** Os tokens têm que passar no contraste nos dois temas — acessibilidade não é negociável | ✅ tokens da direção Papel e o teste de contraste (ADR-0026); falta o seletor, que é tela | o teste, sim |
| 9 | Celular | **Visão de um dia**, numa rodada de design. O prazo não pesa contra | redesign | — |
| 10 | Design | **Terceira rodada completa.** O inventário de problemas está no brief local | — | — |
| 11 | Dependabot nos lockfiles do Python | **Um check no CI** que regenera o lockfile com o `uv` e falha se diferir | job de CI | sim |
| 12 | Horário útil | **Uma janela por pessoa** (início e fim). Simples para a maioria; nem todo mundo vai configurar dia a dia, e nem todo dia segue o mesmo plano | ✅ ADR-0029, migration e `PATCH /me`; falta a tela de configurações | sim |
| 14 | Arrumação | `.gitignore` dos arquivos pessoais commitado; branches antigas apagadas | feito | — |
| 15 | O front-end até o redesign voltar | **Congelado.** As PRs 6, 7 e 8 do item 2 estão pausadas, e nenhum componente, teste de UI ou CSS novo é escrito sobre um design system que vai ser refeito. O trabalho segue no que é base. ✅ **Encerrado em 2026-10-27** (ADR-0052): a rodada voltou, e a implementação segue a ordem do ADR | — | — |

### A 13, decidida em seguida

- **Hospedagem: tudo num host só, no Fly.io** — API, worker e front juntos, que é a forma
  natural de manter a origem única do ADR-0021. *A premissa de custo precisa ser conferida
  antes do ADR:* a decisão partiu de o Fly.io ser a única das três que roda um processo
  contínuo de graça, e fontes de 2026 (de terceiros, não a página oficial) dizem que a cota
  gratuita para contas novas acabou em 2024 e que hoje é cobrança por uso — da ordem de
  US$ 2/mês por máquina pequena. A escolha de um host só continua de pé de qualquer jeito; o
  que pode mudar é qual, se o custo pesar. ADR no S11.
- **Autenticação: a própria, mantida.** Trocar argon2id, sessão revogável, cookie `HttpOnly` e
  as respostas genéricas pelo Supabase Auth apagaria a parte mais forte do portfólio de
  back-end e superaria seis ADRs.
- **Banco: Supabase, só como host do PostgreSQL**, com a condição de suportar `btree_gist`, de
  que a exclusion constraint depende. A documentação do Supabase lista a extensão entre as
  suportadas; falta confirmar no projeto quando ele for criado.
- **Domínio: em aberto**, para quando o site estiver pronto e for aberto ao cadastro de outras
  pessoas. Uma restrição segue valendo e precisa entrar nessa conversa: sem domínio verificado,
  um provedor transacional como o Resend só entrega para o dono da conta — ou seja, ninguém
  além do autor completa o cadastro.
- **Provedor de IA: decidido em 2026-10-23 (ADR-0039).** Nenhum provedor pago por ora,
  porque o projeto é de portfólio. Na teoria, a Anthropic, que cumpre os três critérios:
  não treina com dados da API, tem saída estruturada nativa e um teto de gasto rígido por
  workspace. Ela começaria no Claude Haiku 5.5, medindo antes de subir de modelo. Agora, um
  modelo aberto local via Ollama, e o gerador de exemplo em qualquer deploy.

### O trabalho de base, na ordem

O que o redesign não pode invalidar, e por isso segue enquanto o front está congelado:

1. ~~Check de lockfile no CI (decisão 11).~~ ✅ O job da API regenera os dois lockfiles com o
   `uv` fixado e falha se algum mudar. Conferido reproduzindo o defeito que motivou a decisão:
   sem o marcador do `uvloop`, o check reprova.
2. ~~ADR e serviço da correção de horário até 24h (decisão 1).~~ ✅ ADR-0027. A janela é contada
   a partir de agora, vale também para tarefa concluída, e uma correção não pode pôr o início
   depois da conclusão (respondido em 2026-10-22).
3. ~~ADR e rotas da checklist como recurso próprio (decisão 6).~~ ✅ ADR-0028: adicionar no fim,
   mudar (renomear, marcar), remover fechando o buraco, e reordenar com a lista inteira de ids
   numa transação — uma lista que não seja exatamente os itens atuais recebe 409 (respondido
   em 2026-10-22).
4. ~~ADR, migration e `PATCH /me` da janela do dia útil (decisão 12).~~ ✅ ADR-0029. Duas
   colunas no usuário (`day_starts_at`, `day_ends_at`), com padrão 06:00–22:00, as mesmas 16h
   de antes. O orçamento de cada dia é o tempo real entre os dois horários, com teto de 18h. A
   ocupação continua contada no dia inteiro. A janela não cruza a meia-noite. `GET /me` mostra a
   janela, e `PATCH /me` a altera, julgando o par.

**O trabalho de base está completo.** O que segue é o redesign, quando a semana voltar do
Claude Design com as correções pedidas.
5. ~~Teste automático de contraste dos tokens (decisão 8).~~ ✅ Feito junto com a troca dos
   tokens pela direção Papel do design system (ADR-0026). O teste lê o `tokens.css` como ele é
   entregue; um par novo que as telas passem a usar tem que entrar no `contrast-pairs.json`,
   senão o teste não sabe que ele existe.

O foco da caixa de concluir (decisão 3) é front e espera o descongelamento.

**Uma correção ao que estava escrito na PR 4**, sobre a regra do passado. Duas das três opções
estavam erradas. "Manter e consertar excluindo e recriando" não funcionava, porque recriar com
início no passado esbarra na mesma regra. E "recusar só quando o novo início se afasta mais do
agora" não resolvia o próprio exemplo que motivou a pergunta (corrigir 09:00 para 08:00 é se
afastar do agora). A decisão 1 é a versão que resolve o exemplo.

---

## Auditoria de 2026-10-24 — antes do S8

Uma varredura do código e dos ADRs ao fim do S7, procurando só o que ameaça a integridade
dos dados, a segurança ou as premissas do S8. A autenticação, as restrições do banco, os
travamentos dos caminhos concorrentes e os testes de integração passaram. Saíram dois achados
de gravidade alta, decididos no mesmo dia, e os de gravidade média abaixo, abertos e em ordem.
Nada aqui depende do redesign.

### Alta 1 — um plano só era encontrado por quem já tinha o id — ✅ decidido no mesmo dia (ADR-0050), feito em 2026-10-26

O `job_id` só aparecia na resposta do `POST /ai/plans`, e o `plan_id` só no job. Um reload,
outra aba ou outro aparelho perdiam os dois, e com eles o acompanhamento, a revisão e o
descarte. O 409 de um plano por vez não diz qual é o plano, então a pessoa ficava sem poder
pedir outro até o rascunho expirar, em até 14 dias. O "3 of 5" do S8 também não tinha de onde
ler.

**Decidido:** `GET /ai/plans` e `GET /plans`, paginados e filtráveis por status, com o status
lido, não o gravado; `progress` no plano aprovado, contado no servidor; `plan_id` na tarefa.

### Alta 2 — a semana lê uma página só — ✅ decidido no mesmo dia: a semana pagina; feito em 2026-10-26

`useWeek.ts` pede `/tasks` com `limit=100` e nunca pede a página seguinte. A paginação é por
offset (ADR-0020), e uma página cheia já diz que pode haver mais: quem não perguntava era o
cliente. Numa janela de 8 dias com mais de 100 tarefas, as que passam somem sem aviso, enquanto
a capacidade, lida do servidor, conta todas. Cada commit de plano cria até 12 tarefas de uma
vez, o que aproxima o corte justamente no S8.

**Decidido:** a semana pede o offset seguinte até uma página vir incompleta, sem repetir id.
O ADR-0020 fica como está. A ordem é total, `(start_at, id)`, então nenhuma tarefa cai entre
duas páginas por empate. As páginas são lidas em instantes diferentes, e uma tarefa apagada em
outro aparelho entre duas delas pode esconder outra até o próximo refetch; isso foi aceito.
Mexe num hook de dados com o front congelado: nenhuma tela, componente ou CSS.

### Média, abertos

1. ~~**Um plano cujo último dia terminou segura a vaga até a varredura.**~~ ✅ Feito em
   2026-10-26: pedir um plano, ao modelo ou à mão, grava antes como expirados os planos da
   própria pessoa que já terminaram. Os dos outros continuam com a varredura.
2. ~~**Duas tarefas criadas ao mesmo tempo com a mesma etiqueta nova dão 500.**~~ ✅ Feito em
   2026-10-26: a inserção espera a primeira e, no conflito, não faz nada; as duas tarefas
   ficam com a mesma etiqueta.
3. ~~**Dois itens de checklist adicionados ao mesmo tempo disputam a mesma posição.**~~ ✅ Feito
   em 2026-10-26: toda mudança que numera os itens trava a tarefa antes de lê-los.
4. ~~**`alembic check` não enxerga a expressão de uma CHECK, de uma exclusion constraint nem o
   predicado de um índice parcial.**~~ ✅ Feito em 2026-10-26: um teste compara cada constraint
   e cada índice migrado com o do modelo, pela definição que o próprio PostgreSQL imprime. O
   trigger do `end_at` existe só na migration e segue com os seus testes de comportamento.
5. ~~**Os testes rodam no banco de desenvolvimento.**~~ ✅ Feito em 2026-10-26: os testes de
   integração rodam no `syncaai_test`, que a própria suíte cria e migra; um nome que não
   termine em `_test` é recusado.
6. ~~**Um teste de sobreposição aceita qualquer `IntegrityError`.**~~ ✅ Feito em 2026-10-26:
   ele confere `ex_tasks_no_overlap_per_user` pelo nome.
7. ~~**A semana começa na segunda-feira do navegador** (`mondayOf(new Date())`), não na do fuso
   da pessoa. Em viagem, a tela e `/capacity` podem discordar sobre que semana é esta. É
   front, e espera o descongelamento.~~ ✅ Feito em 2026-11-01: a janela da semana é calculada
   depois do `/me`, com o hoje do fuso da pessoa. O do navegador fica só para o esqueleto
   antes da sessão.
8. ~~**O CLAUDE.md diz que os testes de integração pulam sem banco.**~~ ✅ Feito em
   2026-10-26: sem PostgreSQL a execução para na hora e diz por quê, e o texto diz isso.
9. ~~**Duas cópias do repositório não podem rodar a suíte ao mesmo tempo.** Achado em 2026-11-16:
   um worktree e o checkout principal rodaram o `pytest` juntos, e os dois usam o mesmo
   `syncaai_test`. Os testes da fila exigem a fila vazia, então cada execução derruba a outra
   com falhas que não têm a ver com a mudança: "the queue already has unfinished jobs", um
   NOTIFY a mais em `test_ai_queue.py`, um job que não chega em `test_circuit_breaker.py`.
   Opções: um banco de teste por checkout, com o nome tirado do caminho, ou só registrar que a
   suíte roda uma de cada vez.~~ ✅ Decidido e feito em 2026-11-16: um banco por checkout,
   `syncaai_<resumo do caminho>_test`. O `TEST_DATABASE_URL` continua valendo por cima. Um
   checkout apagado deixa o seu banco para trás, e o `syncaai_test` antigo ficou órfão no
   PostgreSQL de desenvolvimento. Qualquer um deles pode ser apagado à mão: a suíte recria o
   seu.
10. **Um teste da visão de um dia passou do tempo na `main`.** Achado em 2026-11-23, numa
    revisão geral. O CI do merge da PR 170 (`f9de8cf`, 2026-11-22) falhou em
    `tests/day-view.test.tsx`, "keeps the row's focus when pressed between the week's arrival
    and its effects", que passou do limite de 15s. A PR 170 só mexia no servidor, e o run
    seguinte passou sem nenhuma mudança no web entre os dois. O teste entrou no mesmo dia, em
    `ded5710`, com a correção da falha de CI da PR 169. É a única falha nos últimos 100 runs da
    `main`, e um teste que falha às vezes ensina a rodar o CI de novo em vez de ler a falha.
    Falta achar o que ele espera e por que às vezes não chega.

---

## Revisão geral de 2026-12-25 — antes das telas de entrada

Uma leitura do servidor, do web e dos registros, pedida antes de começar as telas de entrar e
de recuperar a senha. Os dois primeiros itens foram provados com uma sonda contra o PostgreSQL,
não lidos no código.

1. **Quem cadastra um endereço antes do dono fica com a senha da conta.** Decisão aberta, e a
   primeira a responder: as telas de entrada desenham este fluxo. Cadastrar de novo um endereço
   ainda não confirmado não muda nada, então a senha que vale é a do primeiro cadastro. Medido:
   um estranho cadastra o endereço, a dona cadastra depois com a senha dela, pede o link de novo
   e confirma. A senha dela é recusada com 401, e a do estranho entra. Sem estranho nenhum, a
   mesma regra prende quem perdeu o email de confirmação e volta outro dia com outra senha: o
   email diz "sign in instead", entrar dá 401, e recuperar a senha não envia nada, porque a conta
   não está confirmada.
   - **A, recomendada:** cadastrar de novo um endereço não confirmado troca a senha e envia um
     link novo, que encerra os anteriores; e recuperar a senha passa a valer para conta não
     confirmada, confirmando o endereço, já que prova a mesma caixa de entrada.
   - **B:** a senha é escolhida só depois do link. Fecha por completo, inclusive para quem
     confirma um cadastro que não pediu, e pede redesenhar o cadastro de `sign-in.dc.html`.
   - **C:** deixar como está e registrar como aceito.
2. ✅ **O tempo do cadastro dizia se o endereço já tinha conta.** Feito em 2026-12-25: a senha só
   era transformada em hash para um endereço novo, 115 ms contra 8. Agora o hash vem antes da
   busca, e a diferença que sobra, uns 10 ms, é a de gravar a conta.
3. ✅ **Dois cadastros simultâneos do mesmo endereço davam 500.** Feito em 2026-12-25: o segundo
   espera o primeiro e recebe a mesma resposta de um endereço já cadastrado.
4. **O envio do email dentro do pedido.** Recuperar a senha e reenviar o link só enviam quando há
   conta. No log isso não custa nada; com um provedor é uma chamada de rede, e o tempo volta a
   responder o que o corpo esconde. Junto com o provedor, o envio vai para uma fila, como o
   ADR-0018 já previa em "To revisit". No mesmo dia, `mail_backend=console` passa a ser recusado
   em produção: ele escreveria os links no log e não entregaria nenhum.
5. **Aprovar um plano num celular pela rede local falha.** O `crypto.randomUUID` que faz a chave
   do commit só existe em HTTPS ou em `localhost`, então a conferência num celular de verdade
   precisa de um endereço com HTTPS. É também o jeito mais seguro: os alertas do Vite de
   2026-12 só valem para quem expõe o servidor de desenvolvimento na rede.

---

## Rodada 1 — o que estava errado

### 1.1 O link de verificação não abria nada — ✅ concluído

O email mandava `/verify?token=...` e a aplicação não tinha rota `/verify`, então o token na
URL nunca era lido. A tela passou a ler `?token=` de `window.location.search` no boot e
confirmar sozinha, e a barra de endereço é limpa antes da primeira requisição.

### 1.2 A lista e a contagem discordavam sobre em que dia a tarefa está — ✅ concluído

`occupied_minutes` é o que cai no dia; `task_count` é o que **começa** nele. Os dois discordam
de propósito sobre uma tarefa que atravessa a meia-noite. O join alargou para
`end_at > window_start OR start_at >= window_start`, o cliente busca desde o dia anterior, e
`carried.ts` monta o que cada dia herda.

**A metade visual entrou na PR 2 do item 2:** a faixa herdada na coluna que recebe — nomeando
a tarefa, de onde veio, quando acaba e quanto do dia ela toma, sem verbo nenhum — e o `+1` com
a divisão na linha que a possui. A faixa carrega um rodapé dizendo que esses minutos **já
estão** na figura do topo, porque sem ele ela lê como soma e quem soma duas vezes erra para o
lado que superlota.

Uma contradição foi junto: um dia que só herda minutos não tem tarefa própria, então ele
anunciava dia vazio logo abaixo de um cabeçalho reportando quatro horas reservadas.

### 1.3 O caminho logado não tem teste de integração — ✅ concluído

Registrar → ler o token do `RecordingMailer` → verificar → entrar como `web` → renovar usando
**só o cookie** → `/me`. Está em `tests/test_signed_in_path.py`, e é o único teste da suíte em
que nada entre a requisição HTTP e o PostgreSQL é dublê — só os dois rate limiters, porque os
contadores são linhas que sobrevivem ao teste e o teto de cinco registros por hora derrubaria
a sexta execução da suíte dentro da mesma hora.

Três asserções guardam a principal: sem o cookie a renovação dá 401 (senão o passo passaria
com qualquer outra credencial que o cliente carregasse por acaso), entrar antes de confirmar dá
403, e o token de confirmação não pode ser gasto duas vezes — esta última é a que pegaria uma
rota que esqueceu o `commit`, porque contra repositório falso ela passa de graça.

**O que isso mudou de fato:** `verification_tokens` foi de 64% para 100% de cobertura,
`repositories/users` de 86% para 100%, e o total de 96,43% para 97,45%. Os `integration`
passaram de 40 para 44 — o número está no `CLAUDE.md` e foi atualizado junto.

---

## Item 2 — as três telas, contra `docs/design/`

O maior pedaço aberto, e ele carrega quase inteiras as rodadas 2 e 3 abaixo. O
`docs/design/README.md` registra o que foi decidido em cada uma e por quê; o que segue é o que
ainda precisa existir em código.

**Dividido em oito PRs em 2026-09-02**, nesta ordem. Cada uma deixa a aplicação funcionando e
nenhuma existe só para a seguinte fazer sentido. As duas últimas não dependem de nenhuma
anterior e podem entrar em qualquer ponto.

| # | O que | Depende de | Back-end |
|---|---|---|---|
| 1 | ✅ O cabeçalho do dia, invertido: reservado grande, `3h free of 16h` embaixo, tique do orçamento, hoje marcado, `this week`/`T` | — | não |
| 2 | ✅ A faixa herdada, o `+1` e a linha de split — fecha a metade visual do 1.2 | — | não |
| 3 | ✅ A caixa sai do conjunto e vira permanente; a linha vira grupo que abre; a linha de conclusão | — | não |
| 4 | ✅ Verbos `edit` e `note` | 3 | não |
| 5 | ✅ Verbos `move` e `delete` com undo — o undo é recriação, só onde ela é fiel ([ADR-0025](adr/0025-undo-is-a-recreate.md)) | 3 | não |
| 6 | ✅ A oferta de mover, do dia pesado — feita na terceira rodada ([ADR-0054](adr/0054-the-heavy-day-offer-picks-its-task-by-arithmetic.md)) | 5 | não |
| 7 | ⏸ Confirmar endereço, três estados — pausada até a terceira rodada de design | — | não |
| 8 | ⏸ Configurações — endereço, fuso, sair — pausada até a terceira rodada de design | — | `PATCH /me` |

**O 409 que nomeia a tarefa não é pré-requisito de nada disto.** A rodada 2 o registra como
bloqueio para "mover, encurtar ou substituir", e a leitura do design desfez isso: o painel de
mover calcula a disponibilidade no cliente, com as tarefas que a tela já tem, e o edit mostra
a frase do servidor no conflito. Nenhuma das três telas precisa desse dado. Ele continua
valendo por si — só não bloqueia o item 2.

### Aberto pela PR 3 — gatilho mudado em 2026-10-22: **quando todas as telas estiverem prontas e definitivas** (decisão 4)

**Quantas paradas de tabulação uma semana tem.** A PR 3 tirou o `role="group"` com
`tabIndex` e `aria-expanded` da linha, porque o `eslint-plugin-jsx-a11y` mostrou que `group`
não suporta `aria-expanded` — o estado aberto estava sendo anunciado para ninguém. No lugar
entraram dois botões de verdade, a caixa e o título. Correto, e custa **duas paradas por
linha** onde o desenho previa uma.

Com 31 tarefas numa semana cheia isso é ordem de 60 paradas para atravessar a tela, e as PRs
4 a 6 acrescentam cinco verbos e um painel dentro de cada linha aberta.

**Por que esperar a PR 6 e não decidir agora:** hoje não dá para medir. Com dois controles por
linha e nada aberto, a conta é aritmética; com os cinco verbos, o painel de mover e o de
edição existindo, dá para pegar o teclado e atravessar uma semana de verdade. Decisão tomada
antes disso é palpite sobre o próprio palpite.

**A resposta provável não é mexer na linha — é o padrão `grid` da ARIA.** Coluna do dia como
`grid`, linha como `row`, controles como `gridcell`; **uma** parada de tabulação para a semana
inteira e as setas navegando dentro dela. Isso muda a navegação da tela toda, não a estrutura
de uma linha, e o `docs/design/` não especificou navegação por teclado além das teclas de
atalho — então **é pergunta nova, não implementação faltando**. Provavelmente merece ADR
próprio, porque decide como a semana inteira é percorrida.

**Respondido em 2026-10-28 pelo ADR-0053.** A terceira rodada desenhou a resposta provável: a
semana é um `grid` com uma parada de Tab só. Cada dia é uma `row` desenhada como coluna, e a
própria linha da tarefa é a disclosure, agora como `gridcell`, que aceita `aria-expanded`.

### Aberto pela PR 5 — decidido em 2026-10-22: não oferecer (decisão 2)

**Mover uma tarefa já concluída.** A PR 5 não oferece o verbo numa linha concluída. Concluir
cedo encurta o `end_at` para o momento da conclusão (ADR-0022); movida para um dia depois desse
momento, a tarefa ganha um intervalo vazio — parece mudar de lugar e não ocupa nada, e o
plano-contra-real que o S6 vai ler deixa de significar alguma coisa. As opções:

- **Manter como está:** concluída não se move. Corrigir o dia de uma tarefa já feita vira editar
  o horário, que esbarra na regra do passado (acima).
- **Mover só para antes do `completed_at`**, onde o intervalo continua de pé. Exige o cliente
  saber disso e o servidor concordar, e o caso é raro.
- **Permitir e aceitar o intervalo vazio**, tratando a concluída como registro e não como
  reserva. Muda o que o `end_at` significa para o S6.

### Achados da PR 5

- **Toda escrita recarrega a semana inteira pelo esqueleto.** O `refetch` muda a janela, o
  status volta a `loading`, e o `WeekScreen` troca a tela toda pelo `WeekSkeleton` até a resposta
  chegar — então o elemento focado some, em qualquer verbo. A PR 5 devolve o foco depois da
  recarga para `edit`, `note`, `move`, excluir e desfazer. **A caixa de concluir, o verbo mais
  usado, continua perdendo o foco.** Consertar de vez pede manter a semana anterior na tela
  enquanto a nova chega, o que esbarra de propósito no `WeekUnreachable`, que prefere não mostrar
  número velho. É decisão, não detalhe.

  **Resolvido em 2026-10-27.** A terceira rodada decidiu (item 29): a linha fica onde está, diz
  "saving…" com `aria-busy`, e os números mudam só quando o servidor responde. A semana
  anterior fica na tela durante a recarga, e o `WeekUnreachable` continua valendo quando a
  recarga falha, então número velho segue sem aparecer como se fosse atual.
- **A oferta do dia pesado sugere dia que já passou.** Numa quarta, a sexta estourada dizia
  "Mon has 16h free". O `lightestDay` do `load.ts` não olha o relógio. É a PR 6, que vai
  transformar a frase em botão — e um botão para mover algo para segunda-feira passada seria
  recusado pelo servidor.

  **Resolvido em 2026-11-01 (ADR-0054):** a oferta só considera os dias depois de hoje.
- **Região viva inserida já com texto.** O aviso `deleted · título` é `role="status"` e
  `aria-live="polite"`, e nasce junto com o texto, porque a semana inteira é remontada depois da
  recarga. Leitores de tela anunciam esse caso de forma inconsistente. O jsdom confirma o papel e
  o texto, não o que um leitor fala: falta uma passada com NVDA ou VoiceOver.

  **A causa saiu em 2026-10-27:** a região de status agora é uma só, fica na página vazia desde o
  início e não é remontada (ADR-0052). A passada com leitor de tela continua faltando.
- **O brief dizia que o projeto não usa `autoFocus`.** Usa: o `NewTaskForm` foca o título ao
  abrir, com o `eslint-disable` justificado. A convenção de foco programático que existe é a do
  `WeekScreen` — focar o título da linha pelo id —, e foi essa que a PR 5 seguiu.

### Aberto pela PR 4 — decidido em 2026-10-22: correção limitada a 24h (decisão 1) — ✅ ADR-0027

**O que a regra do passado deveria recusar.** Hoje `_refuse_the_past` recusa qualquer
`start_at` no passado, tanto ao criar quanto ao atualizar. A PR 4 contornou o efeito colateral
mandando só o que mudou, o que é o certo por outras razões — mas não tocou na regra, e ela
ainda tem uma consequência: **um horário digitado errado numa tarefa que já começou não tem
conserto**. Corrigir `09:00` para `08:00` numa tarefa das nove desta manhã é recusado, porque
oito da manhã de hoje já passou.

As opções, e nenhuma foi escolhida:

- **Recusar *agendar para* o passado, não *ter* início no passado.** Na atualização, comparar
  o `start_at` novo com o antigo e recusar só quando ele se afasta mais do agora do que já
  estava. Permite corrigir, continua impedindo criar tarefa retroativa.
- **Recusar só na criação.** Mais simples: `update` para de chamar a regra. Abre registro
  retroativo por edição, que o ADR-0012 recusou de propósito na criação.
- **Manter como está** e aceitar que horário errado em tarefa começada se conserta excluindo e
  recriando — o que a PR 5 vai tornar possível, e que perde a nota, a checklist e o id.

O ADR-0012 registra a regra 1 como "recusada na camada de serviço" e diz que a variante
"permitir quando já concluída" supersede aquele registro se o registro retroativo fizer falta.
Esta é a mesma discussão chegando por outra porta.

### Aberto pela PR 3 — decidido em 2026-10-22: voltar a mostrar o número, o tempo real decorrido (decisão 7)

**Marcar uma tarefa antiga.** A caixa permanente tornou isso um clique: esquece a tarefa de
segunda, marca na quarta. Medido literalmente, a linha diz `done 22:22 · 56h22 of 2h30 ·
+53h52` — verdade sobre o relógio, mentira sobre o trabalho, justamente na linha de onde o S6
vai ler plano-contra-real. O design não alcança esse caso porque calcula em minutos desde a
meia-noite e dá uma volta só.

A PR 3 **derruba a comparação** passado um dia e deixa só data e hora, porque o que uma marca
tardia registra é quando alguém lembrou. O limite de um dia é o que o schema já usa. As
alternativas, se você preferir outra: limitar o número em vez de escondê-lo, seguir o design
ao pé da letra e aceitar um número plausível e errado, ou recusar a marcação fora da janela.

### Decisões tomadas na divisão

- **Undo depois de excluir: apaga já, e o undo recria com `POST`.** A alternativa era
  otimista — sumir da tela e só mandar o `DELETE` quando a janela de 9s fechasse —, e ela tem
  uma falha pior: a exclusion constraint continua segurando o horário durante a janela
  inteira, então quem exclui **para liberar o horário** toma 409 contra uma tarefa que a tela
  já disse que sumiu. Esse é o caso de uso comum de excluir, não um caso de borda. O custo
  aceito de recriar é outro: id novo, e o undo pode falhar se o horário foi tomado no meio.
- **Link de confirmação: um estado só.** O estado ao vivo do `confirm-address.html` separa
  "já usado" de "expirado", e a API não separa de propósito (ADR-0019). O próprio design se
  contradiz — o terceiro card do 7b junta os dois. Vale o card: separar exigiria a API
  distinguir e um ADR emendando o 0019, para ganhar uma frase.
- **Checklist segue pendente** e mantém o verbo `list` fora dos oito. A decisão de API não
  mudou: itens dentro do `PATCH` da tarefa, ou recurso próprio em `/tasks/{id}/items`.

### A semana no desktop da terceira rodada — revisada em 2026-10-22

O Claude Design entregou a semana no desktop sobre o Papel, e a revisão está no brief local
(`docs/design-brief-3-passo-2.md`). Duas escolhas da tela mudam comportamento, e foram
decididas:

- **A oferta do dia pesado passa a escolher a tarefa.** A regra é aritmética: a menor tarefa
  ainda não começada que, sozinha, tira o dia do excesso, levada para o dia mais leve depois de
  hoje. Ela vale até o S6, quando a escolha passa para a IA, a quem o ADR-0022 a tinha
  reservado. A regra vira ADR quando a tela for implementada.

  **Revisto em 2026-11-01, no ADR-0054:** a aritmética fica de vez. O S6 construiu a UC2, o
  plano inteiro, e o ADR-0002 não tem caso de uso que escolha uma tarefa para mover. A oferta
  aparece também nas semanas seguintes, não só na atual.
- **Concluir continua sendo Espaço, e a legenda de atalhos continua visível.** A tela tinha
  trocado para X e escondido a legenda, o que deixava os atalhos invisíveis para quem não usa
  leitor de tela. Entra a tecla C, que abre a checklist.

Dois pontos voltaram para correção. A escada de carga: a tela a recalculava com limites
próprios (12h, 14h, 16h), em vez de usar o `load` do servidor. E o criar tarefa, que faltava.

### A ordem da terceira rodada — revista em 2026-10-26

O inventário da rodada foi escrito antes do S6 e do S7, e dizia que a IA só encosta na tela pela
oferta do dia pesado. Deixou de ser verdade: o S8 precisa do card de revisão do plano, do
acompanhamento do pedido, do plano escrito à mão, do "3 of 5 preparations done" e dos estados de
erro (falhou, modelo fora, teto atingido, limite de pedidos). Nenhum passo da rodada os
desenhava, então o redesign terminaria com o S8 ainda bloqueado. **Decidido: um passo próprio,
logo depois do celular**, porque é o que destrava o S8 mais cedo. A ordem passa a ser:

1. ✅ O design system, direção Papel (ADR-0026).
2. ✅ A semana no desktop — as correções entraram na terceira volta, em 2026-10-27: criar
   tarefa com a tecla N, concluir com Espaço, a legenda que recolhe. Conferida a 1280px.
3. ✅ A semana no celular, como visão de um dia, e a faixa entre ele e o desktop — corrigida na
   mesma volta: o cabeçalho quebra com o texto a 200%, e as células da semana de relance têm
   44,8px a 320px. Conferida em 64 medições.
4. ✅ **As telas do plano, para o S8** — entregues em 2026-10-27. Todas as frases batem com as
   do servidor, e os números batem com a semana. Conferidas em 136 medições.
5. ✅ Configurações, que ganharam dois campos depois do inventário: dias de folga e duração
   preferida de bloco (ADR-0032), além do tema e da janela do dia útil. Entregues em
   2026-10-27; conferidas em 78 medições. A janela, as folgas e o bloco salvam juntos, porque o
   `PATCH /me` grava tudo ou nada.
6. ✅ Entrar, recuperar a senha e confirmar endereço. A recuperação entrou em 2026-10-27, com o
   ADR-0051; entrar com o Google ficou fora da rodada. Entregues no mesmo dia e conferidas em
   130 medições. As respostas iguais do ADR-0019 saem idênticas também no desenho, e nenhum
   campo recebe foco ao carregar.

**A rodada está completa.** As seis telas voltaram e foram conferidas fora da ferramenta. O
front-end abriu em 2026-10-27 com o ADR-0052, que supera o ADR-0024 e põe as cinco telas em
`docs/design/` como especificação.

Dois defeitos menores ficaram para a implementação, porque são de quebra de linha e não pedem
outra volta de design. Os dois só aparecem com o texto a 200%:

- ~~a linha de conclusão tardia passa da borda no celular a 320, 375 e 667px;~~ ✅ Feito em
  2026-11-21: é a frase única do desktop, que quebra em qualquer espaço. Conferida a 320, 375,
  667, 768 e 1099px com o texto a 200%;
- ~~o seletor de dia, ao editar um passo do plano, passa da borda a 320px.~~ ✅ Feito em
  2026-11-22: o campo do dia é um item de flex, que por padrão não fica mais estreito que o
  conteúdo, e o conteúdo de um select é a opção mais longa ("Sat 28 Nov (day off)"). Com
  `min-width: 0`, o select ocupa o que sobra e corta a opção. Conferido a 320, 375 e 768px com
  o texto a 200%; sem a regra, a página rola de lado a 320px.

A implementação achou um terceiro em 2026-10-29, conferindo o diálogo de nova tarefa: na semana
a 1100px, com o texto a 200%, o nome do dia quebra no meio da palavra ("Monda" / "y"). A coluna
tem 155px e o título aceita quebra em qualquer ponto, o que o mantém dentro da célula mas não
legível. Fica para o passo da faixa entre 640 e 1099px, que já mexe na largura das colunas. O
painel de checklist, conferido no mesmo dia, mostra o mesmo nos rótulos dos itens ("Outl" /
"ine"): a alça, a caixa e o × levam 72px dos 123 que a linha tem. A oferta do dia pesado, em
2026-11-01, também ("Earl" / "y").

**Decidido em 2026-11-01: hifenizar.** As outras opções eram colunas que crescem com o texto,
com a semana rolando de lado a 200%, e deixar como estava. A coluna continua com 155px:
- Os nomes dos dias levam hífens opcionais nas sílabas ("Wed-nes-day"), que todo navegador
  respeita.
- Títulos, tags, rótulos e botões levam `hyphens: auto`, que depende do dicionário do
  navegador. Firefox e Safari trazem o seu, e o Chrome o baixa à parte. Sem ele, como no
  navegador embutido do app, a quebra em qualquer ponto continua valendo.

### A visão de um dia abaixo de 1100px — começada em 2026-11-17

O `day-phone.dc.html` entra em seis PRs, cada uma deixando a tela de pé:

1. ✅ Um dia na tela abaixo de 1100px, a semana de relance (faixa de sete células abaixo de
   640px, coluna de sete linhas a partir dali), a barra entre os dias embaixo e o aviso
   empilhado acima dela.
2. ✅ O cabeçalho das duas faixas: Today, `‹ intervalo ›`, "go to date" como folha, a frase do
   fuso.
3. ✅ O cabeçalho do dia e as linhas como desenhados, e a linha de conclusão tardia que não
   quebra a 200%. O dia virou lista nas duas faixas (ADR-0056).
4. ✅ A linha aberta no toque: reordenar a checklist com ↑ ↓ ✕, mover como lista, confirmar
   exclusão, nota.
5. ✅ Nova tarefa e editar como folha inteira, com Save em cima.
6. ✅ Avisos que levam a outro dia ("Go to Sat"), o deslizar como atalho de toque.

**O passo está completo em 2026-11-22.** Abaixo de 1100px o dia é o do desenho, e a semana a
partir de 1100px não mudou.

**Três perguntas abertas pela leitura do desenho — decididas em 2026-11-17**, as três como
recomendado:

- **O vocabulário: um só.** O desenho do celular escreve "reserved", "Edit", "1 of 3 ticked" e
  "Delete for good"; o do desktop, já implementado, "booked", "edit", "1/3 checked" e "delete
  for good". Seguir cada desenho ao pé da letra faria a mesma tarefa trocar de palavra entre
  1099 e 1100px. Onde os dois nomeiam a mesma coisa, vale a palavra do desktop, maiúsculas
  incluídas; o que só existe no celular usa as palavras dele. Está em "Where the code departs
  from the drawings", no `docs/design/README.md`.
- **Lista, não grid, abaixo de 1100px.** O desenho usa a mesma lista nas duas faixas; o
  ADR-0053 dizia que o grid valia também para o dia ao lado da semana. Um grid de um dia não
  tem para onde as setas ← → irem, e na PR 1, com um dia só no grid, elas não fazem nada. A
  lista entra na PR 3, com um ADR emendando o 0053.
- **Teclado abaixo de 1100px sem toque**, como num desktop com zoom de 200%: ficam as teclas
  que ainda fazem sentido numa lista, e a legenda mostra só essas. Vai no mesmo ADR e na mesma
  PR.

**Falta conferir num celular de verdade (achado em 2026-11-21, na PR 5).** O desenho diz que o
teclado cobre a parte de baixo da folha, que o Save continua à vista e que o campo em uso
rola até logo acima do teclado. Nada disso aparece num navegador de desktop com a largura
emulada, porque não há teclado virtual. E os campos usam `--text-3`, 15px: o Safari do iPhone
amplia a página ao focar um campo com fonte abaixo de 16px, o que tiraria a barra de vista.
Quem confere: um iPhone e um Android abrindo "+ new task" e editando uma tarefa. Os mesmos
aparelhos conferem o deslizar da PR 6, que no navegador foi disparado por eventos de toque
sintéticos: que um dedo de verdade troca de dia, que a rolagem não é tomada por ele e que a
pinça continua ampliando.

### Aberto pela conferência dos passos 4 e 6 — antes da implementação

As telas mostraram três problemas que são do servidor, não do desenho:

- ~~**O motivo de um passo descartado por depender de um posterior fala com o modelo, não com a
  pessoa.** O validador escreve "it depends on items[6], which does not come before it", para a
  mensagem de reparo, e o rascunho guarda o mesmo texto. A revisão mostraria `items[6]` a quem
  só vê "step 7". Os outros motivos servem às duas leituras.~~ ✅ Feito em 2026-11-16
  (ADR-0055): cada motivo é escrito duas vezes, e o rascunho guarda a frase da pessoa, "It
  depends on a step that does not come before it." Os outros não serviam às duas leituras: o
  `link 0` também contava do zero, e o desenho mostra todos como frase, com maiúscula e ponto.
- ~~**Um link de reset inválido responde com a frase do link de confirmação:** "That confirmation
  link is not valid. Request a new one." Os dois links compartilham o erro; a frase tem que ser
  a de cada um. O brief do passo 6 já pede "That link to set a new password is not valid.
  Request a new one."~~ ✅ Feito em 2026-11-13: o status continua um só, 400, e cada link
  responde com a sua frase.
- ~~**O e-mail de confirmação não traz o código que o modo "I have a code" pede.** O token está só
  dentro da URL. O modo já existe no app atual, e quem abre o e-mail em outro aparelho não tem
  como usá-lo sem tirar o token da URL na mão. O desenho do passo 6 diz "The email also has a
  code under the link", e é o e-mail que tem que passar a dizer isso.~~ ✅ Feito em 2026-11-14:
  o e-mail repete o token numa linha própria, embaixo do link, e diz que os dois são a mesma
  chave.

E uma pergunta para a implementação: o botão "Plan · 3 of 5" mostra o progresso de qual plano
quando há mais de um aprovado.

**Decidido em 2026-10-28:**
- **O código do e-mail é o próprio token.** O e-mail repete, embaixo do link, o token que já está
  na URL, para copiar e colar no modo "I have a code" (o desenho diz "Copy it here" e aceita 128
  caracteres). Nenhuma mudança na API nem no ADR-0019. Um código curto e digitável pediria
  migração, limite de tentativas no `/verify` e um ADR emendando o 0019.
- **"Plan · 3 of 5" conta o plano aprovado mais recente que ainda tem tarefas em aberto.** Os
  outros ficam na lista de planos (ADR-0050). Somar todos misturaria planos que a pessoa vê
  separados; seguir a semana na tela mudaria o número a cada navegação.

**Aberto em 2026-11-16, para o S8: como a revisão numera os passos.** A API guarda a posição de
cada passo na resposta do modelo, com buracos onde um foi descartado. O `plan.dc.html` numera
os mantidos pela ordem na tela e os descartados pela posição na resposta. Com um descarte no
meio, a tela teria um "step 4" mantido e um "Step 4" descartado. O exemplo do desenho não
mostra isso, porque os três descartes dele são os últimos. É por isso que nenhum motivo cita
passo por número (ADR-0055). ✅ Decidido em 2026-11-22, em "As telas do plano", abaixo.

### As telas do plano — começadas em 2026-11-22

O `plan.dc.html` entra em seis PRs, cada uma deixando a tela de pé:

1. ✅ O que a tela lê e a API não dava (ADR-0058), e o pedido que nenhum worker vai pegar lido
   como falho (ADR-0057). Só servidor. A frase sob cada passo sem horário veio depois, numa
   PR só de servidor antes da 2 (ADR-0059).
2. ✅ O botão Plan e a revisão, só leitura, com Approve e Discard: a vista inteira abaixo de
   1640px, o painel de 440px a partir dali, os passos propostos tracejados na semana. O desenho
   abria o painel a partir de 1100px; a medida está abaixo.
3. ✅ Pedir e esperar: o formulário, as recusas com a hora do `Retry-After`, o polling, as três
   falhas e o aviso de "ready" que fica até a pessoa agir ou fechá-lo. O "Write it myself", que
   o desenho põe ao lado de "Make a plan", nas recusas e na falha, entra com a PR 5.
4. ✅ Editar na revisão: dar horário, editar, remover, mandar para a semana seguinte, acrescentar
   um passo. Com o seletor de dia que passa da borda a 320px com o texto a 200%.
5. ✅ Escrever à mão: o "Write it myself" ao lado de "Make a plan", nas recusas que poupam o
   modelo, na falha e no plano fechado. O plano existe só na tela até o primeiro Add, que o
   cria com o nome e o passo.
6. ✅ O progresso: "Plan · 3 of 5", a página do plano e a etiqueta na linha da tarefa. Fecha o
   ROADMAP, o `CLAUDE.md` e o README do design.

**As telas do plano estão completas em 2026-11-23.** O que o `plan.dc.html` desenha está na
tela, com os desvios registrados em "Where the code departs from the drawings". O S8 continua
aberto: faltam as configurações e entrar.

**Seis perguntas abertas pela leitura do desenho — decididas em 2026-11-22**, todas como
recomendado:

- **A numeração.** Os passos mantidos são numerados de 1 a n pela ordem na tela; os
  descartados aparecem só pelo título. O desenho numera os descartados pela posição na
  resposta, e isso colide não só com um descarte no meio: um passo acrescentado à mão recebe a
  posição seguinte à do último mantido, que pode ser a de um descartado. "after step N", a
  recusa do commit e "Removed step 3" contam do mesmo jeito. Depois de aprovada, a tarefa diz
  "from your plan", sem número: ela guarda só o `plan_id`, e o número pediria uma coluna e uma
  migration.
- **O ROADMAP.** "To plan" na Captura rápida e o `⌘K` foram riscados como superados pelo
  ADR-0052. A autenticação fica no S8, na ordem do ADR-0052, com as configurações como item.
- **Reload e polling.** O botão acha o pedido no servidor (`GET /ai/plans` com
  `status=queued&status=running&limit=1`, e `GET /plans?status=pending&limit=1`); nada fica no
  navegador, que o lint do ADR-0021 proíbe. O polling começa em 2s, multiplica por 1,5 até
  30s, pausa com a aba escondida e para quando o pedido termina, a sessão sai ou a tela fecha.
  Sem worker o pedido nunca terminava, e o servidor passou a lê-lo como falho (ADR-0057).
- **O que já estava decidido continua:** o "3 of 5" de 2026-10-28, e o seletor de dia, que é
  corrigido na PR 4.
- **Desfazer a remoção de um passo.** A API não restaura um passo apagado: o `POST` de um
  passo não recebe links, pré-requisitos nem horário. O passo some na hora e o `DELETE` só vai
  quando o aviso de nove segundos acaba, ou antes de Approve, Discard e de sair da tela. Fechar
  a aba nesse tempo mantém o passo, o lado seguro.
- **"What it's for" no plano à mão.** A API pede o nome ao criar o plano e não o renomeia. O
  rascunho vazio existe só na tela até o primeiro Add, que cria o plano e o passo; daí em
  diante o nome é texto, como o "You asked".

**Uma sétima, aberta ao construir a revisão — decidida em 2026-11-22:** a frase sob cada passo
sem horário vem do servidor. O scheduler a escrevia e ninguém a guardava, e o
`not_this_week` junta o passo que não cabe antes de domingo e o que vai junto com outro. A
leitura do plano passou a derivá-la do plano como está (ADR-0059), em vez de a tela
escrever as frases uma segunda vez.

Três desvios do desenho que não pediram decisão vão para "Where the code departs from the
drawings" com a PR que os implementa: os minutos de um passo seguem o servidor, de 1 a 1440
para o que a pessoa escreve (ADR-0032, ADR-0037), e não de 15 ao bloco; um passo escrito à mão
não tem "after step N", porque não tem pré-requisito (ADR-0047); e o "9 came back" sai, porque
nenhuma linha guarda quantos passos a resposta trouxe.

**Medido na PR 2 e decidido em 2026-11-22: o painel só abre onde a semana inteira cabe.**
Com as colunas divididas como no desenho, cada uma fica com 101px a 1280px e 76px a 1100px. A
1100px o cabeçalho do domingo já transborda com o texto a 100%; com o texto a 200%, o de
qualquer dia transborda abaixo de uns 1640px. As sete colunas no piso de 155px, o vão e o
painel pedem 1617px, mais a barra de rolagem (15px no Chrome do Windows), e o painel abre a
partir de 1640px. Abaixo disso a revisão ocupa a tela, como abaixo de 1100px. As outras opções
eram manter o piso com a semana rolando de lado ao lado do painel, e o desenho como está. A
razão é do Gabriel: todos os dias sempre na tela, para que uma alteração da IA nunca fique num
dia fora da vista. Daqui em diante, o princípio vale para a tela do plano.

**Para o Gabriel decidir depois:** o mesmo princípio alcança a rolagem que já existe sem o
painel. Entre 1100 e uns 1180px a semana rola de lado dentro de si, para manter o piso de
155px (2026-11-01), e um dia pode ficar fora da vista. Ficou fora da PR 2.

**Achado na PR 3:** cruzar 1100px com a tela do plano aberta remonta a revisão, porque a
semana e o dia são árvores diferentes. Um pedido escrito e ainda não enviado se perde, assim
como o formulário aberto a partir de uma falha. Só acontece redimensionando a janela, já que
um tablet girando entre 768 e 1024px não cruza 1100. Ficou como está.

**Achado na PR 5:** "Ask for it again" e "Ask for a new plan" abrem o formulário com 14 dias,
e não com os dias do pedido que falhou ou do plano fechado; só o texto volta. O "Write it
myself" ao lado deles usa os dias pedidos. ✅ Decidido em 2026-11-23, nas palavras do Gabriel,
"devolve os dias do pedido também": o formulário volta com o texto e com os dias, que a
leitura do pedido traz desde a PR 170. Feito numa PR pequena depois da 6.

### As configurações — começadas em 2026-11-23

O `settings.dc.html` entra em seis PRs, cada uma deixando a tela de pé:

0. ✅ O que a tela lê e a API não dava (ADR-0060): a recusa do `PATCH /me` nomeia os campos, e
   o `GET /capacity` mede a semana contra uma janela ainda não salva. Só servidor.
1. ✅ A página e sair: `/settings`, Settings no Menu, "‹ Back to the week" e Esc voltando ao dia
   de onde se saiu, a conta, e Sign out na página e no Menu, com a página "You’re signed out
   of this browser". O Menu fica aberto enquanto sai, para "Signing out…" e a falha terem onde
   ser ditos.
2. O tema: System, Light e Dark, aplicado ao tocar. O `<html>` deixa de ser `dark` fixo e
   passa a seguir o sistema (decisão 8 de 2026-10-22).
3. O dia útil, as folgas e o bloco num só Save, com a recusa sob o campo.
4. A semana com a janela nova, antes do Save: "16h → 14h" e "Becomes heavy" no dia que sobe.
5. A senha. Fecha o ROADMAP, o `CLAUDE.md` e o README do design.

**Sete perguntas abertas pela leitura do desenho — decididas em 2026-11-23**, todas como
recomendado:

- **Onde o tema fica guardado.** No `localStorage`, numa chave e num módulo só; a exceção do
  lint vale só para esse arquivo, e um script curto no `index.html` aplica o tema antes da
  primeira pintura. O tema não é credencial, e é o que o ADR-0021 protege. Entra com a PR 2,
  num ADR que emenda a ação 5 do 0021. As alternativas: um cookie, que contorna a regra e vai
  ao servidor em todo pedido; o servidor, contra o "This device" do desenho e piscando a cada
  carga até o `/me` responder; só a memória, que volta a System a cada reload.
- **A semana depois de uma mudança.** Medida pelo servidor contra a janela digitada
  (ADR-0060). Calcular na tela quebraria a regra do `load.ts` e erraria uma hora no dia da
  troca de horário. Sem o "depois", o efeito só apareceria depois de feito.
- **A recusa no campo certo.** O servidor nomeia os campos (ADR-0060), em vez de a tela
  reconhecer a frase.
- **O texto da troca de senha.** "every other device is signed out within 30 minutes" e "an
  email about it is on its way to …", em vez de "is signed out" e "went to". O access token
  dos outros aparelhos vale até 30 minutos (ADR-0051), e o e-mail pode falhar sem desfazer a
  troca (ADR-0018). O desenho prometia mais do que o servidor faz.
- **Sair espera o servidor.** "Signing out…" até o 204; se o pedido falha, a pessoa continua
  dentro e a tela diz que não conseguiu sair. Hoje sair é otimista, e o defeito abaixo faz a
  página "You’re signed out of this browser" mentir.
- **A página vive dentro do `WeekScreen`,** como a revisão do plano no lugar da semana. A
  semana guarda a semana e o dia, e o foco volta ao dia de onde se saiu, como o desenho pede.
  A alternativa era pôr a posição da semana na URL, uma decisão à parte.
- **As horas são o campo de 24h da edição de tarefa,** e não o `type="time"` nativo. O nativo
  mostra "07:00 AM" num navegador em inglês dos EUA, contra as 24h da tela inteira. Ele perde
  a roda de seleção no toque.

**Quatro desvios que não pediram decisão**, para "Where the code departs from the drawings"
com a PR que os faz:
- o `PATCH` leva só o que mudou;
- o bloco aceita só algarismos, e vazio vai como 0, para que quem responda seja a frase do
  servidor;
- sair da página com mudanças não salvas as descarta, como no desenho, que não avisa;
- "Type your current password." e "At least 8 characters." são conferidos no Save, como
  desenhado, e o servidor continua conferindo.

**Achados ao ler o código, corrigidos nas PRs que tocam neles:**
- **Sair pode não sair.** Se o `POST /auth/logout` não chega ao servidor, o cliente esquece o
  token, mas o cookie HttpOnly fica, e o próximo reload entra de novo. ✅ Corrigido na PR 1: o
  token só é esquecido depois do 204.
- **A troca de senha não renova a sessão.** O `client.ts` trata todo 401 sob `/auth/` como
  resposta e não renova a sessão, e o `/auth/change-password` exige o bearer. Com 30 minutos
  na página, a troca falha com "Not authenticated." em vez de renovar e repetir. A exceção
  passa a valer só para o `/auth/login`, na PR 5.

---

## Rodada 2 — os verbos que faltam

A API sabe fazer oito coisas. A tela oferece três.

**Conferido em 2026-11-23: a tela oferece as oito.** Editar, excluir, a nota e a checklist
entraram na linha aberta entre 2026-10-21 e 2026-10-29, e a etiqueta sugere as existentes e
avisa quando é nova desde 2026-10-28. A tabela abaixo é o retrato de antes. Das duas que
pediam servidor, só o conflito com saídas segue aberto.

| Ação | API | Tela | Precisa de back-end? |
|---|---|---|---|
| Criar tarefa | `POST /tasks` | sim | — |
| Listar | `GET /tasks` | sim | — |
| Concluir e reabrir | `PATCH /tasks/{id}` | sim | — |
| **Editar** título, horário, duração | `PATCH /tasks/{id}` | **não** | não |
| **Excluir** | `DELETE /tasks/{id}` | **não** | não |
| **Nota** | `notes`, já no schema | **não** | não |
| **Checklist** | `items[]`, já vem na resposta | **não** | leitura não; editar sim |
| **Etiquetas** | `GET /tags` | **não** | não |

Quatro dessas são puramente front-end e agora estão desenhadas: os cinco verbos vivem na
**linha aberta**, com nota e checklist no mesmo painel. Concluir sai do conjunto e vira caixa
permanente antes do título, porque é o verbo frequente e não deve custar uma abertura.

**Etiqueta é texto livre, e o `GET /tags` nunca foi chamado por ninguém.** Verificado no
`docs/design/week.html` na PR 4: os dois campos de etiqueta — o do painel de edição e o do
formulário de nova tarefa — são `<input>` simples com `placeholder="Tag, optional"`, sem
`datalist`, sem lista, sem nada que referencie as etiquetas existentes. Então a tela ficou como
está e a rota segue sem cliente.

A consequência é silenciosa e vale registrar antes de alguém tropeçar nela: **erro de digitação
cria etiqueta nova sem avisar.** O servidor normaliza espaço e caixa (`_normalise_tag`), então
`Faculdade` e `faculdade` são a mesma linha — mas `facudade` é outra, e a tela não tem como
mostrar que ela é nova. Com o tempo a lista de etiquetas de um usuário acumula quase-duplicatas
que só ele consegue distinguir.

Resolver isso é decisão de design, não de implementação: sugerir enquanto digita, oferecer as
existentes num menu, ou avisar quando a etiqueta digitada não existe ainda. As três mudam o
campo, e o `docs/design/` desenhou o campo sem nenhuma delas. **Decidido em 2026-10-22:
sugerir e avisar** (decisão 5), na terceira rodada de design.

Duas precisam de servidor e não dependem de tela nenhuma:

- **Conflito com saídas.** O 409 de sobreposição não diz **qual** tarefa ocupa o horário. Sem
  esse dado a tela não consegue oferecer mover, encurtar ou substituir. Substituir tem que ser
  atômico no servidor — excluir e criar em duas chamadas deixa o horário livre no meio.
  Em 2026-10-28 a tela passou a nomear a tarefa que está no caminho ao mover, tirada da
  semana que já leu, antes de pedir. O 409 continua sem nomeá-la, e substituir de forma
  atômica não existe.
- ~~**Editar a checklist.** `TaskUpdate` não tem campo de itens e nenhuma rota toca em
  `ChecklistItem`. **Decidido em 2026-10-22: recurso próprio em `/tasks/{id}/items`**
  (decisão 6). Falta o ADR e as rotas.~~ ✅ Feito em 2026-10-22: o ADR-0028 e as rotas.

---

## Rodada 3 — orientação

Barato, visível, e tudo já resolvido em `docs/design/week.html`.

**Conferido em 2026-11-23: os quatro estão na tela.** O hoje marcado, a tecla `T` que volta a
ele e o reservado como número grande, desde 2026-09-02. A linha de conclusão, com a hora e o
tempo real, no desenho da terceira rodada desde 2026-10-28.

- **Hoje não está marcado.** Não existe a palavra `today` em `apps/web/src/week/`. Nada na
  tela diz qual dia é agora. Desenhado como um filete de 2px no topo da coluna, a palavra
  `today` onde fica o índice, e as datas passadas caindo para o cinza fraco.
- **Não dá para voltar para a semana atual.** `[` e `]` andam, nada volta. Desenhado como
  `this week` no cabeçalho, tecla `T`.
- **Uma tarefa concluída não diz quando.** A tela mostra `done`. O `completed_at` existe, e a
  diferença entre ele e o planejado é o dado que o ADR-0022 criou para o S6 usar. Desenhado
  como `done 15:00 · 1h30 of 3h · −1h30`, em tinta neutra: passar da estimativa é informação,
  não falha.
- **O número grande do dia é o livre, e ele tem piso em zero**, então um dia de 16h, um de 19h
  e um de 24h leem `0m` no mesmo corpo. Invertido no desenho: o grande passa a ser o
  reservado, e o livre vai para a linha de baixo com o denominador — `3h free of 16h`.

---

## Rodada 4 — telas que não existem

- **Configurações.** Desenhada em `docs/design/settings.dc.html`, na terceira rodada. O fuso
  aparece e não pode ser mudado. ~~Carrega junto os itens 7–9 do ADR-0023: a coluna
  `users.usable_minutes`…~~ O ADR-0029 trocou esses itens por uma janela: o `PATCH /me` e o
  `GET /me` já existem para ela, e falta só a tela que a altera, desenhada no passo 5 da
  terceira rodada.
- **Confirmar endereço.** Desenhada em `docs/design/sign-in.dc.html`, na terceira rodada, com
  um estado só para o link que não serve mais. O comportamento já existe dentro do
  `AuthScreen`; falta a tela. Entra com entrar, no último passo da ordem do ADR-0052.

  **Leva junto o último `jsx-a11y/no-autofocus` da base.** A PR 3 ligou o plugin e achou três,
  todos no `autoFocus`. Dois seguem ação explícita — formulário aberto com `N`, campo que
  apareceu porque pediram — e ficam com a razão escrita no lugar, que é o caso que a regra
  existe para proteger. O terceiro é o endereço na tela de entrar, que recebe foco no
  carregamento sem ninguém ter pedido: o mais fraco dos três, mantido só porque mudar onde uma
  página de entrada começa é assunto de uma mudança sobre ela. **A PR 7 é essa mudança**, então
  ou o `disable` cai junto ou a justificativa passa a valer por escolha e não por adiamento.
  Fechada essa, a base não tem `disable` de acessibilidade pendente.
- **Trocar e recuperar senha.** ✅ Decidido em 2026-10-27 (ADR-0051): a troca mantém esta
  sessão e encerra as outras; o reset encerra todas e não abre nenhuma; os dois avisam por
  e-mail. A troca é desenhada nas configurações (passo 5 da terceira rodada), e a recuperação
  junto com entrar (passo 6). O motivo de pedir um ADR antes da rota apareceu ao ler o design:
  a seção 03 das configurações da segunda rodada diz que trocar a senha **não** desloga o
  navegador, enquanto o `reset-password` revoga todas as sessões. A diferença é defensável:
  quem faz reset por link pode não ser o dono da conta, e quem digita a senha atual provou que
  é.
- **Entrar com o Google.** Gatilho registrado: antes de demonstrar ou publicar. Precisa de ADR
  próprio para vinculação de conta — o que acontece quando o endereço do Google já tem conta
  com senha. Fora da terceira rodada de design, por decisão de 2026-10-27: desenhar o botão sem
  a regra por trás seria desenhá-lo duas vezes.

---

## Aberto pelo ADR-0024 — a suavização da interface, 2026-10-19

A mudança foi restrita às folhas de estilo de propósito, e quatro coisas ficaram do lado de
fora dessa linha:

- ~~**O `--accent` do tema claro reprova sobre os próprios tons de alarme**: 4,35:1 no chip
  `over by`, 3,88:1 numa linha aberta de dia estourado.~~ ✅ Resolvido pelo ADR-0026: o texto
  de problema passou a ser `alert-ink`, a 6,29:1 sobre `alert-surface` no claro.
- **O tema claro não liga pela interface.** ~~O `App.tsx` põe `data-theme` num `div`.~~ O
  atributo foi para o `<html>`, fixo em `dark`, e o claro renderiza certo quando ele muda
  (ADR-0026). Falta o seletor nas configurações, que é tela.
- ~~**O padding do shell mora em dois lugares.** O `App.tsx` escreve `56px 64px` inline e o
  `tokens.css` sobrescreve com `!important` abaixo de 1100px. Quando o padding sair do inline,
  o override sai junto — o seletor casa com o próprio valor inline, então ele para de valer
  sozinho, mas continua lá até alguém apagar.~~ ✅ Feito em 2026-10-27: o padding saiu do
  inline, e o override saiu junto. Desde 2026-11-17 ele tem nome no `tokens.css`.
- ~~**A faixa de 700–1099px começa na segunda-feira**, e numa sexta o dia de hoje fica fora da
  tela até alguém arrastar. Rolar até hoje precisa de script.~~ ✅ Feito em 2026-11-17: abaixo
  de 1100px a tela mostra um dia só, e abre em hoje (ADR-0052).

~~E uma fora do `docs/`: o `CLAUDE.md` diz que são 23 ADRs, e agora são 24.~~ Corrigido na
PR 5, que levou a contagem a 25.

---

## Depois

**S6 — a camada de IA**, contra um dublê de teste: concluído em 2026-10-23 (ADR-0030 a
ADR-0038). É a tese do produto e ainda é invisível na tela, que espera a terceira rodada. O `end_at` que encurta ao concluir cedo já está guardando o dado que ela vai usar.

> **A mesma armadilha da PR 3 espera aqui.** O ADR-0022 diz que a camada de IA ganha
> plano-contra-real de graça. Ganha — mas **não** por `completed_at - start_at`. Essa derivada
> é tempo de relógio até alguém lembrar de marcar: uma tarefa de 2h30 marcada dois dias depois
> vira 53 horas, e o modelo aprende que a pessoa estoura a estimativa em vinte vezes.
>
> O `end_at` **armazenado** está certo e é a fonte a usar: o trigger o define como
> `LEAST(planejado, concluído − início)`, então ele nunca passa do plano e nunca conta o
> esquecimento. O que é derivado dele também está certo; o que é derivado de `completed_at`
> não está.
>
> A tela resolveu isso escondendo a comparação passado um dia (PR 3). O S6 não pode esconder —
> ele precisa decidir *qual* dado alimenta o contexto. Registrado antes de existir código para
> consertar depois.

O ADR-0022 deixou dois itens para revisitar: `USABLE_MINUTES_PER_DAY` como preferência por
usuário, e horas de trabalho como **janela** em vez de orçamento — o que substitui a decisão 3
quando chegar.

### Aberto pelo ADR-0034 — para o S7, onde o cache é construído — ✅ resolvido em 2026-10-24 (ADR-0045)

**Sem cache, não há plano descartado devolvido.** A ADR-0045 adiou o cache até ele ser medido,
e este caso foi um dos motivos: era o acerto mais provável que ele teria, e o pior. Se um cache
voltar a ser proposto, este item volta com ele.

- **Pedir de novo depois de descartar devolve o mesmo plano.** Com um plano por vez
  (ADR-0033), o "mesmo pedido de novo" mais provável não é o duplo clique, que o índice já
  barra: é a pessoa descartar um plano de que não gostou e pedir outra vez. A chave da
  ADR-0006 acerta o cache nesse caso, se o calendário não mudou, e devolve exatamente o plano
  descartado. Opções a pesar no S7: não consultar o cache quando o último rascunho da pessoa
  com a mesma chave foi descartado; tirar do cache a entrada ao descartar; ou aceitar, porque a
  chave costuma mudar assim que o relógio anda alguns minutos (ADR-0034) — mas não à noite,
  depois do fim da janela, quando hoje já não tem minuto planejável que possa mudar.

### Aberto pela medição do modelo local — 2026-10-24 — ✅ decidido no mesmo dia (ADR-0040)

**Decidido:** `think: false` em toda chamada; `num_ctx` de 16.384 e `num_predict` de 4.096,
com um teste que mantém o pior reparo dentro do contexto; o schema anexado às instruções, só
no gerador Ollama; nome de modelo de nuvem recusado no boot, e `OLLAMA_NO_CLOUD=1`
documentado no `.env.example`. O que segue é o registro da medição que levou a isso.

Medido com `qwen3.5:4b` (4,2B, Q4_K_M, inteiro numa RTX 4060 de 8 GB): seis pedidos, quatro
em português e dois em inglês, sobre sete dias de horário livre, pelo `OllamaGenerator` como
estava no `main`. Seis pedidos são amostra pequena: os números orientaram a decisão, não
fixam limiares.

- **O gerador como está não responde a nenhum pedido.** O modelo pensa por padrão
  (`/api/show`: `thinking.default: true`) e o gerador não manda `think`. Os seis pedidos
  estouraram os 50 s com uns 2.700 tokens de raciocínio e nenhuma resposta. Com
  `think: false`, os seis viraram plano: chamadas de 8 a 24 s, o pior caso com reparo em 46 s.
- **O contexto padrão corta o reparo sem avisar.** Numa GPU de 8 GB o Ollama abre 4096
  tokens. Uma conversa de reparo de 4.102 tokens foi lida em 3.724, e a resposta parou em 372
  tokens com `done_reason: "length"`: JSON cortado, que a escada lê como erro do modelo. Com
  `num_ctx` de 16384 leu tudo, mas a resposta levou 74 s. Nesta máquina quem limita a
  resposta é o tempo (uns 45 tokens/s), não o contexto.
- **O modelo não vê o schema.** O `format` prende a forma da resposta, mas não mostra as
  descrições dos campos. Sem elas, dois dos seis planos vieram com links relativos
  (`/verificar-espaço-novo`, `#start`): todo passo descartado, salvo pelo reparo. Com o schema
  anexado às instruções, os seis passaram de primeira, sem reparo, em até 19 s; o prompt foi
  de ~650 para ~1.165 tokens.
- **Um nome de modelo de nuvem sai da máquina.** O servidor local resolve `gemma4:cloud` pelo
  mesmo `localhost:11434`, e esse modelo roda nos servidores do Ollama. Nada recusa o nome hoje
  (ameaça 22). Segundo a própria documentação, a nuvem do Ollama também não tem saída
  estruturada.

### Comparação com um modelo local maior — 2026-10-24

Os mesmos seis pedidos, pelo gerador da ADR-0040, com o `qwen3.5:9b` (Q4_K_M, 6,7 GB, dos
quais 5,6 GB na GPU e o resto na CPU) contra o `qwen3.5:4b`:

| | 4b | 9b |
|---|---|---|
| Planos | 6 de 6 | 6 de 6 |
| Reparos | 1 | 1 |
| Chamada mais longa | 29 s | 41 s |
| Pior pedido, com reparo | 47 s | 80 s |

- **O 9b ordena melhor.** Na mudança de apartamento, o 4b entrega as chaves e inspeciona o
  apartamento novo antes de se mudar; o 9b segue a ordem real: cotar, contratar, embalar,
  desmontar, limpar, montar.
- **Mais específico não é mais correto.** No violão o 9b nomeia os acordes, mas põe Fá menor e
  Si menor entre os básicos, pede barra no Dó maior e repete acordes de um passo para outro; o
  reparo foi por título repetido.
- **Fica perto do limite de tempo.** Uma chamada usou 41 dos 50 s; um plano mais longo estoura e
  falha a tentativa (ADR-0040). Trocar o `OLLAMA_MODEL` para ele nesta máquina pede medir os
  tempos antes.

O salto de 4b para 9b não muda a natureza dos planos. Quanto um modelo hospedado muda continua
sem medida.

### Aberto pelas golden fixtures — 2026-10-24 — ✅ decidido no mesmo dia (ADR-0049)

**Decidido:** dependência de um passo em si mesmo é descartada, e o passo fica. Recapturado
com a regra nova, o lote foi a **1 reparo em 20 (5%)** e **nenhum passo descartado** em 151.
Ficou também à vista que o modelo não se repete byte a byte entre execuções, mesmo com
temperatura 0: cinco das vinte primeiras respostas mudaram. Por isso um rótulo descreve a
resposta guardada, nunca uma execução que se espera repetir. O que segue é o registro da
primeira medição.

O primeiro lote do `scripts/capture_golden.py` (ADR-0048): vinte pedidos sintéticos, pelo
`qwen3.5:4b` e pelo gerador da ADR-0040, contra uma semana sintética. É a primeira medição que
a ADR-0035 e a ADR-0039 esperavam.

| | Medido |
|---|---|
| Pedidos que precisaram de reparo | 3 de 20 (15%) |
| Passos descartados nos planos mantidos | 3 de 167 (1,8%) |
| Reparos que ajudaram | 1 de 3 |

- **O reparo só ajudou quando o erro era de tamanho.** O livro inteiro como um passo de 480
  min num bloco de 60 virou doze capítulos de 60. Nos outros dois, um passo dependia de si
  mesmo (`items[6]` depende de `items[6]`), e o reparo devolveu o mesmo erro — num deles,
  palavra por palavra.
- **A mensagem pode ser o motivo.** O reparo diz "it depends on items[6], which does not come
  before it", correto, mas sem dizer que o passo aponta para si próprio. Opções a pesar:
  uma razão própria para a autodependência ("it depends on itself"); descartar só a
  dependência inválida e manter o passo, como já se faz com dependência de passo descartado
  (ADR-0030); ou aceitar, já que o passo perdido é um entre seis ou onze. A primeira muda o
  texto do reparo e pede recaptura das fixtures (ADR-0048); a segunda muda uma regra do
  validador e pede uma ADR.
- **Os limiares da ADR-0039** (reparo acima de 30%, descarte acima de 20%) eram para decidir
  subir de modelo pago; o modelo local fica abaixo dos dois.

## Quando um provedor for pago

O S7 fechou em 2026-10-24 sem gastar nada (ADR-0039). Tudo abaixo existe só no dia em que se
decidir pagar, e já tem onde se encaixar: o gerador é uma interface (ADR-0003), o custo tem
tabela (ADR-0041), os tetos e o breaker já leem o `ai_usage` (ADR-0044, ADR-0046).

- **O cliente da Anthropic,** começando no Claude Haiku 5.5 (ADR-0039), com a subida de modelo
  decidida por uma ADR nova sobre as taxas de reparo e descarte medidas.
- **Recusar no boot um modelo pago que falte no `prices.toml`** (ADR-0041): hoje nenhuma
  configuração nomeia um.
- **O `count_tokens` do provedor no lugar do limite por caracteres** na estimativa (ADR-0044).
- **O cache de prompt do provedor** sobre as instruções e o schema, que abrem toda chamada
  iguais (ADR-0045).
- **O alerta de orçamento do lado do provedor,** abaixo do teto global de US$ 5 (ADR-0006).
- **Golden fixtures do modelo pago,** marcadas com o nome dele, ao lado das do local (ADR-0048).
- **O modelo de ameaças:** as linhas 12 (a chave) e 22 (o que o provedor guarda) voltam a
  valer, com os termos do provedor relidos nas páginas do dia.
