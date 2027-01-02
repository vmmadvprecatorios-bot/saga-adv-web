/* =====================================================================
   SAGA · Manual do SAGA (POP-SAGA-001): conteúdo da tela manual.html e do PDF.
   Regra (10/11, Dr. Victor): recurso novo no sistema = atualizar este arquivo
   (capítulo, passos e, se a tela mudou, o print em manual/img), subir a versão
   e a data abaixo, acrescentar a linha em "revisoes" e gerar de novo o PDF.
   Formatação dos textos: **negrito** e [[Nome do botão]] (vira um botão desenhado).
   Prints: manual/img/<img>.jpg, tirados no sistema de teste com dados inventados;
   "marcas" explica os números desenhados no print, na ordem (1, 2, 3...).
   ===================================================================== */
window.SAGA_MANUAL = {
  codigo: "POP-SAGA-001",
  versao: "4.18",
  data: "01/01/2027",
  titulo: "Manual do SAGA",
  subtitulo: "Procedimento Operacional Padrão de uso do sistema do escritório",
  escritorio: "Victor Morais Advocacia (VMMADV)",
  aprovacao: "Dr. Victor de Medeiros Morais",
  pdf: "manual/POP_SAGA_ADV.pdf",

  revisoes: [
    { versao: "4.18", data: "01/01/2027", mudou: "**Para aprovar no jeito novo** (primeiro só o administrador; depois quando ele liberar para a equipe): no alto, os cartões **Esperando você**, o anel de **onde estão os casos** e **Com a Renata e para protocolar**, todos do mesmo tamanho e com a lista rolando por dentro. Os casos, os botões e as formas de ver continuam iguais." },
    { versao: "4.17", data: "01/01/2027", mudou: "Planilhas do **Jurídico** e da **Captação**: quadro **Por responsável** (na Captação, **Por captador**) no alto, com quantos processos estão com você, com cada colega e **sem ninguém**, e a divisão por situação ou etapa. Clicar num número filtra a planilha; com os processos sem ninguém marcados, [[Atribuir a mim]] passa para você. O administrador também tem [[Atribuir a…]] e [[Devolver para sem ninguém]]." },
    { versao: "4.16", data: "01/01/2027", mudou: "**Painel geral no jeito novo** (primeiro só o administrador; depois quando ele liberar para a equipe): no alto, os cartões **Prazos** (fatal em 5 dias, atrasados e para hoje), **Meu dia** (o anel com os prazos e os números que abrem a lista) e **Precisa de atenção** (só o que tem número); embaixo, os cartões de sempre com **o mesmo tamanho** e o que passar rolando por dentro. Na **Agenda** e no **Ponto** novos, os cartões do alto também ficam com a mesma altura e a lista rola por dentro." },
    { versao: "4.15", data: "01/01/2027", mudou: "**Véu da foto** no Vidro: o padrão agora é **Suave**, uma sombra leve e calibrada para cada modo (escurece um pouco a foto no escuro e clareia bem pouco no claro). As opções ficam **Nenhum**, **Suave** e **Forte**; no Suave dá para escolher a **cor** e a **intensidade** do véu." },
    { versao: "4.14", data: "01/01/2027", mudou: "Intimações no jeito novo: os cartões **Prazo vencendo** e **Chegaram hoje** ficam com a mesma altura do cartão do meio; a lista que passar **rola por dentro** do cartão (no celular, cada um com altura máxima)." },
    { versao: "4.13", data: "01/01/2027", mudou: "Efeito **cascata** no sistema inteiro: ao abrir uma tela, filtrar, buscar, trocar de página ou de aba, ou quando chega um item novo, os itens das listas, dos cartões e das grades entram **um depois do outro**, como na troca de mês da Agenda. Só os itens novos se mexem; menu lateral, barra de cima, botões e menus ficam parados. Com **Efeitos de movimento** desligado, tudo aparece na hora." },
    { versao: "4.12", data: "01/01/2027", mudou: "Minhas Tarefas e Intimações: **cartões e janelas mais limpos e mais rápidos**. Cada coluna mostra 30 cartões e traz os próximos ao rolar. Cartão da tarefa com a linha de sinais no alto, o número com copiar e um selo só do tribunal; cartão da intimação com o tribunal e o estado, o prazo à direita e o menu [[⋯]] (ficha, tarefas do processo, tribunal, situação). Janela da tarefa com o processo numa linha e [[Atalhos de prazo]]; janela da intimação com o quadro **O que fazer**, e situação, prazo e etiqueta que **gravam na hora** (sem [[Salvar prazo e etiqueta]])." },
    { versao: "4.11", data: "01/01/2027", mudou: "Preferências > Cor do tema: ao tocar numa cor (ou em Normal/Vidro), aparece na hora, presa embaixo da tela, a barra **Prévia: a cor ainda não foi salva.** com [[Cancelar]] e [[Salvar cor do tema]]; antes os botões ficavam lá no fim da lista de cores." },
    { versao: "4.10", data: "01/01/2027", mudou: "Notas: as **etiquetas** da janela da nota ficaram num **menu suspenso**: as escolhidas aparecem como selos com **×** para tirar; clicar no campo abre a lista das etiquetas já usadas (com quantas notas tem cada uma), dá para marcar várias, digitar para procurar e **+ Criar etiqueta** quando o nome ainda não existe." },
    { versao: "4.09", data: "01/01/2027", mudou: "Agenda nova: clicar num dia abre o painel ao lado com a **linha do tempo** do dia (prazos em cima, compromissos pela hora, a linha vermelha do **agora** e as horas livres). Clicar num compromisso, no painel ou no calendário, mostra os detalhes **no mesmo painel**, com **Voltar** para o dia, **Concluir** e **Editar**; a janela de sempre abre só para editar ou para a conversa do atendimento." },
    { versao: "4.08", data: "01/01/2027", mudou: "Notas: os filtros ficaram em **três menus suspensos** ao lado da busca: **Mostrar** (Todas, Minhas, Compartilhadas comigo, Arquivadas), **Etiqueta** (com quantas notas tem cada uma) e **Ordem** (Minha ordem, Recentes, A–Z). As etiquetas soltas embaixo da busca saíram. [[Limpar filtros]] volta tudo ao começo, e a tela volta com os filtros como estavam." },
    { versao: "4.07", data: "31/12/2026", mudou: "Gráficos de rosca com desenho novo em todo o sistema: título em cima, rosca maior com o total no meio e a legenda embaixo com o nome inteiro, a quantidade, a **porcentagem** e uma barrinha de cada parte. Passar o mouse numa linha da legenda acende a fatia; clicar continua filtrando. Agenda nova mais leve: trocar de mês não lê de novo o quadro Agora." },
    { versao: "4.06", data: "31/12/2026", mudou: "Notas: na **lista de verificação**, o item marcado **risca e some com movimento** e vai para a parte **Concluídos (N)**, embaixo da mesma lista, que abre e fecha com um clique. Desmarcar devolve o item para os abertos, no lugar dele. No cartão fechado aparecem só os itens que faltam e a linha **Concluídos (N)**." },
    { versao: "4.04", data: "31/12/2026", mudou: "Intimações no jeito novo: no alto, o quadro com as **abertas** (anel em cores: vencidas, vencendo e as demais), a **mais urgente**, as que **vencem em até 3 dias úteis** à esquerda, as que **chegaram hoje** à direita e as barras dos **prazos dos próximos 7 dias** (clicar filtra o quadro). Kanban por tribunal, Lista, filtros e botões continuam iguais. Começa só para o administrador, que libera para a equipe." },
    { versao: "4.03", data: "31/12/2026", mudou: "Agenda nova: no alto, o quadro **Agora** (quantos compromissos de hoje já passaram, o próximo e **+ Novo compromisso**), os de hoje à esquerda, os próximos dias à direita e as barras dos **próximos 7 dias**; o calendário ganhou os dias em relevo e a troca de mês ficou mais suave. Começa só para o administrador, que libera para a equipe." },
    { versao: "4.02", data: "31/12/2026", mudou: "Preferências > Equipe: quadro novo **Liberar cores, pessoa por pessoa** (um cartão por colaborador, [[+ Liberar cor]] grava na hora). Corrigido: a pessoa com cores liberadas só via o Azul nas Preferências." },
    { versao: "4.01", data: "31/12/2026", mudou: "Ponto, **Relatórios do ponto**: faltas e abonos de cada pessoa agrupados por tipo e em períodos (**Férias: 01/12 a 30/12**; **Faltas justificadas: 09/12 e 11/12**), cada parte abre e fecha e o menu **Mostrar** filtra por tipo. Na semana e no fechamento, o quadro **Ocorrências, dia a dia** traz os dias de cada falta, atraso, saída antes e pausa excedida de cada pessoa, do mesmo jeito. O e-mail do relatório segue igual. No **Banco de horas**, clicar no colaborador abre os dias de hora a mais e a menos. Em **Acessos**, cada internet liberada aparece uma vez só." },
    { versao: "4.00", data: "31/12/2026", mudou: "Cores de **esportes**: grupo novo **Esportes** em Preferências > Cor do tema, com 8 cores (Verde-limão, Laranja vivo, Vermelho sprint, Ciano de raia, Amarelo pódio, Roxo elétrico, Multiesporte e Triatlo), cada uma Normal e Vidro, claro e escuro: fundo preto ou grafite e a cor viva só nos detalhes. Chavinha nova **Toque esporte**, que põe uma cor viva nos detalhes de qualquer outra cor." },
    { versao: "3.99", data: "30/12/2026", mudou: "Ponto: as outras abas no jeito do Meu ponto novo. **Equipe** (presentes no centro, pedidos para decidir à esquerda, linha do tempo do dia de cada pessoa), **Justificativas** (escolher o que aconteceu primeiro; os dias que faltam justificar com o botão que já preenche), **Home office** (calendário para tocar nos dias), **Banco de horas** (quem deve e quem tem horas), **Relatórios do ponto**, **Acessos** (entrou × bateu o ponto, maior diferença primeiro) e **Cadastro** (um quadro de cada vez). As tabelas de sempre ficam em blocos que abrem e fecham. No Meu ponto, **Meu mês inteiro** foi para o fim da tela (depois das Atividades de hoje) e já abre aberto, com a folha dia a dia primeiro." },
    { versao: "3.98", data: "30/12/2026", mudou: "Ponto: **Meu ponto novo**. No centro, o quadro **Hoje** com as horas do dia e um anel que enche até a carga; **um botão só** com a próxima marcação (e [[Outra marcação?]] para a exceção); **batidas de hoje** à esquerda e **banco de horas** à direita (na Diretoria, **horas do mês**); embaixo **Esta semana** e, no fim, **Meu mês inteiro** (folha, relatórios e PDF). Prints novos." },
    { versao: "3.97", data: "28/12/2026", mudou: "Pedidos de busca: **Consulta automática** na Lemit, com a chave, o limite por dia e o custo à vista (só o administrador geral). Começa desligada." },
    { versao: "3.96", data: "28/12/2026", mudou: "Fluxogramas abrem como **mapa mental na horizontal** (o **Desenho livre** continua como segunda opção): ramos que recolhem, Tab e Enter para criar caixas, arrastar para mudar de ramo. A caixa pode ter um **link** (selo no canto) que abre o documento ou a resposta. Treinamentos: o **treinamento do atendimento** (ANCREF, Sarmento, VMM e agentes de IA) organizado em perguntas e respostas, roteiros e índices, com 6 fluxogramas de atendimento e de objeções." },
    { versao: "3.94", data: "28/12/2026", mudou: "Andamentos do CNJ: o administrador vê os números **fora da consulta automática**, com o motivo, e pode clicar em [[Pôr de volta]]." },
    { versao: "3.93", data: "27/12/2026", mudou: "Marketing > **Enviar e aprovar artes e vídeos**: cada campanha é **um cartão só**, com uma aba por criativo (Feed, Stories), a imagem grande, as miniaturas e a legenda; decidir **a página ou o criativo inteiro**; trocar só uma página; abas **Em andamento**, **Rejeitados** e **Arquivados**; arquivar e desarquivar; arquivamento automático do rejeitado parado; arquivados por tese e mês. \"Recusar\" passou a se chamar **Rejeitar**." },
    { versao: "3.92", data: "27/12/2026", mudou: "Habilitações: o **edital de eliminação** (processo antigo já arquivado) aparece com aviso próprio e no fim da lista, sem se passar por requisitório expedido." },
    { versao: "3.91", data: "26/12/2026", mudou: "Sino: cada aviso tem o [[OK]] (marca como lido sem abrir: risca e escorrega para o lado) e cada grupo o [[OK em todos]]; no celular, deslizar o dedo para o lado no aviso também marca como lido (parte **Ver os avisos do sino**)." },
    { versao: "3.90", data: "26/12/2026", mudou: "Marketing: parte nova **Contatos do site** (quem pediu e-book, mandou o formulário ou clicou no WhatsApp no site; números, filtros, ficha do contato, Criar cliente, Não enviar mais e a chave do site). Painel de permissões: linha **Contatos do site**." },
    { versao: "3.89", data: "26/12/2026", mudou: "Teses e oportunidades: partes novas **Base única > Pessoas: escolher e marcar pessoas** e **distribuir para a Captação** e os filtros de **vínculo com o escritório**, de **tese** e a ordem por **maior salário**. Prints novos." },
    { versao: "3.88", data: "26/12/2026", mudou: "Planilha do Jurídico: colunas **Aposentadoria (data)** e **Falecimento (data)**, com filtro por período (parte nova **Separar clientes por órgão, situação e datas**). Habilitações: filtros por **carreira** e por **requisitório** e a **tese provável** de cada nome. Print novo." },
    { versao: "3.87", data: "25/12/2026", mudou: "Teses e oportunidades > Mapa dos servidores: parte nova **Habilitações** (quem faleceu, quem ficou com a pensão e os processos achados à noite para conferir). Print novo." },
    { versao: "3.86", data: "25/12/2026", mudou: "Administração: partes novas **Pedidos do titular** e **Responder um pedido do titular** (LGPD: registrar o pedido de quem quer saber os próprios dados, corrigir, não ser mais procurado ou apagar; prazo de 15 dias; ver onde o SAGA tem dados da pessoa, PDF, Não enviar mais e encerrar com a resposta). Primeiros passos: as **perguntas e confirmações** abrem na janela do próprio SAGA (botão com o nome da ação, Enter confirma, Esc cancela). Prints novos de Pedidos do titular e da tela de entrada (caixinha Manter conectado no desenho novo)." },
    { versao: "3.85", data: "25/12/2026", mudou: "Editor de PDF: parte nova **PDF ou foto para Word** (subir PDFs, fotos ou prints, prévia ao lado da página original com o aviso de leitura pela imagem, cabeçalho e rodapé, letra e .txt). Print novo." },
    { versao: "3.84", data: "25/12/2026", mudou: "Chat: a **lista de conversas recolhe** numa faixa fina e a **largura se ajusta** arrastando a divisória entre a lista e a conversa." },
    { versao: "3.83", data: "25/12/2026", mudou: "Notas: o **cartão fechado é só para ver** (clicar só abre a nota; as caixinhas não mudam). Fixar, compartilhar, arquivar, apagar, copiar e WhatsApp ficam **dentro da nota aberta**." },
    { versao: "3.82", data: "25/12/2026", mudou: "Celular: parte nova **A barra de cima no celular** (busca, sino e foto; Ajuda, Atualizar, modo claro/escuro, ocultar dados e cadeado no menu da foto), **Chat no celular** (lista em tela inteira), gráficos do Jurídico e da Captação recolhidos no celular, cadeado no menu da foto, janelas com Cancelar e Salvar sempre à vista, campo de hora com máscara (830 vira 08:30) e erro de leitura com [[Tentar de novo]]. Prints novos do celular e do Chat. Rodada 5 do polimento: Intimações com as ações numa linha, os filtros principais na outra e o resto em Mais filtros; Teses com as bases do administrador no menu **Bases**; Financeiro e Marketing com as abas logo abaixo do título; gráficos sem dados recolhidos; Minhas Tarefas vazia com + Nova tarefa (prints refeitos de Intimações, Teses, Financeiro, Marketing e Minhas Tarefas)." },
    { versao: "3.81", data: "25/12/2026", mudou: "Teses e oportunidades: parte nova **Base única > Pessoas: filtrar por carreira e salário** (print novo) e os filtros de **carreira ou cargo** e de **salário** no **Mapa dos servidores**." },
    { versao: "3.80", data: "25/12/2026", mudou: "Cartas: parte nova **Informativo aos clientes** (honorários 2027): e-mails pela fila dos Disparos, cartas de 50 em 50 no timbrado, etiquetas e marcar impressas, enviadas ou que voltaram. Print novo." },
    { versao: "3.79", data: "25/12/2026", mudou: "Imagens novas de **Minhas Tarefas** e do **Financeiro** (botões do alto à direita do título, na mesma linha) e das listas do **Jurídico** e da **Captação** (o filtro de área do direito fica só nas abas de cima)." },
    { versao: "3.78", data: "25/12/2026", mudou: "Capítulo novo **Fluxogramas**: ver, procurar, desenhar, salvar versões, publicar e exportar em PNG/PDF. Prints novos." },
    { versao: "3.77", data: "25/12/2026", mudou: "Manual em dia com as novidades de dezembro: **barra de cima com a logo VMM** (prints novos) e a estrelinha do Saga IA; **Para aprovar** com a Renata fazendo tudo o que não é marketing (sem a coluna Com a Luísa, Pedir às agentes e Recados para a Renata, Quem faz o quê, selo **Conferida pelo sistema**), parte nova **Para aprovar, Intimações e Tarefas fecham juntos** e **Relatórios da Renata**; Intimações com a linha **Triagem**; ficha: **Próximo passo do processo (opcional)** e a caixa de comentários com **+ Próximo passo e tarefa (opcional)**; **Filtrar os eventos da Agenda**; capítulo **WhatsApp da equipe**; **Radar de oportunidades**; Clientes por perfil com o **menu de várias escolhas** (cargo ou profissão) e a autorização **Exporta listas de clientes**; parte nova **Usar o SAGA pelo teclado**; novidades de dezembro que faltavam: Política de privacidade no login, cores **Preto e branco**, Petróleo, Terracota, Ameixa e Sálvia, **Notificações neste aparelho**, cartão do processo em **3 colunas**, **excluir cliente sem apagar nada** e o código que acompanha a tese, pílula **Ativos** do Jurídico, etiquetas no Kanban da Captação, Chat com **responder, reagir, favoritar, encaminhar e áudio**, quem saiu marcado **(saiu)**, Ponto **Sem controle** antes de 23/11 e avisos do **PROJUDI**; ficha: **divisória** entre o Processo e o Painel lateral para regular a largura das duas colunas (arrastar; dois cliques voltam ao padrão) e **movimento** ao recolher e abrir os módulos; **Outras listas**: renomear, ordem e tirar só com o administrador, sem perder nada. Prints novos no sistema simulado." },
    { versao: "3.76", data: "25/12/2026", mudou: "Ficha > **Gerar contrato**: **padrão por tipo de ação** a partir de 01/01/2027 (forma de pagamento e percentual escolhidos sozinhos pela tese; o percentual combinado no Financeiro continua valendo), formas novas (previdenciário, tributário, honorários iniciais de R$ 4.500, alvará) e a repartição de 30% com o Sarmento e a ANCREF." },
    { versao: "3.75", data: "25/12/2026", mudou: "Ficha > **Gerar contrato**: pelo **SAGA no Claude** (ferramenta contrato_da_ficha), o Claude diz o que falta na ficha para o contrato e manda o link que abre a janela **Gerar contrato** já pronta; o contrato continua sendo gerado e conferido na tela." },
    { versao: "3.74", data: "25/12/2026", mudou: "Modelos > **Cálculos**: duas **calculadoras tributárias** no alto da tela, **Simples Nacional** (DAS do mês, Fator R e tabelas de 2027) e **CBS e IBS** (2027, comparação com o PIS e a Cofins e a transição até 2033). O que for digitado não é gravado. Print novo." },
    { versao: "3.73", data: "25/12/2026", mudou: "Cartas: texto próprio para **herdeiros** de cliente falecido (Modelos de carta > **Para quem vai a carta**) e pedidos de busca semanais para localizar os herdeiros." },
    { versao: "3.72", data: "24/12/2026", mudou: "Cartas: **Enviar carta** pela ficha (um endereço por vez, por tese), **Imprimir 50**, Em produção, Deixei nos Correios, retorno da carta e **Números e contatos** com rodízio. Print novo." },
    { versao: "3.71", data: "24/12/2026", mudou: "Passo a passo da tese na **planilha** (coluna **Passo atual**, com há quantos dias o processo está no passo, e **Dias no passo atual** para filtrar por faixa; filtro, ordem e Kanban **Organizar por**) e no **Painel geral** (quadro **Passo a passo das teses**: por tese, quantos em cada passo, os parados há mais de 30, 60 ou 90 dias e por responsável, com links que abrem a planilha filtrada); pílula **Ativos** no Jurídico." },
    { versao: "3.70", data: "24/12/2026", mudou: "Saga IA, etapa 3: **anexar arquivos** (PDF, foto, print ou texto, lidos neste computador; só o texto vai junto com a pergunta) e o **Saga IA ao lado** (botão com a estrelinha na barra de cima ou Alt+I: abre o chat num painel à direita sem sair da tela)." },
    { versao: "3.69", data: "24/12/2026", mudou: "Ficha > **Gerar contrato**: o pacote sai também em **PDF** no papel timbrado (campo **Formato**: Word, PDF ou Word e PDF)." },
    { versao: "3.68", data: "24/12/2026", mudou: "Saga IA, etapa 2: **mudanças do dia a dia com o cartão Confirmar / Cancelar** (tarefas, intimações, agenda, anotações, situação e campos do processo, etiquetas, listas, dados do cliente, notas); nunca exclui, não mexe em dinheiro e não manda nada para fora; item no menu Meu dia." },
    { versao: "3.67", data: "24/12/2026", mudou: "Capítulo Captação > **Processos achados pelo robô**: print novo no sistema simulado, com as abas, a faixa do robô, os filtros, o aviso de achado pelo nome de um parente e os botões É este / Não é." },
    { versao: "3.66", data: "24/12/2026", mudou: "Ficha: novo **Gerar contrato** (rol de documentos, contrato de honorários, procuração e declaração de herdeiros no papel timbrado, com os dados da ficha) e a tela **Textos do contrato** do administrador. Permissão nova **Contratos** no Painel de permissões." },
    { versao: "3.65", data: "24/12/2026", mudou: "Capítulo Captação > parte nova **Processos achados pelo robô (no lugar do Escavador)**: busca também pelo nome dos herdeiros e parentes, aba **Processos novos de clientes** do Jurídico (\"É do cliente\" cria a tarefa de cadastrar) e acompanhamento no CNJ do número confirmado." },
    { versao: "3.64", data: "24/12/2026", mudou: "**Passo a passo da tese** na ficha: cada tese tem o seu roteiro de passos (PSS e um roteiro geral para começar), marcado na ficha com quem e quando; o passo atual e há quantos dias o processo está nele; janela **Onde estão os processos desta tese** (quantos em cada passo, parados há mais de N dias, por responsável); **Organizar o passo a passo** (só o administrador)." },
    { versao: "3.63", data: "24/12/2026", mudou: "Capítulo Cartas, buscas, teses, perfis e PDF: parte nova **Cartas por lote** (montar o lote da tese, imprimir do nº N ao nº M com carta, informativo e espelho, etiquetas na mesma ordem e confirmar). Print novo no sistema simulado." },
    { versao: "3.62", data: "24/12/2026", mudou: "Capítulo Comunicação: parte nova **Saga IA** (conversar com a inteligência artificial dentro do SAGA, com o seu login e só consultando; conversas, gasto do dia, Configurar e Uso e gastos do administrador)." },
    { versao: "3.61", data: "24/12/2026", mudou: "**Planilhas do Jurídico e da Captação**: no modo claro, o cabeçalho, as linhas zebradas, a moldura e a linha do total ficam nos **tons da cor do tema** escolhida (no Azul, tons de azul), como já era no escuro. Prints novos do Jurídico e da Captação." },
    { versao: "3.60", data: "22/12/2026", mudou: "**Planilhas do Jurídico e da Captação**: o cabeçalho das colunas fica fixo e mais escuro que as linhas ao rolar, as linhas são zebradas e a caixinha do cabeçalho marca todas. **Busca do alto**: os botões de copiar e de abrir no tribunal em cada resultado. Prints novos no sistema simulado (busca do alto, lista da Captação e lista do Jurídico)." },
    { versao: "3.59", data: "22/12/2026", mudou: "Capítulo Primeiros passos > **Entrar no sistema** refeito com a tela de entrada nova: [[Entrar com o Google]] em cima e a parte **Entrar com e-mail e senha** que abre ao clicar (com **Manter conectado** e **Esqueci a senha** dentro); quem pode entrar pelo Google. Print novo no sistema simulado." },
    { versao: "3.58", data: "22/12/2026", mudou: "Capítulo Financeiro: parte nova **Filtrar por escritório e tipo de ação** (menus **Escritório** e **Tipo de ação** com várias escolhas, coluna de cada escritório, totais do filtro, páginas e [[Limpar filtros]]) e o valor esperado pelos **honorários totais** em R$ quando estão preenchidos. Print novo no sistema simulado." },
    { versao: "3.57", data: "21/12/2026", mudou: "Capítulo Configurações > Preferências: dica nova **Liberar é diferente de pôr agora** (botão [[Pôr agora]] em Cores de um colaborador; Azul e Azul · vidro sempre liberados)." },
    { versao: "3.56", data: "21/12/2026", mudou: "Capítulo Para aprovar: parte nova **Filtrar os casos por tribunal** (menu **Tribunal** ao lado da busca, com as seções da Justiça Federal dentro do TRF, \"Sem número / sem processo\" e \"E-mails sem tribunal reconhecido\"; selo do tribunal no cartão; [[Limpar filtros]]). Print novo no sistema simulado." },
    { versao: "3.55", data: "19/12/2026", mudou: "Capítulo Para aprovar: parte nova **E-mails que o robô não entendeu** (cartão no caso do processo ou em Sem processo, com o trecho do e-mail e Abrir no Gmail; [[É intimação: lançar]], [[Não é intimação]] e [[Ver depois]]; decidir aqui ou no Radar do e-mail é a mesma coisa). Prints novos no sistema simulado." },
    { versao: "3.54", data: "15/12/2026", mudou: "Capítulo Gestão: parte nova **Desenvolvimento do SAGA** (Administração > Desenvolvimento, só o administrador geral): Estado agora, Esperando o senhor com Resolvido, números que filtram, Lista, Quadro e Linha do tempo, janela da etapa com histórico, sessões e áreas. Print novo no sistema simulado." },
    { versao: "3.53", data: "08/12/2026", mudou: "Parte nova no capítulo do Chat: **Encaminhar documentos de um cliente** (botão ao lado do clipe no grupo Envio de Documentos: cliente, processo, pessoas e de quem é cada arquivo, numa pasta só que a Renata organiza)." },
    { versao: "3.52", data: "08/12/2026", mudou: "Parte nova no capítulo do Chat: **A Renata organiza o grupo de documentos** (todo dia útil às 18h35; diga de quem é cada arquivo pelo nome completo, código VMM ou CPF; ela guarda na pasta certa, diz o que falta e pergunta quando o dono não está claro). O grupo de documentos agora é o **Envio de Documentos**." },
    { versao: "3.51", data: "08/12/2026", mudou: "**Foto de fundo natural** no Vidro: a foto aparece com as cores originais no claro e no escuro; escolha nova **Véu da foto** (Nenhum, Leve, Forte) em Preferências > Vidro." },
    { versao: "3.50", data: "08/12/2026", mudou: "**Voltar para a tela como estava** também na **Agenda**, em **Clientes por perfil** e na **Base única**; no **Modo planilha**, o botão Filtros recolhe também a barra da planilha." },
    { versao: "3.49", data: "08/12/2026", mudou: "**Abrir em aba nova**: ficha do cliente, tarefa e intimação abrem sempre numa aba nova, em todo o sistema (busca do topo e sino também); em Minhas Tarefas e Intimações o cartão continua abrindo a janela. **Voltar para a tela como estava** agora vale também pelo menu e pelo F5 (limpa no Limpar filtros ou no menu da própria tela). Planilhas: botão **Modo planilha** (só a planilha, menu recolhido) e **Filtros**." },
    { versao: "3.48", data: "08/12/2026", mudou: "Manual em dia com as novidades de 01 a 08/12: **Para aprovar por caso** (Esperando você, Com as agentes, Para protocolar e Sem processo; Por caso, Lista e Quadro; o cartão que expande com a trilha e as decisões; retorno sugerido, documentos da ficha no pacote, onde está a petição aprovada, Já protocolei, Descartar e Renata pausada), **Pedir às agentes**, **Fazer agora e a fila**, **Uso das agentes**, busca e Subir autos em **Autos para baixar**, **Quem faz o quê**; ficha: **pastas por pessoa e por tese e os documentos que faltam** (lista do que cada tese exige e organizar documentos antigos); **Cálculo do PSS em 3 passos** com a SELIC do Banco Central e **Modelos > Cálculos**; **copiar** número, nome e CPF e o **botão do tribunal**; ficha em aba nova pela planilha; Preferências: cores novas, **Metalizado** por cor, claro **papel tingido**, letras legíveis e **papéis de parede** guardados no SAGA (o administrador fixa); botões novos; **texto da intimação organizado**; tela **Atualizações do SAGA**. Prints novos no sistema simulado." },
    { versao: "3.47", data: "02/12/2026", mudou: "Ponto: parte nova **Lançar férias e licenças por período** (Ponto > Cadastro): escolhe a pessoa e o período e o sistema marca todos os dias; dá para editar e desfazer." },
    { versao: "3.46", data: "30/11/2026", mudou: "Rótulos acertados com as telas (revisão de textos)" },
    { versao: "3.45", data: "28/11/2026", mudou: "Teses e oportunidades: como usar **IR e aposentadoria** e **Abono e Tema 1.233** no Mapa dos servidores e como revisar e gravar uma listagem na **Base única**." },
    { versao: "3.44", data: "28/11/2026", mudou: "Primeiros passos: como usar o calendário nos campos de data e a barra de páginas das listas." },
    { versao: "3.43", data: "23/11/2026", mudou: "Modelos: a coluna **Pastas** abre com tudo fechado; abrir uma pasta fecha as outras do mesmo nível; a coluna rola sozinha (a tela de trás não sobe) e as letras ficam tão fortes quanto as do menu lateral. **Planilhas** fica só como pasta dentro de Modelos (o item do menu lateral saiu)." },
    { versao: "3.42", data: "23/11/2026", mudou: "**Planilhas** como pasta de Modelos: lista de todas as planilhas (de clientes, do escritório, modelos de planilha e Planilhas Contábeis), busca e + Nova planilha. O editor abre em **tela inteira** com o botão **Voltar** e funções de planilha: caixa de nome, arrastar para preencher, ordenar, filtrar, congelar, cores da letra e do fundo, bordas, autossoma, clique direito, zoom e atalhos do Excel. Print novo no sistema simulado." },
    { versao: "3.41", data: "23/11/2026", mudou: "Teses e oportunidades: parte nova **Mapa dos servidores** (só o administrador): eventos do Portal da Transparência mês a mês com os meses em massa à parte, lista com a oportunidade de cada evento, clientes do SAGA com evento, conferência dos prováveis falecidos e exportação em CSV e PDF." },
    { versao: "3.40", data: "22/11/2026", mudou: "Modelos: a coluna da esquerda virou **uma árvore só**, como o explorador de arquivos: **Arquivos** > Petições (áreas e subpastas), Contestações (por tese), Papéis timbrados e as pastas da antiga Biblioteca; nomes inteiros, setinha para abrir e fechar, **busca única** em modelos, contestações e arquivos; no celular a árvore abre e fecha no alto. Print novo no sistema simulado." },
    { versao: "3.39", data: "22/11/2026", mudou: "Agenda: a parte **Ver a agenda no celular** ganhou o print (janela Agenda no celular, no sistema simulado) e as marcas; o aviso no sino 30 minutos antes vale também para cada data de um compromisso que se repete." },
    { versao: "3.38", data: "22/11/2026", mudou: "Ficha: parte nova **Linha do tempo do processo** (tudo o que aconteceu no processo numa lista: filtros por tipo, Só o importante, busca e Ver mais). Prints novos no sistema simulado: ficha (3 cartões e contatos; blocos e cartões Processo/Painel lateral; janela Criar pastas; janela Ler consulta com as miniaturas dos prints), Minhas Tarefas (quadro, menu de etiquetas e o botão **Filtros no celular**, parte nova), Captação (topo e lista com Por captador, Sem captador, Alterar… e Captador anterior), Painel geral (com Mais números recolhido) e Financeiro (aba Distribuição). Os prints agora aparecem inteiros, sem corte, também os de celular." },
    { versao: "3.37", data: "22/11/2026", mudou: "Manual em dia com as novidades de 19 a 21/11: capítulo **Para aprovar** refeito (Luísa e Renata; Pedidos para a Renata com Pode fazer, Depois e Não fazer e o Plano da peça; Ler e corrigir, Ver como vai sair, revisão da Luísa com o selo Revisada, Aprovar e Protocolei; Recados e Relatório em PDF; **Autos para baixar**); ficha em **3 cartões** (Cliente, Processo, Painel lateral) com o código para copiar; **Fazer petição** lendo os documentos do cliente; **Cálculo do PSS** lendo requisitório, espelho e demonstrativo (de onde veio cada dado; SELIC); **Planilhas e textos do SAGA**, **Editor de planilhas** e **Planilhas do PSS**; **Modelos** (petições, timbrados e arquivos; pastas; + Novo modelo, Importar pasta de petições, editor e A revisar); **Distribuição dos honorários** (Equipe e Jurídico) e **Meus honorários**; Minhas Tarefas (etiqueta Dar impulso processual, tarefa Manutenção: completar dados, botão Filtros no celular); Intimações (linha da Luísa com o prazo em dias úteis, Prazo vencendo, repetida CNJ × e-mail); Captação (Alterar…, Sem captador, Captador anterior, gráfico Por captador; passagem sozinha para o Jurídico; pré-validados do prêmio); Chat (grupo Recebimento de documentação); login (**Manter conectado**; login diário); botão **?** de ajuda; PDF com texto para selecionar e copiar; Painel geral (Mais números recolhido); SAGA no Claude (ferramentas novas); Saúde do sistema e Armazenamento; permissões novas. Prints novos no sistema simulado." },
    { versao: "3.36", data: "21/11/2026", mudou: "Agenda: **Ver no celular** (link pessoal para o Google Agenda e o iPhone, só leitura, com lembrete; Gerar link novo / Desligar) e aviso no **sino 30 minutos antes** de cada compromisso." },
    { versao: "3.35", data: "21/11/2026", mudou: "Preferências em **abas**: Aparência (tema, cor e letra), Vidro (só com cor de vidro), Tela (efeitos, cadeado, tela inicial e as escolhas que acompanham a conta), Avisos e sons e, para o administrador, Equipe (cores da equipe). A aba escolhida fica lembrada." },
    { versao: "3.34", data: "21/11/2026", mudou: "Ficha do cliente: **Telefones, E-mails e Endereços** do topo abrem e recolhem cada um pelo título (com a contagem; fechado mostra só o principal), [[Recolher todos]]/[[Abrir todos]], lembrado na sua conta. Botão [[Ler consulta (PDF ou captura de tela)]] no topo: a leitura preenche os contatos do alto da ficha (\"Não validado\") e a Localização sem repetir o que já existe, e anota um resumo no processo; o arquivo não é guardado." },
    { versao: "3.33", data: "19/11/2026", mudou: "Gráficos: padrão único para todos, **Metal escovado** (rosca como sempre e as cores do tema). O quadro Gráficos saiu das Preferências." },
    { versao: "3.32", data: "19/11/2026", mudou: "Gráficos: a escolha de Preferências > Gráficos passa a valer em TODAS as telas, inclusive Intimações e as planilhas do Jurídico e da Captação, e em qualquer gráfico novo. As três escolhas ficam em caixas numeradas. O SAGA confere sozinho se há versão nova e recarrega a tela (ou avisa Atualizar agora)." },
    { versao: "3.31", data: "19/11/2026", mudou: "Preferências > **Gráficos** reorganizado: cartões coloridos com a prévia de cada acabamento, formato da rosca e cores das fatias lado a lado, e o botão **Aplicar no sistema** (antes a escolha valia sem botão e parecia não ter efeito)." },
    { versao: "3.30", data: "19/11/2026", mudou: "Preferências: novo quadro **Gráficos** com seis acabamentos para as roscas e barras (Como hoje, Metal escovado, Cromo polido, Esmalte com friso, Vidro metalizado, Titânio acetinado), formato da rosca (Como hoje ou Premium) e cores das fatias (Tons do tema ou Cores variadas). Cada pessoa escolhe o seu." },
    { versao: "3.29", data: "19/11/2026", mudou: "Preferências: botão **Usar as escolhas deste aparelho em todos** (manda para a conta tudo o que está neste aparelho, inclusive a foto de fundo). Conserto: quando o celular abria primeiro, cada aparelho ficava com as escolhas antigas dele; agora, nas escolhas antigas, vale a do computador." },
    { versao: "3.28", data: "19/11/2026", mudou: "AS ESCOLHAS ACOMPANHAM A CONTA: tema claro/escuro, cor, fundo do Vidro e a **foto de fundo**, fundo animado, efeitos de movimento, grupos do menu, blocos da ficha e as visões das telas valem em qualquer aparelho (entrar pelo celular ou por outro computador mostra igual; a última mudança vence). Ficam só no aparelho: menu recolhido do computador, largura das colunas e o modo da planilha no celular." },
    { versao: "3.27", data: "19/11/2026", mudou: "Vidro: fundo novo **Limpo** (só a cor do tema, sem desenho). Fundos animados: saíram Planeta e aurora, Radar holográfico, Horizonte neon e Túnel de luz; ficam Brasas, Rede, Circuito, Chuva de código, Viagem pelas estrelas, Galáxia e Constelações." },
    { versao: "3.26", data: "19/11/2026", mudou: "Vidro: 8 fundos animados novos em Preferências > Fundo animado: Chuva de código, Viagem pelas estrelas, Galáxia, Planeta e aurora, Radar holográfico, Horizonte neon, Constelações e Túnel de luz, na cor do tema; o Circuito de luz passou a mostrar todos os pulsos." },
    { versao: "3.25", data: "19/11/2026", mudou: "Tela nova Meu dia > PARA APROVAR (Escritório de agentes): o Agente: Triagem classifica o que chega (intimações, andamentos do CNJ, pedidos) com o prazo em dias úteis e o Agente: Manutenção entrega o relatório do dia; o Dr. Victor e a Hevelyn aprovam, mandam ajustar ou reprovam; aprovar cria a tarefa. Regras do Escritório de agentes (nada sai para fora sem aprovação; o agente para na assinatura; senhas só no Chrome/Google)." },
    { versao: "3.24", data: "19/11/2026", mudou: "CORES NOVAS: grupo **Paletas** em Preferências > Cor do tema, com 8 cores tiradas das paletas que o Dr. Victor escolheu: Rubi, Bordô, Ouro, Lima, Aço, Marsala, Café e Mel, cada uma em Normal e Vidro, no claro e no escuro. Começam liberadas só para o administrador (ele libera para a equipe em Cores da equipe)." },
    { versao: "3.23", data: "19/11/2026", mudou: "Ficha do cliente ORGANIZADA E RETRÁTIL: cada bloco (Processo, Dados do processo, Recursos, Andamentos do CNJ, Listas de verificação, Atendimentos, Comentários, Retorno, Partes, Responsável, Pastas, Tarefas, Pagamentos, Notas, Ações...) abre e recolhe pelo título, com um resumo quando fechado; [[Abrir tudo]] e [[Recolher tudo]]; Colunas: As duas, Só a do meio ou Só a lateral (a que fica ocupa a largura toda); [[Organizar blocos]]: o que aparece, a ordem e a coluna de cada bloco. Tudo lembrado neste navegador; o cartão de cima com o nome fica sempre fixo. MODO CLARO COM A COR: no claro, fundo, painéis e menu ficam tingidos da cor do tema (cada cor bem diferente da outra) e o claro inverte o escuro: a barra de cima fica escura na cor do tema e o menu lateral fica claro, com a letra escura." },
    { versao: "3.22", data: "19/11/2026", mudou: "TELA DE ENTRADA NOVA (Vidro tecnológico, escolhida pelo Dr. Victor): cartão de vidro com a rede de pontos de luz no fundo, botão Entrar, Mostrar a senha, Entrar com o Google, Esqueci a senha e o erro à vista acima do botão. Nenhuma tela do sistema aparece antes de o login ser conferido (aviso \"Conferindo o seu login…\"). Com uma janela aberta, a tela de trás não rola." },
    { versao: "3.21", data: "19/11/2026", mudou: "Ficha do cliente: parte nova PAGAMENTOS E PARCELAS (honorários parcelados, acordo, pensão; cliente com ou sem processo). Pagou A MENOS: somar a diferença na próxima parcela, criar uma parcela só com a diferença ou dar desconto (com motivo). Pagou A MAIS: abater das próximas ou das últimas parcelas. Desmarcar desfaz. Extrato em PDF de cada pagamento." },
    { versao: "3.20", data: "18/11/2026", mudou: "NÚMEROS NO MENU: cada item mostra quantas coisas esperam por você (Minhas Tarefas, Intimações de hoje, Agenda, Pedidos do Saga IA, Notas compartilhadas, Teses e oportunidades, Relatórios a preparar, Pedidos de busca, Chat e, para o administrador, Sugestões novas); vermelho = pede ação; grupo fechado mostra a soma; com o menu recolhido o número fica em cima do ícone. CHAT: @ vermelho na conversa em que você foi marcado, abas Não lidas e Marcações, e a conversa abre na mensagem que marcou você. SONS em Configurações > Preferências > Sons (mensagem nova e marcação ligados; intimação nova e aviso urgente desligados; volume; botão para ouvir)." },
    { versao: "3.19", data: "18/11/2026", mudou: "Tela nova Processos > RELATÓRIOS: pedir o relatório processual do cliente, acompanhar (pedido, em preparação, pronto, enviado ao cliente) e ver na hora QUANDO foi o último relatório enviado, em verde, amarelo ou vermelho; o relatório fica na pasta \"Relatórios processuais\" da ficha e aparece nos dois lugares; na ficha, o quadro Relatórios em cada processo; avisos no sino; o Claude (SAGA no Claude) também consulta e registra." },
    { versao: "3.18", data: "17/11/2026", mudou: "Minhas Tarefas: passar o mouse no cartão não aumenta mais o cartão nem empurra os outros; tipo, quem passou a tarefa, compartilhamento e os atalhos Ficha e Intimações ficam na janela da tarefa (clique no cartão)." },
    { versao: "3.17", data: "17/11/2026", mudou: "Teses e oportunidades: botão [[Editar público]] no cartão de cada tese abre uma janela só com o público (quem tem direito, esfera, pessoa, situação, órgão, cargo, UF, anos, o que precisa ter, quem não pode, prazo); nos cartões, \"PF\" e \"PJ\" agora aparecem como \"Pessoa física\" e \"Empresa\" (para não confundir com Polícia Federal)." },
    { versao: "3.16", data: "17/11/2026", mudou: "Teses e oportunidades: a Prateleira recebeu a planilha de produtos do escritório (84 produtos; ideias sem material como \"Ideia\"); cada cartão mostra a Classificação (viabilidade, ticket, escalável), as páginas do site e a pasta no Google Drive, com os links do áudio, vídeo, mapa mental, slides e resumo do NotebookLM; \"Organizar opções\" edita também viabilidade, ticket e escalável." },
    { versao: "3.15", data: "17/11/2026", mudou: "PAINEL GERAL (novo nome do 1º item do menu): prazo fatal nos próximos 5 dias, atrasados e para hoje; faixa dos robôs (administrador); cartões de Meu dia, Intimações, Jurídico, Captação, Dinheiro, Prêmio e Equipe que levam à lista certa; produtividade por pessoa. MENU reorganizado (Meu dia primeiro; nomes curtos; Precatórios em Processos; Editor de PDF em Gestão; itens novos Relatórios, Parceiros e Modelos). Tela nova PARCEIROS (ANCREF, Sarmento e quem indica)." },
    { versao: "3.14", data: "17/11/2026", mudou: "Ficha do cliente: cada aba de processo mostra só os documentos DAQUELE processo; documento PESSOAL (RG, CPF, comprovante, certidão...) é marcado pelo botão do cartão de identidade ao lado do documento, com o dono (cliente ou herdeiro/parte), e aparece no quadro \"Documentos pessoais\" de toda aba em que essa pessoa é parte; [[Puxar de outra pessoa]] traz para a aba os documentos pessoais de outra pessoa da ficha sem copiar o arquivo; [[Tirar desta aba]] só desfaz a ligação." },
    { versao: "3.13", data: "17/11/2026", mudou: "Cores em dobro: cada cor tem a versão Normal e a versão Vidro, escolhida dentro do cartão (Clássicos, Tecnológicos e Campanhas); cor nova Ônix (preto e cinza); no Vidro, fundo animado (Brasas de neon, Rede de dados, Circuito de luz) com intensidade e velocidade." },
    { versao: "3.12", data: "17/11/2026", mudou: "Ficha do cliente: [+ Pasta] abre a janela Criar pastas, com uma caixa de marcar em cada pasta pré-pronta (Documentos pessoais, Documentos processuais, Petições, Requisitório, Planilhas, Relatórios, Relatórios processuais, Outras): cria só as marcadas e a que já existe aparece \"já existe\"; pasta livre na mesma janela; o administrador organiza a lista ali mesmo. Leitura da consulta (Lemit, Data Solution) também por PRINT da tela: cole com Ctrl+V (ou solte a imagem), vários prints de uma vez, na ficha > Localização e em Pedidos de busca; os prints não são guardados." },
    { versao: "3.11", data: "17/11/2026", mudou: "CADEADO na barra de cima (trava contra voltar sem querer: travado, o botão de voltar do mouse e a seta do navegador não saem da tela; automático depois de 20 segundos, manual ou desligado em Preferências); VOLTAR SEM PERDER OS FILTROS em Minhas Tarefas, nas planilhas do Jurídico e da Captação e em Intimações (abrir pelo menu continua limpo); \"Pedidos do Claude\" passou a se chamar \"Pedidos do Saga IA\"." },
    { versao: "3.10", data: "17/11/2026", mudou: "Teses e oportunidades: botão \"Mostrar gráficos\" nas abas Atualizações, Prateleira e Radar (barras por situação, área, esfera e pessoa, para quem, material, tipo, impacto, por tese e por mês; clicar numa barra filtra a tela); o cartão de cada tese abre organizado (resumo em destaque, prazo e \"quem não pode\" em destaque, público, vídeos e anexos ao lado, \"+ Anexar documento\"); cada tese tem a sua cor." },
    { versao: "3.9", data: "17/11/2026", mudou: "Ponto > Acessos: internet (IP) autorizada fica liberada de vez para toda a equipe, sem pedido nem aviso, em qualquer computador; o \"Autorizar só hoje\" saiu; autorizar uma internet resolve os outros pedidos dela; as entradas do administrador nunca geram aviso; \"Tirar autorização\" da internet na mesma tela." },
    { versao: "3.8", data: "17/11/2026", mudou: "Teses e oportunidades: cada produto da Prateleira ganhou o PÚBLICO DA TESE (esfera federal/estadual/municipal, pessoa física ou empresa, situação, órgão, cargo, UF, anos de ingresso e de aposentadoria, \"aposentado há menos de N anos\", idade, o que precisa ter, quem não pode, prazo e onde achar), explicação completa e vídeos, áudios e links (Drive, YouTube, NotebookLM); filtros por esfera e por pessoa física/empresa; \"Achar clientes para uma tese\" já abre Clientes por perfil com o público da tese aplicado (\"Tirar o público da tese\" volta ao que era)." },
    { versao: "3.7", data: "16/11/2026", mudou: "Nova tela Comunicação > Normas e prêmio: Normas da Captação, Como funciona o Prêmio da Captação (níveis, platô, plus, peso da tese, prêmio cruzado, meta da equipe), Meu progresso com a barra até o platô, Validar (Dr. Victor e Hevelyn) e Painel geral com fechamento do mês e PDF." },
    { versao: "3.6", data: "16/11/2026", mudou: "Editor de PDF refeito: tela inicial com todas as funções em cartões; Word para PDF, Imagens para PDF e PDF para imagem no próprio computador; Comprimir corrigido (antes podia AUMENTAR o arquivo: agora o texto continua texto e, se não diminuir, avisa e fica o original); depois de cada operação: Guardar na pasta do cliente (escolhendo cliente, processo e pasta), Baixar, Compartilhar (aplicativo ou link do SAGA com prazo) e Fazer outra operação com este arquivo." },
    { versao: "3.5", data: "14/11/2026", mudou: "Disparos de e-mail v2: três identidades (VMM, ANCREF, Sarmento) com logo e assinatura certa (ANCREF sempre em nome da instituição), caixa e modelo da mesma identidade, botão \"Não quero mais receber estes e-mails\" de 1 clique, linha de prévia, quadro \"Seu processo\", próximo passo, aviso antigolpe, como funciona, perguntas rápidas e transparência; pastas Pesquisa > Busca e Espelhos do TRF criadas sozinhas na ficha." },
    { versao: "3.4", data: "14/11/2026", mudou: "Disparos de e-mail: o e-mail sai bonito (faixa com a marca, destaque, botões Falar no WhatsApp e Responder, assinatura e rodapé), com IDENTIDADES (VMM, ANCREF...); anexo do espelho do tribunal achado sozinho na pasta do cliente (ou documentos escolhidos na ficha); Enviar um teste para mim; resultado do Rodar agora à vista e Enviar agora mesmo (administrador); disparos todos os dias; o código do cliente não vai mais no e-mail." },
    { versao: "3.3", data: "14/11/2026", mudou: "Situação da ação \"Protocolar novamente\" (processo extinto que precisa de novo protocolo): tarefa automática para o responsável e atalho \"Protocolar novamente (N)\" na planilha do Jurídico." },
    { versao: "3.2", data: "14/11/2026", mudou: "Menu da esquerda: os grupos (Processos, Meu dia, Comunicação, Gestão, Administração) também abrem e fecham com o menu recolhido (a linha fina com a setinha) e com o menu aberto por cima pelo mouse." },
    { versao: "3.1", data: "14/11/2026", mudou: "SAGA no Claude: guardar na pasta do cliente o documento que você passa ao Claude na conversa (o Claude manda um link do SAGA; você toca, escolhe o arquivo no celular ou no computador e ele cai direto na ficha, na pasta certa)." },
    { versao: "3.0", data: "14/11/2026", mudou: "Tela nova Disparos de e-mail (menu Processos): escolher clientes, pôr na fila e o SAGA manda sozinho o e-mail com o modelo da tese, pelos remetentes cadastrados (Gmail, Locaweb, Hostinger...), com limite por manhã e por tarde; erros com o motivo, \"Não enviar mais\" e o bloco E-mails enviados na ficha do cliente." },
    { versao: "2.9", data: "14/11/2026", mudou: "Ficha: \"Organizar campos\" em Dados do Processo (escolher quais campos ficam à vista e em que ordem; cada um salva a sua, o administrador salva o padrão do escritório; uma para o Jurídico e outra para a Captação); Andamentos no tribunal (CNJ) mostram só os 2 mais recentes, o resto em Ver todos." },
    { versao: "2.8", data: "14/11/2026", mudou: "Biblioteca: Timbrados e modelos. Os papéis timbrados da Victor Morais Advocacia, da ANCREF e da Sarmento ficam guardados no SAGA, e os modelos de petição geram o Word e o PDF já no papel timbrado, no Padrão VMM, aqui no próprio computador." },
    { versao: "2.7", data: "14/11/2026", mudou: "Minhas Tarefas e Intimações: o número do processo fica sempre à vista no cartão (não só ao passar o mouse), com pontos e traço, e o Ctrl+F do navegador acha o processo pelo número; a etiqueta continua sempre à vista." },
    { versao: "2.6", data: "14/11/2026", mudou: "Jurídico: botão \"Sem número CNJ (N)\" (processos ativos sem número válido, para completar um por vez) e o selo \"número inválido\" na célula; Captação: lotes semanais com meta (\"Meu lote\" com a meta do dia para cada localizador; para o administrador, o quadro Lotes da Captação com configurar, entregar e desfazer)." },
    { versao: "2.5", data: "14/11/2026", mudou: "Minhas Tarefas: o administrador muda a ordem das etiquetas pelas setinhas do menu; os botões Dar impulso processual e Pedidos do Claude ficam só no menu de etiquetas; a situação da tarefa volta a aparecer no cartão. Notas: as etiquetas ficam sempre à vista, também na lista do celular." },
    { versao: "2.4", data: "14/11/2026", mudou: "Minhas Tarefas mais organizada: números, gráficos e calendário recolhidos em \"Mostrar resumo\"; uma barra de filtros (Busca, Etiqueta, Responsável, Prazo e \"Mais filtros\"); menu de etiquetas sempre à vista, com a quantidade de tarefas abertas, os atalhos Dar impulso processual e Pedidos do Claude e, para o administrador, criar, renomear, mudar a cor e tirar etiqueta da lista; cartão mais limpo (o resto aparece ao passar o mouse)." },
    { versao: "2.3", data: "13/11/2026", mudou: "SAGA no Claude liberado para toda a equipe: passo a passo para ligar o conector no seu Claude (cada um com o próprio login e as próprias permissões)." },
    { versao: "2.2", data: "13/11/2026", mudou: "Tela nova Editor de PDF (menu Processos): juntar, separar, tirar, girar e reordenar páginas, numerar, escrever texto, tapar área e reduzir o tamanho, tudo no próprio computador (o arquivo não vai para nenhum site); na ficha, o PDF guardado abre no editor e o resultado volta como documento novo." },
    { versao: "2.1", data: "12/11/2026", mudou: "Tela nova Precatórios e RPV (menu Gestão): situação do requisitório de cada processo do Jurídico, aviso de pagamento liberado e dinheiro a entrar por mês e por ano; colunas novas do requisitório na planilha do Jurídico." },
    { versao: "2.0", data: "12/11/2026", mudou: "Cores novas do tema: Novembro Azul, Rosa (Outubro Rosa) e Natal, cada uma com claro e escuro; Tema do mês: o administrador liga e o SAGA troca a cor da equipe sozinho no mês de cada campanha." },
    { versao: "1.9", data: "12/11/2026", mudou: "Jurídico: selo \"sem resumo\" no nome do cliente e o filtro \"Sem resumo do agente\"; Intimações: a janela mostra o resumo do agente (situação, próximo passo, prazo e última movimentação) e avisa quando a intimação é mais nova que o resumo." },
    { versao: "1.8", data: "12/11/2026", mudou: "Menu da esquerda em cinco grupos (Processos, Meu dia, Comunicação, Gestão e Administração), com os nomes sempre numa linha; menu da foto só com Meu perfil, Preferências, Segurança e Sair (o Manual e as Sugestões ficam no menu da esquerda); Minhas Tarefas com o atalho \"Dar impulso processual\"; Painel geral com os processos parados e os processos sem o resumo do agente que abrem a lista e a ficha." },
    { versao: "1.7", data: "11/11/2026", mudou: "Cliente repetido: ao cadastrar, o SAGA procura ficha com o mesmo CPF, o mesmo nome ou nome parecido e abre a janela \"Essa pessoa já tem ficha?\" (\"Usar esta ficha\"); mesmo CPF não cria outra; ficha separada só com o motivo escrito." },
    { versao: "1.6", data: "11/11/2026", mudou: "Minhas Tarefas: o atalho do tribunal (copia o número e abre o processo no site do tribunal) fica à vista no cartão, na Lista e na janela da tarefa (\"Site do tribunal\"), como nas Intimações." },
    { versao: "1.5", data: "11/11/2026", mudou: "Ponto: aba Acessos e coluna \"Entrou no sistema\" (só o administrador), com o aviso no sino na primeira entrada do dia de cada colaborador." },
    { versao: "1.4", data: "11/11/2026", mudou: "Chat Interno: em \"+ Nova conversa ou grupo\", a lista dos colegas já aparece aberta para escolher (uma pessoa na conversa direta; várias no grupo)." },
    { versao: "1.3", data: "11/11/2026", mudou: "Minhas Tarefas: coluna sempre do tribunal do processo, coluna \"Automática\", colunas sem tarefa aberta ficam ocultas (linha \"Mostrar\"), etiqueta do estado e botão do tribunal no cartão, janela da tarefa em duas partes. Intimações: Justiça Federal na coluna do TRF com a etiqueta do estado, tribunais sem intimação aberta ocultos, link de cada seção do e-Proc. Primeiros passos: o menu da esquerda fica no lugar ao trocar de tela." },
    { versao: "1.2", data: "11/11/2026", mudou: "Manual com capítulos e partes que abrem e fecham e índice que recolhe; Sugestões de melhoria em Cartões, Kanban e Lista, com filtros de situação e de quem sugeriu; Treinamentos: o administrador exclui." },
    { versao: "1.1", data: "10/11/2026", mudou: "Teses e oportunidades: botão \"Achar clientes para esta tese\"; Clientes por perfil abre já filtrado pela tese." },
    { versao: "1.0", data: "10/11/2026", mudou: "Primeira versão: todas as telas e regras do SAGA até esta data." }
  ],

  pop: {
    objetivo: "Padronizar o uso do SAGA por toda a equipe: onde cada informação fica, como cada tarefa é feita no sistema e quais são as regras do escritório que o sistema segue. Quem seguir este procedimento trabalha do mesmo jeito que os colegas, e o Dr. Victor encontra tudo no mesmo lugar.",
    aplicacao: "Vale para todas as pessoas que usam o SAGA (administração, Jurídico, Captação, Administrativo, Marketing, estagiários e Diretoria), em qualquer computador ou celular. Os capítulos dizem quem usa cada tela; alguma tela pode não aparecer no seu menu porque depende de permissão.",
    responsabilidades: [
      ["Administrador geral (Dr. Victor)", "Aprova este POP e as mudanças nele; libera e retira permissões; é o único que apaga ou exclui qualquer coisa no sistema; cuida das listas de opções (menus), dos colaboradores e das configurações do escritório."],
      ["Jurídico", "Mantém os processos do Jurídico em dia: ficha, situação, etiquetas, prazos, intimações, tarefas, recursos e comentários."],
      ["Captação", "Cuida da lista da Captação: localizar e contatar clientes, registrar cada contato, andar com as etapas do funil e cadastrar os processos novos."],
      ["Administrativo", "Atende os pedidos de busca (Lemit, Data Solution), cuida das cartas e apoia a equipe nos cadastros."],
      ["Marketing", "Envia artes e vídeos para aprovação, cuida das campanhas e da origem dos clientes."],
      ["Todos", "Bater o ponto; registrar no SAGA tudo o que fizer com o cliente ou com o processo (nada fica só no WhatsApp ou de cabeça); manter a senha em segredo; avisar o administrador quando algo estiver errado ou faltar acesso."]
    ],
    definicoes: [
      ["SAGA", "O sistema do escritório. Abre no navegador (Chrome, Edge) pelo endereço que o administrador passou."],
      ["Ficha do cliente", "A página de uma pessoa: dados, telefones, endereços, processos, localização, documentos, conversas e histórico."],
      ["Processo", "Cada ação ou possibilidade de ação de um cliente. Um cliente pode ter vários processos (ex.: PSS e PASEP)."],
      ["Fase", "Onde o processo está no escritório: **Captação** (ainda não fechou com o escritório) ou **Jurídico** (contratado: protocolar e acompanhar)."],
      ["Etapa do funil", "Em que ponto da conversa com o cliente da Captação o processo está (Não iniciado, Localizando, Em contato...)."],
      ["Situação da ação", "Como o processo está na Justiça (ex.: Protocolada, Sentença, Encerrada)."],
      ["Etiqueta", "Marca curta e colorida para achar e filtrar processos (ex.: Requisitório OK)."],
      ["Intimação", "Publicação do tribunal (Diário eletrônico ou e-mail do tribunal) que chega sozinha no SAGA."],
      ["Andamento do CNJ", "Movimento do processo no tribunal (despacho, sentença, RPV...), trazido sozinho pelo SAGA da base pública do CNJ."],
      ["Recurso", "Agravo, apelação, embargos e outros. Ficam DENTRO do processo de onde saíram; não viram processo novo."],
      ["Tarefa", "Algo a fazer, com responsável e prazo. Pode ser pessoal ou ligada a um processo."],
      ["Sino", "O sininho no alto da tela: avisos que são para você (menções, tarefas, intimações, pedidos...)."],
      ["Permissão", "O que cada pessoa pode ver e fazer. Quem libera é o administrador, no Painel de permissões."],
      ["Registro de atividades", "Lista de tudo o que foi feito no SAGA: quem, quando e o que mudou (valor antes e depois)."]
    ],
    regras: [
      "**Só o administrador apaga.** Colaborador não apaga, não exclui e não remove nada (nem o que ele mesmo escreveu). Errou? Edite. Toda edição fica no Registro de atividades, com o valor antes e depois.",
      "**Tudo no sistema.** Contato com cliente, conversa, prazo, documento pedido, decisão: registre na ficha (contato, comentário, tarefa). O que não está no SAGA não aconteceu.",
      "**Não digite pontos, traços nem barras.** CPF, CNPJ, número do processo, telefone, CEP, valores em R$, % e datas se formatam sozinhos enquanto você digita.",
      "**Use os menus.** UF, etiquetas, situações, tipos e categorias são escolhidos no menu. Falta uma opção? Quem pode cria no próprio menu ([[+ Nova opção]]); quem não pode pede ao administrador. Remover uma opção só a tira do menu: o histórico continua.",
      "**Sigilo e dados pessoais (LGPD).** Guarde só o que o trabalho precisa. Renda, score, consumo, veículos e empresas das consultas de busca NÃO entram no SAGA. Processo em sigilo só aparece para quem tem permissão. Para gravar a tela ou mostrar a alguém de fora, ligue o **modo privacidade** (o olho no alto da tela).",
      "**Senha é pessoal.** Não empreste o seu acesso nem anote a senha em papel. Ao sair do computador, use [[Sair do sistema]] no menu da foto.",
      "**Ponto todo dia.** Bata a entrada, as pausas e a saída no Ponto. Esqueceu? Faça a justificativa no mesmo dia.",
      "**Documentos dos clientes.** Hoje ficam no Google Drive do escritório. Quando o sistema estiver pronto para isso, irão para as pastas de cada cliente no SAGA (o administrador avisa).",
      "**Viu algo errado ou tem uma ideia?** Use **Sugestões de melhoria** (menu da esquerda, em Comunicação). Não mude o jeito de trabalhar por conta própria."
    ]
  },

  capitulos: [
    /* ----------------------------------------------------------------- */
    { id: "inicio", titulo: "Primeiros passos", quem: "Todos",
      resumo: "Entrar no sistema, conhecer a tela, achar qualquer cliente pela busca, ver os avisos e ajustar o SAGA do seu jeito.",
      secoes: [
        { id: "entrar", titulo: "Entrar no sistema",
          quando: "Quando o colaborador começa o dia ou abre o SAGA num computador novo.",
          passos: [
            "Abra o endereço do SAGA no navegador (Chrome ou Edge).",
            "**Com o Google** (o jeito mais rápido): clique em [[Entrar com o Google]] e escolha a conta do Google do seu **e-mail cadastrado no escritório**. Não precisa digitar a senha do SAGA.",
            "**Com e-mail e senha**: clique em **Entrar com e-mail e senha** (a parte abre embaixo), digite o seu **e-mail** e a sua **senha** dentro dos quadrados (o **Mostrar** ao lado da senha deixa ver o que foi digitado) e clique em [[Entrar]].",
            "**Manter conectado** (dentro da parte de e-mail e senha): marque a caixinha só no SEU computador ou celular; a escolha vale também quando você entra pelo Google. Para o administrador e para quem é liberado do login diário, o SAGA não sai mais sozinho por tempo sem uso naquele aparelho (só pelo Sair ou por \"Sair de todos os aparelhos\"). Para os outros colaboradores continuam as regras do escritório (saída às 20h e 30 minutos sem uso fora do horário).",
            "O SAGA abre sempre no **Ponto**: aproveite e bata o ponto.",
            "Se algo estiver errado (e-mail ou senha que não conferem, sem internet), o motivo aparece em vermelho logo acima do botão [[Entrar]]; o erro do Google aparece embaixo do botão do Google.",
            "Esqueceu a senha? Abra **Entrar com e-mail e senha**, clique em **Esqueci a senha**, confira o e-mail e siga o link que chega (veja também o spam).",
            "No rodapé da tela de entrada ficam os links **Política de privacidade** (da equipe: o que o SAGA guarda de cada colaborador e os cuidados com os dados dos clientes) e **para os clientes** (que dados o escritório guarda e como o cliente pede uma cópia ou uma correção)."
          ],
          img: "login",
          marcas: ["Entrar com o Google (escolha a conta do seu e-mail cadastrado).", "Entrar com e-mail e senha: clique para abrir a parte de baixo.", "E-mail de acesso.", "Senha (pessoal, não empreste; Mostrar deixa ver o que foi digitado).", "Manter conectado (só no seu aparelho; vale também para o Google).", "Esqueci a senha: manda o e-mail para criar uma senha nova.", "Entrar."],
          dicas: ["Primeiro acesso: você recebe um convite por e-mail do administrador. Abra o link, crie a senha e preencha os seus dados.", "Pelo Google só entra o e-mail que está cadastrado na equipe do escritório. Se aparecer \"Este e-mail não está cadastrado na equipe\", escolha a outra conta do Google ou fale com o administrador."],
          atencao: ["O administrador pode limitar o acesso por horário e por local. Fora do combinado, o SAGA avisa e não deixa entrar.", "Se ficar muito tempo parado, o SAGA sai sozinho por segurança: é só entrar de novo.", "Nunca marque **Manter conectado** em computador de outra pessoa ou de uso público.", "Nenhuma tela do sistema aparece antes de o login ser conferido. Se a internet estiver lenta ao abrir, aparece só \"Conferindo o seu login…\" (e o motivo, se não conseguir): espere ou clique em \"Ir para a tela de entrada\"."]
        },
        { id: "tela", titulo: "Conhecer a tela",
          quando: "Para se localizar em qualquer tela do SAGA: a barra do alto e o menu da esquerda são sempre os mesmos.",
          passos: [
            "No **menu da esquerda**, no alto, fica o **Painel geral** (a visão do escritório inteiro). Abaixo, as telas em grupos que abrem e fecham: **Meu dia** (Ponto, Minhas Tarefas, Intimações, Agenda, Pedidos do Saga IA, Para aprovar, Notas, Meus honorários), **Processos** (Jurídico, Captação, Precatórios e RPV, Clientes por perfil, Teses e oportunidades, Relatórios, Parceiros, Pedidos de busca, Autos para baixar, Cartas, Disparos de e-mail), **Gestão** (Financeiro, Marketing, Colaboradores, Modelos, Editor de PDF), **Comunicação** (Chat, Normas e prêmio, Treinamentos, Manual, Sugestões) e **Administração** (só o administrador). Só aparece o que você tem permissão para ver. Clique no nome do grupo para abrir ou fechar; com o menu **recolhido** (só os ícones), cada grupo vira uma linha fina com a setinha, que também abre e fecha o grupo. A escolha fica guardada neste navegador.",
            "No alto, da esquerda para a direita: o botão do menu, a **logo do escritório** (o monograma VMM e \"Victor Morais · Advocacia\", na cor do seu tema; no celular aparece só o monograma), a **busca**, quem está online, o **sino**, a **estrelinha do Saga IA** (abre o Saga IA ao lado, sem sair da tela; também com Alt+I), o **?** (ajuda), o **cadeado** (trava contra voltar sem querer), o **olho** (modo privacidade), atualizar, o **tema** (claro ou escuro) e a sua **foto**.",
            "**Ajuda da tela**: o botão **?** no alto (ou as teclas Shift + ?) abre este Manual já na parte da tela em que você está. Ctrl+clique abre o Manual em outra aba.",
            "Os números ao lado dos itens do menu (Agenda, Minhas Tarefas, Chat) mostram o que há para hoje ou o que não foi lido.",
            "Se uma tela não conseguir ler os dados (internet caiu, banco demorou), ela mostra **o motivo** e o botão [[Tentar de novo]], em vez de ficar parada em \"Carregando\".",
            "O menu da esquerda **fica no lugar** quando você troca de tela (não volta para o topo). Com o mouse em cima dele, a roda do mouse rola só o menu, sem mexer na página.",
            "**Botões** (desde 03/12): os botões são **só o nome**, sem caixa (ganham um fundo leve ao passar o mouse). O botão **escolhido** (aba, filtro, visão) fica dentro de uma **pílula fina** na cor do tema. Botão de **perigo** (excluir, reprovar, descartar) fica em vermelho. Alguns prints deste Manual ainda mostram os botões com caixa, do visual anterior: a posição e o nome são os mesmos.",
            "**Perguntas e confirmações** (desde 25/12): quando o SAGA pede uma confirmação (\"Tirar da lista?\") ou um texto (o nome de uma opção nova, os números para copiar), abre uma **janela do próprio SAGA**, nas cores do seu tema, no computador e no celular. O botão leva o **nome da ação** ([[Tirar da lista]], [[Criar]]), não \"OK\"; **Enter** confirma e **Esc** cancela."
          ],
          img: "topo",
          marcas: ["Abre e fecha o menu da esquerda (no celular, o menu fica escondido aqui).", "Logo do escritório (monograma VMM), na cor do tema.", "Busca: cliente, CPF, processo, telefone, e-mail ou endereço.", "Sino: os seus avisos.", "Saga IA ao lado (Alt+I).", "Ajuda: abre este Manual na parte da tela.", "Cadeado (trava contra voltar sem querer) e olho (modo privacidade: esconde nomes, CPF, números e valores para gravar a tela).", "Tema claro ou escuro.", "Sua foto: menu com perfil, preferências e sair."]
        },
        { id: "tela_celular", titulo: "A barra de cima no celular",
          quando: "Quando você usa o SAGA pelo celular.",
          passos: [
            "No celular, a barra de cima mostra só o botão do menu, o monograma, a **busca** (lupa), o **sino** e a sua **foto**.",
            "Toque na **foto** para achar, em **Esta tela**: [[Ajuda desta tela]], [[Atualizar]], [[Mudar para o modo escuro]] (ou claro), [[Ocultar os dados dos clientes]] e [[Travar a tela]] (o cadeado).",
            "Nas janelas, os botões [[Cancelar]] e [[Salvar]] ficam sempre à vista, embaixo, mesmo quando o formulário é comprido e rola por dentro."
          ],
          img: "topo_celular",
          marcas: ["Sua foto: abre o menu.", "Ajuda desta tela (abre este Manual na parte da tela).", "Modo claro ou escuro.", "Travar a tela (cadeado); travada, aparece Destravar a tela."]
        },
        { id: "calendario_campos", titulo: "Usar o calendário nos campos de data",
          quando: "Para preencher ou mudar uma data em qualquer tela do SAGA, inclusive se o campo também pedir a hora.",
          passos: [
            "Clique ou toque no botão de **calendário** ao lado do campo. Na grade de dias, as setas do painel voltam ou avançam um mês.",
            "Clique no nome do **mês** para ver os 12 meses do ano. Clique no **ano** para ver 20 anos de uma vez. Nessa grade, cada seta pula 20 anos. Ao escolher um ano, o painel mostra os meses. Escolha o mês e depois o dia.",
            "Use [[Hoje]] para preencher a data de hoje. Nos campos de data e hora, o botão se chama [[Agora]]. Use [[Limpar]] para apagar o valor do campo.",
            "Quando o campo também pedir a hora, preencha **Hora** no painel (por exemplo, **14:30**) antes de escolher o dia. Se a data já estiver preenchida, ajuste a hora e clique em [[OK]].",
            "No computador, com o calendário aberto e o foco no campo, use as setas esquerda e direita para andar um dia e as setas para cima e para baixo para andar uma semana. **PageUp** e **PageDown** mudam o mês. Segure **Shift** junto com essas teclas para mudar o ano. **Enter** escolhe o dia destacado e **Esc** fecha o painel."
          ],
          dicas: ["No celular, o painel abre na parte de baixo da tela. Toque em [[Digitar]] para fechar o painel e abrir o teclado numérico.", "Campo só de **hora**: digite só os números, sem os dois-pontos (830 vira **08:30**; 1415 vira **14:15**)."]
        },
        { id: "paginas_listas", titulo: "Usar a barra de páginas das listas",
          quando: "Para mudar quantas linhas aparecem por vez ou chegar a uma página específica em uma lista com páginas.",
          passos: [
            "Em **Mostrar**, escolha [[5]], [[10]], [[50]], [[100]] ou [[Todos]]. O SAGA lembra essa escolha para cada lista.",
            "Clique no número da página que quer abrir. O número destacado é a página atual. As reticências (…) indicam números que ficaram fora da barra.",
            "Use **‹** para voltar uma página, **›** para avançar, **«** para ir à primeira e **»** para ir à última. Para ir direto a uma página, digite o número em **Ir para** e pressione **Enter**.",
            "Leia a contagem para saber onde está na lista. Por exemplo, **Mostrando 51–100 de 1.234** quer dizer que você está vendo da linha 51 à 100, de um total de 1.234."
          ],
          atencao: ["[[Todos]] mostra até 2.000 linhas de uma vez. Se a lista passar desse limite, aparece um aviso amarelo e o SAGA divide os resultados em páginas de até 2.000 linhas."]
        },
        { id: "busca", titulo: "Achar um cliente ou processo pela busca do alto",
          quando: "Quando o colaborador recebe uma ligação, uma mensagem ou um documento e precisa achar a ficha rápido.",
          passos: [
            "Clique na busca do alto (ou aperte a tecla / em qualquer tela).",
            "Digite o que você tem: parte do **nome**, o **CPF**, o **número do processo**, o **telefone** (com ou sem DDD e o 9), o **e-mail** ou o **endereço** (rua, CEP).",
            "Escolha o resultado. O grupo **Achado em contatos e anotações** mostra onde a informação apareceu (Localização, histórico de contato ou comentário) e abre a ficha na parte certa.",
            "Em cada resultado, sem abrir a ficha: os dois quadradinhos **copiam** o nome ou o número; a setinha saindo da caixa copia o número e **abre o tribunal**. O código (VMM-...) aparece ao lado do nome."
          ],
          img: "busca_topo",
          marcas: ["Busca do alto com os resultados agrupados.", "Copiar o nome e o código do cliente.", "Copiar o número e abrir no tribunal."],
          dicas: ["Telefone: basta digitar os últimos 8 números.", "A busca só mostra o que você já pode ver no sistema."]
        },
        { id: "copiar_tribunal", titulo: "Copiar número, nome e CPF; botão do tribunal",
          quando: "Para copiar um dado sem selecionar com o mouse e abrir o processo no site do tribunal.",
          passos: [
            "Onde aparecem o **número do processo**, o **nome** do cliente ou da parte ou o **CPF**, há o botão de **copiar** (dois quadradinhos) logo ao lado. Clique: aparece o ✓ e o aviso \"copiado\". Vale nas planilhas, cartões, Kanban, Para aprovar, Intimações, Minhas Tarefas, Financeiro, ficha, busca do alto e outras listas.",
            "Ao lado de todo número de processo fica também o **botão do tribunal** (a setinha saindo da caixa): ele **copia o número e abre a consulta** do tribunal daquele processo. Se houver mais de um link (1º e 2º grau), abre um menu para escolher.",
            "Tribunal sem link cadastrado: o botão copia o número e avisa que falta o link. O link é cadastrado em **Intimações > Links dos tribunais**."
          ],
          dicas: ["O CPF só tem o copiar onde ele já aparecia; nada novo é mostrado. Em processo em sigilo o copiar não aparece.",
                  "Clicar no copiar ou no botão do tribunal não abre a ficha nem o cartão: só copia (e abre o tribunal)."]
        },
        { id: "sino", titulo: "Ver os avisos do sino",
          quando: "Sempre que o número vermelho aparecer no sino: alguém mencionou você, chegou tarefa, intimação, pedido de busca, sugestão, andamento do tribunal ou lembrete do ponto.",
          passos: [
            "Clique no **sino**.",
            "Os avisos vêm agrupados por assunto. Clique num aviso para ir direto ao lugar (a ficha, a tarefa, a intimação...).",
            "O aviso aberto fica como lido. Em Configurações > Preferências > **Avisos no sino** você escolhe quais assuntos quer receber.",
            "Para marcar como lido **sem abrir**: clique em [[OK]] ao lado do aviso. Ele fica **riscado** e, quando o sistema confirma, **escorrega para o lado** e sai da lista. No celular, também dá para **deslizar o dedo para o lado** em cima do aviso.",
            "Para marcar o assunto inteiro: [[OK em todos]] ao lado do grupo (ex.: Tarefas) risca e tira todos os avisos daquele grupo de uma vez. [[Dispensar todas]], no alto, faz o mesmo com todos os grupos.",
            "O número do sino desce na hora, também nas outras abas abertas do SAGA. Se o sistema não conseguir gravar, o risco é desfeito, o aviso continua no sino e o motivo aparece em vermelho no alto."
          ],
          img: "sino",
          marcas: ["Sino com o número de avisos não lidos."]
        },
        { id: "numeros_menu", titulo: "Os números do menu da esquerda",
          quando: "Para saber, de relance, o que está esperando por você em cada tela.",
          passos: [
            "Cada item do menu mostra um número pequeno quando há algo para você: **Minhas Tarefas** (de hoje + atrasadas), **Intimações** (abertas que chegaram hoje), **Agenda** (compromissos de hoje), **Pedidos do Saga IA** (em aberto), **Notas** (compartilhadas com você e ainda não abertas), **Teses e oportunidades** (atualizações e achados do radar não vistos), **Relatórios** (pedidos para você preparar), **Pedidos de busca** (a fazer, para quem atende), **Chat** (mensagens não lidas) e, só para o administrador, **Sugestões** (novas).",
            "Número na cor do tema = só contagem. Número **vermelho** = pede ação (tarefa atrasada; no Chat, alguém marcou você, com o **@** ao lado).",
            "Grupo **fechado** (Meu dia, Processos...) mostra a **soma** dos números dos itens dele ao lado do título.",
            "Com o menu **recolhido**, o número fica numa bolinha em cima do ícone. Parar o mouse no número mostra o que ele conta.",
            "Os números se atualizam sozinhos (a cada minuto e na hora em que chega mensagem no chat)."
          ],
          dicas: ["O número some quando não há nada: não precisa zerar nada à mão.", "Os sons ficam em Configurações > Preferências > Sons."]
        },
        { id: "foto", titulo: "Menu da foto: perfil, preferências e sair",
          quando: "Para mudar os seus dados, a senha, as preferências ou sair do sistema.",
          passos: [
            "Clique na sua **foto** (canto de cima, à direita).",
            "**Meu perfil**: foto, nome, telefone e OAB. **Segurança e aparelhos**: troca de senha e aparelhos conectados.",
            "**Preferências**: tema, cor, tamanho da letra, efeitos de movimento e avisos.",
            "O **Manual do SAGA** e as **Sugestões de melhoria** ficam no menu da esquerda, em **Comunicação**.",
            "**Sair do sistema**: use sempre ao terminar. Se o seu ponto estiver aberto, o SAGA lembra antes de sair."
          ],
          img: "menu_foto",
          marcas: ["Menu da foto."]
        },
        { id: "preferencias", titulo: "Deixar o SAGA do seu jeito (tema, cor e letra)",
          quando: "Quando o colaborador quer a tela mais clara, mais escura, com letra maior ou sem animações.",
          passos: [
            "Menu da foto > **Preferências** (ou Configurações > Preferências).",
            "As Preferências ficam em **abas** no alto: **Aparência** (tema, cor e tamanho da letra), **Vidro** (aparece só quando uma cor de vidro está escolhida), **Tela** (efeitos de movimento, cadeado, tela inicial e as escolhas que acompanham a conta), **Avisos e sons** (sons e avisos no sino) e, só para o administrador, **Equipe** (cores da equipe). O SAGA lembra a última aba aberta.",
            "**Tema**: Claro ou Escuro (também pelo botão sol/lua no alto).",
            "**Cor do tema**: um cartão por cor, em grupos: **Clássicos** (Azul, que é o padrão, Grafite, **Ônix**, preto e cinza, e **Preto e branco**, que tira a cor de tudo, inclusive da foto de fundo), **Tecnológicos** (Azul profundo, Ciano holográfico, Âmbar de reator e Aurora violeta), **Paletas** (vermelhos, rosas, laranjas e terrosos, dourados, verdes, azuis e roxos: Rubi, Rubi intenso, Bordô, Marsala, Rosa antigo, Pêssego, Cobre, Café, Ouro, Mel, Champanhe, Lima, Oliva, Esmeralda, Aço, Azul glacial, Água tropical, Ciano elétrico, Lavanda, Petróleo, Terracota, Ameixa, Sálvia...), **Esportes** (fundo preto ou grafite e uma cor viva só nos detalhes: Verde-limão, Laranja vivo, Vermelho sprint, Ciano de raia, Amarelo pódio, Roxo elétrico e, com uma cor para cada assunto, **Multiesporte** e **Triatlo**: prazos, tarefas, intimações e ponto) e **Campanhas** (Novembro Azul, Rosa e Natal). Cada cor tem claro e escuro. (A opção \"Vidro: A sua cor\" saiu em 01/12: quem usava passou para o Azul · vidro.)",
            "Em cada cartão escolha a versão: **Normal** (telas lisas) ou **Vidro** (placas de vidro sobre um fundo). Clique no cartão ou em Normal/Vidro para ver como fica; na hora aparece, presa embaixo da tela, a barra **Prévia: a cor ainda não foi salva.**; a cor só vale para todas as telas quando você clica em [[Salvar cor do tema]] nessa barra ([[Cancelar]] volta para a anterior; tocar de novo na cor salva também fecha a barra).",
            "**Efeitos de movimento**: Ligados (janelas abrem e fecham suaves) ou Desligados (troca na hora).",
            "**Cadeado contra voltar sem querer**: Automático (trava sozinho depois de alguns segundos na tela; você escolhe quantos, padrão 20), Manual (só trava quando você clica no cadeado) ou Desligado. A escolha vale neste e nos outros computadores.",
            "**Sons**: Ligados ou Desligados e, um por um, **Mensagem nova no chat**, **Alguém marcou você no chat**, **Intimação nova chegou** e **Aviso urgente no sino** (prazo de tarefa; para o administrador, erro de robô), com o **volume** (Baixo, Médio, Alto) e o botão ▶ para ouvir. Começam ligados só os do chat. O navegador só toca depois que você clicar uma vez na página e, com várias abas abertas, só uma toca. A escolha vale em qualquer computador.",
            "**Metalizado**: a chavinha no cartão de cada cor dá um brilho de metal à barra de cima, ao menu, aos botões e aos títulos. Vale **só para aquela cor** (liga a versão Normal e a Vidro juntas); as outras cores continuam como estavam.",
            "**Toque esporte** (31/12): ligue a chavinha logo abaixo dos cartões e escolha a cor viva (uma já vem sugerida pela sua cor). A sua cor continua; só os detalhes ganham a cor viva: anel, barras, número principal, ✓, botão principal e item ativo do menu. Nas cores do grupo Esportes isso já vem embutido. Vale na hora e em todos os aparelhos.",
            "**Modo claro com a cor**: no tema Claro, o fundo, os painéis e o menu ficam tingidos da cor escolhida (**papel tingido**, desde 02/12: painéis num tom da cor, mais firme que o branco, e contornos visíveis), e o claro é o inverso do escuro: a barra de cima fica escura na cor do tema e o menu lateral fica claro, com a letra escura.",
            "**Letras legíveis** (03/12): no Vidro, toda letra ganha um contorno fino da cor oposta, para ler bem sobre a foto de fundo; com foto no tema claro, os painéis ficam quase sólidos. Letra pequena e apagada ficou um pouco mais forte em todas as cores.",
            "**Tamanho da letra**: Normal, Grande ou Maior.",
            "**Vale em todos os aparelhos** (19/11): tudo o que você escolhe aqui e nas telas (claro/escuro, cor, Vidro e foto de fundo, efeitos, grupos do menu, blocos da ficha, visões e gráficos das telas) fica guardado na sua conta e aparece igual no celular e em outro computador. Só ficam no aparelho: o menu recolhido do computador, a largura das colunas e o modo da planilha no celular. Para mandar de uma vez tudo o que está num aparelho para os outros: [[Usar as escolhas deste aparelho em todos]].",
            "**Notificações neste aparelho** (aba **Avisos e sons**): clique em [[Ativar]] e permita quando o navegador perguntar; os avisos do sino passam a chegar também como notificação do computador ou do celular, mesmo com o SAGA fechado. [[Enviar um teste para mim]] confere se está chegando. Escolha quais avisos (os mesmos do sino, ou por grupo) e veja **Meus aparelhos** (Desligar um aparelho). No iPhone, a notificação só funciona com o SAGA instalado na Tela de Início (Safari > Compartilhar > Adicionar à Tela de Início): a tela mostra o passo a passo."
          ],
          img: "preferencias_cores",
          marcas: ["Abas das Preferências: Aparência, Vidro, Tela, Avisos e sons e Equipe.", "Tema claro ou escuro.", "Cor do tema: um cartão por cor, em grupos.", "Normal ou Vidro e a chavinha Metalizado, dentro do cartão."],
          dicas: ["As cores novas começam liberadas só para o administrador. Para liberar cores a uma pessoa (administrador, Preferências > Equipe > **Liberar cores, pessoa por pessoa**): no cartão dela, clique em [[+ Liberar cor]] e marque as cores; grava na hora e elas aparecem nas Preferências da pessoa, para ela escolher. O × tira uma cor. O Azul fica sempre liberado.", "**Liberar é diferente de pôr agora** (administrador, Preferências > Equipe > Cores de um colaborador): marcar as cores e salvar só deixa essas cores na lista da pessoa; ela continua com a cor que usava. Para trocar a cor que ela está usando, clique em [[Pôr agora]] ao lado da cor (vale na próxima tela que ela abrir; depois ela ainda troca entre as liberadas). O **Azul** e o **Azul · vidro** ficam sempre liberados.", "O administrador pode fixar a cor de um colaborador; nesse caso a escolha fica travada.", "**Tema do mês** (só o administrador liga, em Preferências > Cor do tema da equipe): o SAGA troca sozinho a cor de toda a equipe no mês de cada campanha (outubro Rosa, novembro Novembro Azul, dezembro Natal; dá para mudar cada mês). Nesse mês a sua escolha fica guardada e volta quando o mês acaba; quem tem a cor fixada continua com ela."]
        },
        { id: "vidro_fundo", titulo: "Vidro: fundo, fundo animado, intensidade e velocidade",
          quando: "Quando o colaborador escolheu uma cor na versão Vidro e quer mudar o que aparece atrás das placas.",
          passos: [
            "Escolha uma cor na versão **Vidro** e salve. Aparece o quadro **Vidro tecnológico**.",
            "**Fundo**: **Limpo** (só a cor do tema, sem desenho nem imagem), Montanhas à noite, Cidade, Grade técnica ou **Imagem**.",
            "**Papéis de parede guardados no SAGA** (com Imagem escolhido): em **Minhas imagens** fica a sua galeria (até 20; só você vê). [[Subir imagens]] (várias de uma vez, ou solte as imagens no quadro, ou Ctrl+V) e clique numa imagem para usar na hora; o ✕ tira da galeria. Embaixo, **Do escritório**: as imagens que o administrador escolheu para a equipe; clique para usar. Tudo acompanha a sua conta (celular e outros computadores).",
            "**Vidro normal** ou **Vidro mais fosco** (mais fosco = menos do fundo aparece através das placas).",
            "**Véu da foto** (aparece com Imagem): **Suave** (padrão: uma sombra leve que escurece um pouco a foto no escuro e clareia bem pouco no claro, sem tirar as cores dela), **Nenhum** (a foto aparece como ela é) ou **Forte** (cobre mais a foto com a cor do tema). Com o Suave aparecem **Intensidade** (de 0 a 100; 35 é o padrão) e **Cor** (Cor do tema, Preto, Branco ou **Outra cor**), que valem na hora; **Voltar ao padrão** desfaz. Com Suave ou Nenhum, o título, os botões e os textos que ficam soltos sobre a foto ganham sozinhos uma placa de vidro, para continuar legíveis.",
            "**Fundo animado**: Parado, **Brasas de neon** (partículas subindo), **Rede de dados** (pontos ligados por linhas), **Circuito de luz** (pulsos de luz correndo por linhas), **Chuva de código** (caracteres descendo em colunas), **Viagem pelas estrelas** (estrelas vindo na sua direção), **Galáxia** (espiral girando devagar) ou **Constelações** (estrelas que se ligam e mostram um nome), sempre na cor do tema.",
            "**Intensidade** (Leve, Média, Forte) e **Velocidade** (Lenta, Normal, Rápida). Vale na hora."
          ],
          img: "preferencias_vidro",
          marcas: ["Fundo atrás das placas (Imagem mostra as galerias).", "Minhas imagens e as imagens do escritório: um clique usa.", "Vidro normal ou mais fosco."],
          dicas: ["Tudo isso acompanha a sua conta: no celular ou em outro computador aparece igual (se mudar num aparelho, o outro acompanha ao abrir a próxima tela ou ao voltar para a aba do SAGA).", "Com os **Efeitos de movimento** desligados o fundo animado aparece parado.", "O fundo animado é leve: para sozinho quando a aba do SAGA fica escondida e anda mais devagar enquanto você mexe na tela.",
                  "**Administrador** (Preferências > **Equipe**): monta a galeria do **escritório** (até 30) e escolhe a regra: **Cada um escolhe** ou **Fixar para todos** (uma imagem, com ou sem a cor). Também por pessoa: **Regra do escritório**, **Livre** ou **Fixar só para esta pessoa**. Com o papel fixado, a pessoa continua escolhendo claro/escuro e o vidro mais fosco."]
        },
        { id: "privacidade", titulo: "Gravar a tela ou mostrar o sistema sem expor clientes",
          quando: "Quando o colaborador vai gravar um vídeo, compartilhar a tela numa reunião ou mostrar o SAGA a alguém de fora.",
          passos: [
            "Clique no **olho** no alto da tela. Ele fica vermelho: o modo privacidade está ligado.",
            "Nomes, CPFs, números de processo e valores ficam escondidos em todas as telas.",
            "Clique de novo no olho para mostrar os dados."
          ]
        },
        { id: "cadeado", titulo: "Cadeado: não sair da tela sem querer",
          quando: "Quando você está trabalhando numa tela (uma planilha filtrada, uma tarefa, a ficha) e o botão de voltar do mouse ou a seta do navegador tiraria você dela sem querer.",
          passos: [
            "O **cadeado** fica no alto, ao lado do olho. Aberto, o voltar funciona normalmente.",
            "No modo **Automático** (padrão), ele **trava sozinho** depois de 20 segundos na tela (o tempo você escolhe em Preferências). No modo **Manual**, clique nele para travar.",
            "Travado, o botão de voltar do mouse, a seta do navegador e o Alt+← **não saem da tela**: aparece o aviso \"Tela travada: destrave o cadeado para voltar\", com o botão [[Destravar]].",
            "Para voltar de propósito, clique no cadeado (ou em [[Destravar]] no aviso) e volte. Links, o menu da esquerda e os botões continuam funcionando com o cadeado travado.",
            "Desligar ou mudar o tempo: Menu da foto > **Preferências** > **Cadeado contra voltar sem querer**.",
            "**No celular**, o cadeado fica no menu da foto: [[Travar a tela]] / [[Destravar a tela]]."
          ],
          dicas: ["Destravou com a mão? Ele fica aberto até você trocar de tela; na tela seguinte o automático começa de novo."]
        },
        { id: "voltar", titulo: "Voltar para a tela como ela estava",
          quando: "Você filtrou uma lista (ex.: só TRF-5), abriu um cliente e quer voltar para a lista do jeito que estava.",
          passos: [
            "Desde 08/12 a ficha, a tarefa e a intimação abrem numa **aba nova**: a lista nem sai do lugar. Feche a aba nova (ou troque de aba) e a lista está lá, como você deixou.",
            "Trocou de tela pelo **menu da esquerda**? Volte pelo menu: a tela aparece **como estava** (filtros, busca, página, visão e rolagem). O botão de voltar do mouse, a seta do navegador e o **F5** (atualizar) também trazem a tela como estava.",
            "Vale em **Minhas Tarefas**, nas planilhas do **Jurídico** e da **Captação**, em **Intimações**, **Agenda** (o mês ou dia que estava aberto e os filtros), **Clientes por perfil**, **Base única**, **Para aprovar**, **Autos para baixar**, **Relatórios**, **Parceiros** e nas listas de **Modelos**.",
            "Quer começar do zero? Clique em [[Limpar filtros]] ou clique no item do menu da **própria tela** em que você já está: ela abre **limpa**.",
            "Cada aba do navegador lembra a sua tela; uma aba nova começa limpa."
          ]
        },
        { id: "aba_nova", titulo: "Ficha, tarefa e intimação abrem em aba nova",
          quando: "Sempre que você clica para abrir a ficha de um cliente, uma tarefa ou uma intimação, de qualquer tela (planilha, Painel geral, busca do topo, sino, Agenda, Para aprovar, Pedidos do Saga IA, Relatórios...).",
          passos: [
            "O que você clicou abre numa **aba nova** do navegador; a tela de onde você saiu fica na aba dela, parada no mesmo lugar (filtros, página e rolagem).",
            "Terminou? Feche a aba (Ctrl+W) ou volte para a aba anterior: a lista está como você deixou.",
            "Em **Minhas Tarefas** e em **Intimações**, clicar no cartão continua abrindo a **janela** por cima da própria lista (Ctrl+clique abre em aba nova).",
            "Na **Agenda** e na **ficha** (Tarefas e intimações do processo), a tarefa abre em Minhas Tarefas e a intimação em Intimações, numa aba nova, já com o item aberto.",
            "Se o navegador bloquear a aba nova, o SAGA abre na mesma aba."
          ]
        },
        { id: "ler_pdf", titulo: "Ler um PDF no SAGA: selecionar, copiar e procurar",
          quando: "Quando você abre um PDF dentro do SAGA (ficha do cliente, Para aprovar, Word convertido, \"Ver como vai sair\") e quer copiar um trecho ou achar uma palavra.",
          passos: [
            "Com o PDF aberto, **selecione o texto** com o mouse (no celular, toque e segure) e copie (Ctrl+C), como numa página da internet.",
            "**Ctrl+F** acha a palavra em todas as páginas do PDF (até 150 páginas), logo ao abrir.",
            "Página escaneada (só imagem) não tem texto: aparece o aviso discreto **página só em imagem (escaneada): sem texto para copiar**. Para tirar dados dela, use os leitores do SAGA (Ler consulta, Ler os documentos, Ler documentos do cliente), que leem a imagem."
          ]
        },
        { id: "teclado", titulo: "Usar o SAGA pelo teclado (e com leitor de tela)",
          quando: "Para quem prefere o teclado ao mouse, usa leitor de tela ou ligou \"reduzir movimento\" no computador ou no celular.",
          passos: [
            "**Menu da esquerda**: aperte **Tab** para andar pelos itens e **Enter** (ou Espaço) para abrir a tela. O item da tela aberta é anunciado pelo leitor de tela.",
            "**Menu da foto**: com o foco na foto, **Enter** abre o menu e já põe o foco na primeira opção; **Tab** escolhe a opção e **Esc** fecha e volta para a foto.",
            "**Janelas**: quando uma janela abre, o teclado fica **dentro dela** (Tab e Shift+Tab não saem para a tela de trás). **Esc** fecha a janela e o foco volta para onde estava antes.",
            "Botões que só têm ícone (sino, ajuda, cadeado, olho, atualizar) têm nome para o leitor de tela.",
            "**Reduzir movimento**: quem ligou essa opção no computador ou no celular e ainda não escolheu **Efeitos de movimento** em Preferências já fica com os efeitos reduzidos. A escolha feita em Preferências sempre vale mais."
          ],
          dicas: ["Nada muda de lugar nem de aparência: são só atalhos e nomes a mais."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "ponto", titulo: "Ponto Eletrônico", quem: "Todos",
      resumo: "Bater o ponto, justificar faltas e atrasos, pedir home office e acompanhar as horas.",
      secoes: [
        { id: "bater", titulo: "Bater o ponto",
          quando: "Ao chegar, ao sair para a pausa, ao voltar e ao ir embora.",
          passos: [
            "Abra **Ponto Eletrônico** (o SAGA já abre nele depois do login).",
            "No centro fica o quadro **Hoje**: as horas trabalhadas no dia, um anel que enche até a sua carga e o que está acontecendo agora (trabalhando, em pausa, dia encerrado).",
            "Clique no **botão grande** do quadro: ele já diz a próxima marcação ([[Registrar a entrada]], início da pausa, fim da pausa, [[Registrar a saída]]). Para a exceção, use o link ao lado de **Outra marcação?** (ex.: [[Saída sem pausa]] ou [[Mais uma pausa]]).",
            "Se o navegador pedir a sua **localização**, permita: ela confirma de onde o ponto foi batido.",
            "À esquerda ficam as **batidas de hoje** (com a saída prevista em cinza) e à direita o **banco de horas** (trazido do mês anterior e o saldo do mês). Embaixo, **Esta semana** mostra as horas de cada dia.",
            "No fim da tela, depois das **Atividades de hoje**, fica **Meu mês inteiro** (já aberto): o resumo do mês, os gráficos, o banco de horas e a folha dia a dia, com entradas, saídas, pausas, ocorrências, o **relatório** e as **atividades** de cada dia; as setas trocam o mês e o botão gera o PDF. Clique no título para recolher.",
            "O ponto vale no SAGA desde **23/11/2026**. Dias antes disso aparecem como **Sem controle**: as batidas ficam à vista, mas não contam saldo, falta nem banco de horas."
          ],
          img: "ponto_colab",
          marcas: ["Botão da próxima marcação.", "Outra marcação (exceção: saída sem pausa, mais uma pausa).", "Batidas de hoje.", "Banco de horas.", "Meu mês inteiro (no fim da tela): folha, relatórios e PDF."],
          atencao: ["Esqueceu de bater a saída? O SAGA avisa ao fechar a última aba do sistema, no [[Sair do sistema]] e no sino (alguns minutos depois do fim da sua jornada).", "Não bata o ponto por outra pessoa."]
        },
        { id: "diretoria", titulo: "Ponto da Diretoria (horário livre)",
          quando: "Para quem não tem horário fixo: cada período trabalhado é marcado à parte.",
          passos: [
            "No quadro **Hoje**, clique em [[Iniciar o dia]] (ou [[Iniciar novo período]]) ao começar e em [[Encerrar o período]] ao parar. Pode haver vários períodos no mesmo dia.",
            "À direita aparecem as **horas do mês**, os dias com registro e a média por dia: o sistema só soma as horas."
          ],
          img: "ponto",
          marcas: ["Iniciar ou encerrar o período.", "Batidas de hoje.", "Horas do mês.", "Justificativas.", "Home office."]
        },
        { id: "justificar", titulo: "Justificar atraso, falta ou esquecimento",
          quando: "Quando o colaborador chegou atrasado, faltou, saiu mais cedo, esqueceu uma marcação ou tem atestado.",
          passos: [
            "No Ponto, abra a aba **Justificativas**. À esquerda, em **Para justificar**, aparecem os dias do mês com falta ou marcação incompleta: o botão [[Justificar]] já preenche o dia e o motivo.",
            "No quadro do centro, toque no que aconteceu (Esqueci de bater, Atraso, Falta, Atestado...), confira o dia, escreva o motivo e, se tiver, anexe o atestado.",
            "Clique em [[Enviar justificativa]]. O gestor aprova ou recusa e você recebe o aviso no sino."
          ]
        },
        { id: "homeoffice", titulo: "Pedir home office",
          quando: "Quando o colaborador precisa trabalhar de casa num dia combinado.",
          passos: [
            "No Ponto, abra a aba **Home office**. No calendário do centro, toque no 1º dia e no último (ou só em um dia) e escreva o motivo.",
            "Clique em [[Pedir home office]]. À esquerda ficam os seus dias do mês (aprovado, aguardando, recusado) e à direita os pedidos com a resposta. Aprovado, o ponto pode ser batido de casa nesses dias."
          ]
        },
        { id: "atividades", titulo: "Registrar as atividades do dia",
          quando: "Quando o colaborador fala com cliente por WhatsApp, ligação, e-mail, carta ou atendimento e quer que entre no relatório do dia.",
          passos: [
            "No Ponto, desça até **Atividades de hoje**.",
            "Escolha o canal, digite o nome ou CPF do cliente e escreva o que foi feito.",
            "Clique em [[Registrar atividade]]."
          ]
        },
        { id: "gestor", titulo: "Para o gestor: equipe, banco de horas e relatórios",
          quando: "Quando o gestor confere o ponto da equipe, aprova justificativas ou fecha o mês.",
          passos: [
            "**Equipe**: no centro, quantos estão presentes e quem ainda não entrou; à esquerda, as justificativas e os pedidos de home office para [[Aprovar]] ou [[Recusar]]; embaixo, a linha do tempo do dia de cada pessoa (clique para ver o mês dela). A tabela completa fica em **Tabela completa do dia**.",
            "**Banco de horas**: o saldo da equipe no centro, quem deve horas à esquerda e quem tem horas à direita, e o saldo de cada um embaixo. **Relatórios do ponto**: o dia, a semana ou o fechamento no centro, com [[Salvar em PDF]]; pontos de atenção e pendências dos lados. Nas pendências, os dias de cada pessoa ficam agrupados por tipo e em períodos (ex.: **Férias: 01/12 a 30/12**; **Faltas: 09/12 e 11/12**); clique no título de cada parte para abrir ou fechar e use o menu **Mostrar** para ver só um tipo. Na semana e no fechamento, **Ocorrências, dia a dia** mostra os dias de cada falta, atraso, saída antes e pausa excedida, quem tem mais primeiro. O e-mail do relatório traz o mesmo agrupamento. **Baixar PDF**: folha de ponto.",
            "Os relatórios chegam sozinhos por e-mail ao gestor: o **diário** às 20h dos dias úteis, o **semanal** na sexta e o de **fechamento** no dia 25.",
            "Em **Cadastro**, escolha o quadro (Colaboradores, Férias e licenças, Feriados, Folgas, Configurações, E-mails automáticos): abre um de cada vez. O que falta configurar aparece em amarelo."
          ]
        },
        { id: "ferias", titulo: "Para o gestor: lançar férias e licenças por período",
          quando: "Quando alguém sai de férias ou de licença e você não quer marcar dia a dia. Só o administrador e quem cuida do ponto da equipe.",
          passos: [
            "No Ponto, abra a aba **Cadastro** e desça até o quadro **Férias e licenças**.",
            "Clique em [[+ Lançar férias ou licença]], escolha o **colaborador**, o **tipo** (Férias ou Licença) e as datas **De** e **Até** (com o calendário).",
            "Clique em [[Salvar]]. O sistema marca **todos os dias** do período, inclusive fim de semana, e avisa quantos dias ficaram de fora.",
            "Ficam de fora o dia que já tem batida de ponto, o dia que já tem outra situação (atestado, folga...) e o dia antes da admissão ou depois do desligamento.",
            "Para mudar as datas, clique em [[Editar]]. Para cancelar, clique em [[Desfazer]] e confirme: só saem os dias que o próprio período marcou.",
            "Dois períodos da mesma pessoa não podem se cruzar. O banco de horas e os relatórios tratam esses dias como qualquer dia de férias ou licença (sem carga), e tudo fica no Registro de atividades."
          ]
        },
        { id: "acessos", titulo: "Para o administrador: entradas no sistema (aba Acessos)",
          quando: "Para conferir a que horas cada colaborador entrou no SAGA e comparar com a hora em que bateu o ponto (por exemplo, com as câmeras do escritório). Só o administrador geral vê.",
          passos: [
            "Na **primeira entrada do dia** de cada colaborador, o sino avisa: \"Fulano entrou no sistema às 08:02 (ponto ainda não batido)\", com o aparelho. Clicar no aviso abre a aba **Acessos**.",
            "No Ponto, abra a aba **Acessos**. Escolha [[Dia]] (com as setas ou o calendário) ou [[Últimos 7 dias]]. No centro, quantos entraram no sistema; à esquerda, **Entrou × bateu o ponto** com a maior diferença primeiro; à direita, o resumo das internets e computadores.",
            "Em **Tabela de entradas**, para cada colaborador aparecem: a hora em que **entrou no sistema**, a hora em que **bateu o ponto** e a **diferença** (verde quando foram juntos; amarelo ou vermelho quando o ponto veio depois; azul quando veio antes).",
            "Ao lado: **como entrou** (login com senha, com o Google ou já estava logado), o **aparelho**, a **rede (IP)** e as outras entradas do dia. Tentativas barradas pelo controle de horário e local aparecem em vermelho embaixo do nome.",
            "A aba se atualiza sozinha a cada 30 segundos. Na aba **Equipe**, a coluna **Entrou no sistema** mostra a mesma hora ao lado das batidas."
          ],
          img: "ponto_acessos",
          marcas: ["Aba Acessos (só o administrador vê).", "Escolher o dia ou os últimos 7 dias.", "Entrou × bateu o ponto, com a maior diferença primeiro.", "Tabela de entradas: como entrou, aparelho e rede (IP)."],
          atencao: ["Dias antes de 11/11/2026 mostram a hora do registro de acessos antigo, sem aparelho nem IP.", "O administrador não aparece na própria lista."]
        },
        { id: "internets", titulo: "Para o administrador: internets autorizadas e pedidos de entrada",
          quando: "Para liberar a internet do escritório (ou outra de confiança) para toda a equipe e responder quando alguém entra por uma internet nova. Só o administrador geral vê.",
          passos: [
            "No Ponto, aba **Acessos**, abra o bloco **Internets e computadores**. Em **Internets vistas (30 dias)**, clique em [[Autorizar IP]] na internet do escritório.",
            "Internet autorizada fica **liberada de vez** para todo colaborador com login ativo: quem entra por ela não gera pedido nem aviso no sino, em qualquer computador.",
            "Quando alguém entra por uma internet **nova** (por exemplo, a do escritório caiu e usaram outra), o sino avisa. Se a chave \"Colaborador só entra pela internet do escritório\" estiver ligada, chega o **Pedido de entrada** com [[Autorizar esta internet]] e [[Recusar]].",
            "Ao autorizar, a internet entra na lista e **os outros pedidos da mesma internet se resolvem sozinhos**: não é preciso autorizar um por um.",
            "Para tirar a autorização de uma internet, clique em [[Tirar autorização]] na mesma tabela. Só desativa: o histórico fica."
          ],
          atencao: ["As suas próprias entradas (administrador) nunca geram pedido nem aviso, de nenhuma internet e de nenhum aparelho.", "O aviso \"Fulano entrou no sistema\" da primeira entrada do dia continua: ele é só informativo."]
        },
        { id: "login_diario", titulo: "Login diário da equipe (saída às 20h e sem uso fora do horário)",
          quando: "Para entender por que o SAGA pediu o login de novo e, para o administrador, quem fica fora dessa regra.",
          passos: [
            "Todo dia cada colaborador entra com e-mail e senha e depois bate o ponto.",
            "Às **20h** o SAGA encerra os logins abertos (a tela vai para a entrada, com o motivo). Fora do seu horário de trabalho (fim de semana e feriado contam como fora), o login cai depois de **30 minutos sem uso**; dentro do horário, não cai.",
            "Ficam fora dessa regra o administrador e quem está em Ponto > Cadastro > Configurações > **Login diário da equipe** (hoje a Hevelyn). Com **Manter conectado** marcado no aparelho, eles também não saem por tempo sem uso.",
            "Toda saída por regra (fim do dia, tempo sem uso) fica registrada em Ponto > **Acessos**."
          ]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "captacao", titulo: "Captação", quem: "Captação, Jurídico e administrador",
      resumo: "A lista de clientes em prospecção: localizar, contatar, conversar e trazer o cliente para o escritório.",
      secoes: [
        { id: "visao", titulo: "A tela da Captação",
          quando: "Todo dia, para ver os retornos marcados e trabalhar a lista.",
          passos: [
            "Abra **Captação** no menu.",
            "No alto, o painel **Retornos da Captação** mostra os retornos combinados com os clientes: de hoje, atrasados e dos próximos dias. Clique numa ficha para abrir.",
            "Escolha como ver a lista: **Lista** (planilha) ou **Kanban** (cartões por etapa).",
            "Na 1ª vez (ou depois de [[Limpar filtros]]) a lista abre limpa: 50 por página, sem filtro, na ordem de cadastro. Saiu pelo menu e voltou, ou apertou F5? Ela volta como você deixou.",
            "[[Modo planilha]] (no alto, ao lado de Lista e Kanban): esconde os gráficos e o painel, recolhe o menu lateral e deixa só a planilha e os filtros. [[Filtros]] recolhe também os filtros e a barra da planilha (Ajustar, Visões, Exportar), ficando só a planilha. Para sair, clique em [[Sair do modo planilha]]. A escolha fica lembrada.",
            "**No celular** (Jurídico e Captação), os gráficos e o quadro de acompanhamento começam recolhidos: toque em [[Mostrar gráficos]] ou [[Mostrar painel]]. A escolha do celular não muda a do computador. Os pontinhos embaixo dos gráficos mostram que há mais para o lado.",
            "No **Kanban**, cada cartão mostra a etiqueta de **Contato** (Ligar, Enviar WhatsApp, Carta enviada...) e a de **Localização**, na cor da opção, sem precisar abrir a ficha."
          ],
          img: "captacao_topo",
          marcas: ["Novo Processo: cadastra cliente e processo.", "Ver em Lista (planilha).", "Ver em Kanban (cartões por etapa).", "Retornos combinados com os clientes."]
        },
        { id: "lista", titulo: "Trabalhar na lista (planilha)",
          quando: "Para procurar, filtrar, organizar colunas, editar várias linhas ou tirar uma planilha da lista.",
          passos: [
            "**Procurar**: digite nome, CPF ou número do processo na busca da lista.",
            "**Abrir a ficha**: clique no nome do cliente (na lista, no cartão ou no Kanban) ou em **Ver**: a ficha abre sempre numa **aba nova** do navegador e a planilha fica onde estava (mesma página, filtros e rolagem).",
            "**Filtrar**: clique no título de uma coluna. Coluna de valor filtra por faixa (de / até), coluna de data por período (Hoje, Esta semana, Mês passado...); a lista de valores exatos fica embaixo.",
            "**Editar**: dê dois cliques na célula, mude e aperte Enter. Para repetir o valor de cima nas linhas de baixo, selecione as células com Shift e use [[Ctrl+D]] (ou o botão **Copiar o de cima**).",
            "**Colunas**: esconda, mude a ordem e a largura. **Visões**: salve um jeito de ver a lista (filtros + colunas) para usar de novo.",
            "**Rolar**: o **cabeçalho das colunas fica sempre à vista**, mais escuro que as linhas, como no Excel. As linhas são **zebradas** (uma mais clara, a seguinte mais escura) para não perder a linha de vista. As cores saem da **cor do tema** que a pessoa escolheu, no claro e no escuro.",
            "**Exportar Excel**: baixa a lista como está na tela.",
            "**Marcar linhas** (caixinha à esquerda; a do **cabeçalho** marca todas as da página): a barra de baixo traz [[Alterar…]] (põe o mesmo valor numa coluna em todas as marcadas; só quem edita processos), [[Exportar marcados]] (Excel só delas) e, para o administrador, Excluir marcados. No Alterar… o valor começa sem escolha; **deixar vazio** é uma opção à parte e pede confirmação. Se algum não puder ser alterado, a janela fica aberta com a lista (cliente, código e o motivo).",
            "**Captador**: [[Sem captador]] mostra os cartões sem captador com login no SAGA (o captador conta no prêmio e não é distribuído sozinho): o Dr. Victor ou a Hevelyn escolhem o captador na própria célula ou em Distribuir fichas, e o cartão sai da lista. O nome que vinha da planilha antiga fica na coluna **Captador anterior (planilha)**.",
            "**Por captador** (quadro no alto): quantos cartões estão com você, com cada colega e sem captador, por etapa; clicar num número filtra e [[Atribuir a mim]] pega os cartões sem captador. Veja o capítulo Jurídico, parte \"Quem cuida de cada processo\".",
            "**Gráficos** acima da lista: na Captação, **Por etapa** e **Por captador** (clicar numa fatia filtra a lista, com a etiqueta \"Captador: ...\"). [[Ocultar gráficos]] fica lembrado nesta tela.",
            "**Abrir a ficha**: clique no nome do cliente; ela abre numa aba nova. O número do processo aparece sempre inteiro, nunca cortado."
          ],
          img: "captacao_lista",
          marcas: ["Gráfico Por captador (clique numa fatia para filtrar).", "Busca da lista (nome, CPF, número ou código).", "Sem captador (N): cartões ainda sem captador com login.", "Com linhas marcadas: Alterar… e Exportar marcados.", "Captador anterior (planilha): o nome que vinha da planilha antiga.", "Caixinha do cabeçalho: marca todas."],
          atencao: ["Marcar linhas e **Excluir marcados**: só o administrador.", "Coluna **Carta** é automática (vem da tela Cartas): não se edita à mão."]
        },
        { id: "funil", titulo: "Andar com o cliente pelo funil (Kanban)",
          quando: "Quando a conversa com o cliente avança (localizou, falou, pediu documentos...).",
          passos: [
            "Clique em **Kanban**. Cada coluna é uma etapa: **Não iniciado > Localizando > Em contato > Conversando > Documentação pedida > Documentos em mãos > Sem sucesso**.",
            "Arraste o cartão para a etapa nova (ou mude a coluna **Etapa do funil** na lista).",
            "Use as colunas próprias: **Localização** (cliente ou parente localizado, não localizado), **Contato** (ligar, WhatsApp, e-mail, carta, respondeu...) e **Motivo** (quando for sem sucesso).",
            "Em **Organizar por** você agrupa os cartões por outra coluna (responsável, origem...)."
          ],
          img: "captacao_kanban",
          marcas: ["Etapa (coluna) com o total de cartões.", "Cartão do cliente: arraste para mudar de etapa; clique para abrir a ficha."],
          dicas: ["O SAGA avança sozinho algumas etapas: pedido de busca leva de Não iniciado para Localizando; telefone, e-mail ou endereço gravado na Localização marca Cliente/Parente localizado e leva para Em contato; carta respondida leva para Conversando. Ele só avança, nunca volta."]
        },
        { id: "novo", titulo: "Cadastrar um cliente e um processo novos",
          quando: "Quando chega um cliente novo (indicação, anúncio, lista) ou um cliente antigo com outra ação.",
          passos: [
            "Clique em [[Novo Processo]].",
            "Em **Pessoa (cliente)**, procure pelo nome ou CPF. Não achou? Clique em **Cadastrar nova pessoa**.",
            "Se o SAGA achar uma ficha com o **mesmo CPF**, o **mesmo nome** ou um **nome parecido**, abre a janela **Essa pessoa já tem ficha?** com os processos de cada ficha. É a mesma pessoa? Clique em [[Usar esta ficha]]: o processo novo vira mais um cartão dela. É outra pessoa com nome parecido? Clique em **É outra pessoa... criar ficha separada** e escreva o motivo.",
            "Preencha o **número do processo** (se já existir), a **área do direito** e o **tipo de ação**, o **status inicial** e o **responsável**.",
            "Valor da causa e honorários (%), se souber. Em **Outros clientes ou herdeiros** acrescente quem mais faz parte.",
            "Em **De onde veio o cliente?** marque a rede social ou a campanha. Dica: cole a 1ª mensagem do cliente; o código da campanha (ex.: [IR27]) marca tudo sozinho.",
            "Salve. A ficha do cliente abre com o processo novo."
          ],
          img: "novo_processo",
          marcas: ["Cliente (procure antes de cadastrar, para não repetir).", "Número do processo, se já houver.", "De onde veio o cliente (rede social, campanha ou indicação)."],
          atencao: ["Antes de cadastrar, procure o CPF na busca do alto: o cliente pode já existir com outro processo.", "Mesmo CPF: o SAGA não deixa criar outra ficha. Use a ficha que já existe.", "Ficha separada de propósito só com o motivo escrito: ele fica no Registro de atividades e a ficha mostra a etiqueta \"Ficha separada de propósito\".", "A mesma janela aparece em \"Nova pessoa\" da ficha, nas partes do processo (herdeiros) e no \"Incorporar\" das Intimações."]
        },
        { id: "achados", titulo: "Processos achados pelo robô (no lugar do Escavador)",
          quando: "Para conferir os números de processo que o robô achou nas publicações públicas, nos cartões sem número e nos clientes do Jurídico.",
          passos: [
            "Na **Captação**, clique em [[Processos achados]] (o número ao lado diz quantos esperam a sua conferência). A janela também abre pela **Saúde do sistema**.",
            "**Como o robô trabalha**: toda noite, das 22h às 6h, ele procura nas publicações do CNJ (pelo nome) e nos precatórios e RPVs do TRF5 (pelo CPF). Não usa senha de tribunal e não passa por nenhuma trava de site.",
            "**Cartões da Captação sem número**: ele procura pelo nome do cliente e também pelo nome dos **herdeiros e partes** do processo e dos **filhos, cônjuge e netos** cadastrados na Localização. Quando o achado veio pelo nome de um parente, o cartão avisa **\"Achado pelo nome de...\"**: confira se o processo é mesmo deste caso.",
            "Em cada achado: **Seguro** = o CPF do cliente está no texto; **A conferir** = só o nome bate. Leia o trecho, abra a publicação se precisar e clique em [[É este]] (grava o número no cartão, só se ele estiver vazio) ou [[Não é]] (escreva o motivo: homônimo, outro CPF, outra tese...). Errou no \"Não é\"? Use [[Voltar a conferir]].",
            "Número confirmado com \"É este\" passa a ter os **andamentos acompanhados no CNJ**, uma vez por mês.",
            "Aba [[Processos novos de clientes]]: uma vez por mês o robô procura, pelo nome de cada cliente ativo do **Jurídico**, processos da Justiça Federal cujo número **ainda não está no SAGA** (nem como processo, nem como recurso). Quem cuida do processo recebe o aviso no sino.",
            "Nesses achados, [[É do cliente]] **não cadastra nada sozinho**: cria a tarefa **\"Cadastrar processo achado\"** para o responsável, que cadastra como processo novo ou como recurso do processo de origem. [[Não é]] pede o motivo, como nos outros.",
            "**Faixa do robô** (no alto da janela): verde = buscando normalmente; amarelo = em pausa ou com erro passageiro (ele tenta de novo sozinho); vermelho = cartão com erro em 3 buscas seguidas (o administrador recebe o aviso no sino). Ali também aparecem as filas da Captação e dos clientes do Jurídico.",
            "Na **ficha**, o quadro **Processos achados nas fontes públicas** mostra os achados daquele processo, com os mesmos botões, e [[Buscar processos deste cliente]] põe o cartão na frente da fila.",
            "Aba [[Comparar com o Escavador]]: enquanto o Escavador ainda estiver contratado, registre ali o que ele achou para um cartão, para comparar com o robô."
          ],
          img: "busca_achados",
          marcas: ["Abas: Conferir achados (cartões da Captação), Processos novos de clientes (Jurídico), Comparar com o Escavador e Número → parte.", "Faixa do robô: situação (verde, amarelo ou vermelho), filas da Captação e dos clientes do Jurídico, horário e botões do administrador.", "Filtros: Para conferir, Seguros, A conferir e Já conferidos.", "Aviso de achado pelo nome de um parente (herdeiro, filho, cônjuge ou neto): confira se o processo é deste caso.", "É este grava o número no cartão; Não é pede o motivo."]
        },
        { id: "planilhas", titulo: "Importar planilha e distribuir fichas",
          quando: "Quando chega uma lista nova de possíveis clientes ou é preciso dividir a lista entre a equipe.",
          passos: [
            "**Importar planilha**: cole as linhas do Excel ou escolha o arquivo; o SAGA mostra a prévia antes de gravar.",
            "**Distribuir fichas**: escolha as pessoas e a quantidade; cada uma recebe as suas fichas como responsável.",
            "Os dois botões só aparecem para quem tem permissão."
          ]
        },
        { id: "lotes", titulo: "Lotes da semana e a meta do dia",
          quando: "Todo dia, para quem localiza clientes na Captação (hoje: Tarcila, Karine, Tamires e David).",
          passos: [
            "Toda **segunda às 7h** cada localizador recebe o **lote da semana** (150 fichas), uma para cada, na ordem da planilha. O aviso chega no sino.",
            "Abra **Captação**: no alto aparece **Meu lote**, com o lote da semana, **Hoje: X de 30** (a meta do dia, com a barrinha), a semana e quantas **Faltam**.",
            "Clique em [[Faltam]] para ver na lista só as fichas do lote que ainda faltam trabalhar; clique de novo para voltar à lista toda.",
            "A ficha conta como trabalhada quando **muda de etapa**, ganha **comentário** ou um **contato/anotação na Localização**. Ela sai da lista do lote sozinha.",
            "O que sobrar de uma semana continua com a pessoa e soma com o lote novo."
          ],
          dicas: ["Administrador: o quadro **Lotes da Captação** mostra todos, com [[Configurar lotes]] (quem recebe, tamanho do lote, ligado/desligado), [[Entregar lote agora]] e [[Desfazer lote]] (as fichas voltam a ficar sem Jovem Talento). As fichas em **Sem sucesso** não entram nos lotes."]
        },
        { id: "premio", titulo: "Normas da Captação e Prêmio da Captação",
          quando: "Para ler as normas da captação, entender como funciona o prêmio e acompanhar o seu progresso no mês.",
          passos: [
            "No menu, em **Comunicação**, abra **Normas e prêmio** (logo abaixo de Treinamentos). Todo mundo do escritório vê e participa: quem traz ação para dentro conta.",
            "**Meu progresso**: o selo do seu **nível**, a **barra** \"X de N processos válidos para o platô\" (cada degrau mostra quanto aquele processo vale), quanto falta, a **previsão do prêmio do mês**, os processos validados com a sua parte, a **meta da equipe** e o histórico por mês, por tese e por forma de captação. Use ‹ › para ver outros meses.",
            "**Normas da Captação**: as regras do dia a dia (quem capta, lotes e meta do dia, etapas do funil, documentação completa, quando o processo é válido, LGPD). Clique no título para abrir ou fechar.",
            "**Como funciona o prêmio**: a tabela dos níveis (valor de cada processo na escada), subir e descer de nível, plus, peso da tese, qualidade, prêmio cruzado, meta da equipe e o lembrete jurídico (CLT, art. 457, §§ 2º e 4º).",
            "**Validar** (o Dr. Victor e a Hevelyn): a lista dos cartões em **Documentos em mãos** e dos processos do Jurídico ainda não validados. Clique em [[Validar]], marque as 3 conferências (**documentação completa**, **cálculo pronto**, **valor a recuperar**), marque **de primeira** se a documentação não precisou de nada novo, confira quem iniciou e quem pegou a documentação e confirme. Quem ganha recebe o aviso no sino.",
            "**Pré-validados pelo sistema**: quando o cálculo do PSS de um cliente seu é conferido e dá valor a restituir, o processo aparece como **previsto, aguardando confirmação** no seu progresso (e você recebe o aviso). Em **Validar**, o Dr. Victor ou a Hevelyn clicam em [[Confirmar]] (vira validado) ou [[Não confirmar]] (com o motivo). Teses sem cálculo continuam com a validação manual.",
            "**Prêmio pago**: depois do mês fechado, o administrador marca o pagamento; no seu progresso aparece **Recebido em dd/mm**.",
            "**Painel geral** (só o administrador): todos lado a lado, **custo previsto do mês**, [[Fechar o mês para pagamento]] (grava os valores, que não mudam mais, define o nível do mês seguinte e avisa cada um), [[Baixar PDF]], [[Lançar ajuste]] e [[Quem participa]]. Clique numa pessoa para ver o progresso dela."
          ],
          dicas: ["O processo conta no **mês da validação**. Cada nível começa R$ 2,50 acima do anterior e sobe R$ 5 por processo até o platô; depois do platô todo processo do mês paga o valor do platô.",
                  "Prêmio cruzado: quem iniciou o cliente fica com 40% e quem pegou a documentação com 60% (a mesma pessoa, 100%); os dois contam o processo na própria escada.",
                  "Processo a mais do mesmo cliente e habilitação pagam um valor fixo, fora da escada."],
          atencao: ["Só o administrador edita as normas, as regras e os valores (botões **Editar**, **+ Novo bloco**, **Editar regras e valores**, **Peso das teses**) e cancela uma validação. Cancelar por **erro de documentação** depois do mês fechado vira **estorno** no mês seguinte.",
                    "Mês fechado não muda: correção vira **ajuste** no mês aberto."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "juridico", titulo: "Jurídico", quem: "Jurídico e administrador",
      resumo: "Os processos contratados: protocolar, acompanhar até o saque e ver os parados.",
      secoes: [
        { id: "grupos", titulo: "A lista do Jurídico e os grupos",
          quando: "Todo dia, para ver os processos do escritório e o que está parado.",
          passos: [
            "Abra **Jurídico** no menu. A lista funciona como a da Captação (busca, filtros, colunas, visões, Kanban).",
            "Use os grupos: **Todos**, **Ativos** (todos os ativos, protocolados ou não), **Protocolados**, **Não protocolados**, **Encerrados** e **Sacados**.",
            "Cada processo está em um grupo só: **sacado** (o recebido no Financeiro cobre o esperado) > **encerrado** (situação Encerrada ou Inviável) > **ativo**.",
            "O painel **Processos parados** mostra há quanto tempo cada processo está sem movimento no escritório. O responsável recebe tarefa e aviso automáticos.",
            "O selo **sem resumo** ao lado do nome marca o processo ativo que o agente ainda não leu (sem o resumo estratégico). [[Sem resumo do agente]] mostra só esses processos; os números para baixar os autos estão no **Painel geral** (Copiar números).",
            "[[Sem número CNJ]] mostra só os processos ativos sem número CNJ válido (vazio, sem os 20 dígitos ou com o dígito verificador errado). Sem o número, o robô do CNJ e o radar não acompanham o processo. Complete o número na própria célula (clique duplo) e o processo sai da lista. Número errado aparece com o selo vermelho **número inválido**.",
            "**Protocolar novamente**: quando o processo é extinto e precisa de novo protocolo, mude a **Situação da ação** para **Protocolar novamente** (na ficha ou na planilha). O SAGA cria sozinho a tarefa \"Protocolar novamente\" para o responsável do processo (sem responsável: o Dr. Victor), com prazo de 15 dias, sem repetir. Quando o processo voltar para **Protocolada**, a tarefa se conclui sozinha. [[Protocolar novamente]] na barra mostra só esses processos (o processo continua ativo). O administrador muda o prazo ali mesmo, em \"mudar\"."
          ],
          img: "juridico",
          marcas: ["Protocolados.", "Não protocolados.", "Encerrados.", "Sacados.", "Cabeçalho das colunas: fica fixo ao rolar a lista."],
          dicas: ["Etiqueta **Requisitório OK** põe sozinha **Processo finalizado** e a situação **Encerrada**."]
        },
        { id: "porresp", titulo: "Quem cuida de cada processo (Por responsável)",
          quando: "Para ver quantos processos estão com você, com cada colega e sem ninguém, e pegar os que estão sem ninguém.",
          passos: [
            "No alto da planilha do **Jurídico** (e da **Captação**), o quadro **Por responsável** (na Captação, **Por captador**) mostra uma linha para você (**Meus**, em cima), uma para cada colega e a linha **Sem ninguém**. Quem saiu do escritório só aparece com \"(saiu)\" se ainda tiver processos.",
            "As colunas mostram o total e a divisão: no Jurídico, **Protocolados**, **Não protocolados**, **Encerrados** e **Sacados**; na Captação, as etapas do funil.",
            "**Clique num número** para ver só aqueles processos na planilha (a pessoa e a situação). Clique de novo, ou em [[Limpar filtros]], para voltar a ver todos.",
            "**Pegar processos sem ninguém**: clique num número da linha **Sem ninguém**, marque os processos (a caixinha do cabeçalho marca todos) e clique em [[Atribuir a mim]] na barra de baixo. Você passa a ser o responsável (na Captação, o captador). Cada um fica no Registro de atividades.",
            "O administrador também tem [[Atribuir a…]] (escolhe a pessoa) e [[Devolver para sem ninguém]].",
            "[[Ocultar resumo]] recolhe o quadro; a escolha fica lembrada."
          ],
          atencao: ["Só dá para **pegar para si** processo que está **sem ninguém**; tirar de um colega, atribuir a outra pessoa ou devolver para sem ninguém é só com o administrador.", "No Jurídico, pegar para si vale para quem é do Jurídico; mudar os outros dados do processo continua com a regra de sempre."]
        },
        { id: "fase", titulo: "Passar um processo da Captação para o Jurídico",
          quando: "Quando o cliente fechou com o escritório e a ação vai ser preparada.",
          passos: [
            "Abra a ficha do cliente e o processo.",
            "No topo do processo, clique em **Jurídico** (botões Captação | Jurídico) e confirme.",
            "O status passa a ser o primeiro do Jurídico. Nada é apagado e a mudança fica no histórico.",
            "**Passagem sozinha**: o cartão também vai SOZINHO da Captação para o Jurídico (situação **Documentação Recebida**) quando alguém guarda o 1º documento do cliente no cartão (fora das pastas \"Pesquisa\") ou põe o cartão em **Documentos em mãos**. A colaboradora da Captação continua como responsável pelo contato. \"Documentação pedida\" não muda a fase.",
            "Chegou ao Jurídico vindo da Captação e a tese é **PSS**: o SAGA cria para o Dr. Victor a tarefa **Fazer o cálculo do PSS**. Quando o cálculo é conferido, o processo fica marcado como **apto** ou **sem direito**."
          ]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "ficha", titulo: "Ficha do cliente", quem: "Todos que atendem clientes",
      resumo: "Tudo sobre o cliente e os processos dele numa página só.",
      secoes: [
        { id: "abrir", titulo: "Abrir a ficha e conhecer o topo",
          quando: "Sempre que for trabalhar com um cliente.",
          passos: [
            "Clique no nome do cliente na lista, no cartão ou na busca: a ficha abre na **tela inteira**. Ctrl+clique (ou o botão do meio do mouse) abre em outra aba.",
            "A ficha tem **três cartões**, cada um com o título e a setinha que recolhe o cartão inteiro: **Cliente** (o de cima: nome, código, contatos e as abas dos processos), **Processo** (a coluna do meio) e **Painel lateral** (retorno, partes, responsável, pastas, tarefas, pagamentos...). Recolhido, o Cliente fica numa linha só (nome · código) e as **abas dos processos continuam à vista**. Recolher o Painel lateral deixa o Processo na largura toda (e vice-versa). No celular os cartões ficam um embaixo do outro e cada um recolhe no lugar.",
            "O **código do cliente** (VMM-01234) fica acima do nome, com o botão de **copiar** logo ao lado (também no celular); o código de cada processo (VMM-01234-PSS) fica no topo do processo.",
            "No topo: nome, CPF, endereço e a **situação vital** (vivo ou falecido). Embaixo, **Contatos**: telefones, e-mails e endereços, com copiar, **WhatsApp** e **validar**.",
            "Cada grupo de contatos (Telefones, E-mails, Endereços) **abre e recolhe** clicando no título; o número entre parênteses é quantos há. Recolhido, mostra só o principal e \"+N\". [[Recolher todos]] deixa o topo curtinho. A escolha fica guardada na sua conta (vale no celular também).",
            "[[Ler consulta (PDF ou captura de tela)]], ao lado de Contatos: veja a parte **Localização** abaixo (é a mesma leitura).",
            "Mais abaixo, uma **aba para cada processo** do cliente e o botão **Localização**.",
            "[[Editar dados do cliente]]: dados pessoais e o **perfil** (situação funcional, órgão, cargo, matrícula, datas, nome da mãe)."
          ],
          img: "ficha_topo",
          marcas: ["Cartão Cliente: clique no título para recolher (fica uma linha com nome e código; as abas dos processos continuam à vista).", "Código do cliente, com o botão de copiar.", "Contatos: Recolher todos / Abrir todos e Ler consulta (PDF ou captura de tela).", "Cada grupo (Telefones, E-mails, Endereços) abre e recolhe pelo título; o número é quantos há.", "Abas dos processos e a Localização.", "+ Novo Processo e + Recurso."],
          dicas: ["Telefone confirmado com o cliente? Clique em validar (✓): ele vira o contato principal de confiança.", "A escolha dos cartões recolhidos fica guardada na sua conta e vale em qualquer aparelho."],
          atencao: ["**Excluir cliente** (só o administrador, botão da ficha): nada é apagado. A ficha e todos os processos dela saem das listas, mas ficam guardados com quando, quem e o motivo; o administrador continua vendo a ficha com uma faixa vermelha e pode **restaurar** (volta a ficha e os mesmos processos). Não dá para excluir quem é parte em processo de outro cliente."]
        },
        { id: "blocos", titulo: "Organizar a ficha: recolher blocos, colunas e a ordem",
          quando: "Quando a ficha tem informação demais na tela e você quer ver só o que usa.",
          passos: [
            "O **cartão de cima** (nome, código, contatos e as abas dos processos) fica sempre fixo. Todo o resto é dividido em **blocos**.",
            "Clique no **título de um bloco** (ou na setinha) para **recolher**; clique de novo para **abrir**. Fechado, o título mostra um resumo (ex.: \"2 itens abertos\", \"3 comentários\", o nome do responsável).",
            "[[Organizar a ficha]] (no canto do cartão **Cliente**): **Abrir todos os blocos** e **Recolher todos os blocos** da ficha inteira.",
            "No título de cada cartão (**Processo** e **Painel lateral**): [[Abrir tudo]] e [[Recolher tudo]] só dos blocos daquele cartão, e a chavinha **Um de cada vez** (abrir um bloco fecha o que estava aberto naquele cartão).",
            "**Colunas** (dentro de [[Organizar a ficha]]): [[As duas]], [[Só a do meio]] ou [[Só a lateral]]. A coluna que fica ocupa a largura toda; a faixa fina do lado traz a outra de volta.",
            "**Largura das colunas** (computador): passe o mouse no espaço entre o **Processo** e o **Painel lateral**; aparece a divisória. **Arraste** para deixar um mais largo e o outro mais estreito. **Dois cliques** na divisória voltam ao tamanho de sempre. Pelo teclado: Tab até a divisória e as setas ← →. A largura fica guardada na sua conta.",
                        "A escolha fica guardada **na sua conta** e vale para todas as fichas. A ordem e a coluna de cada bloco são as do sistema. Link que leva a um bloco (ex.: aviso de parcela vencida, andamento novo, menção num comentário) abre o bloco sozinho."
          ],
          img: "ficha_blocos",
          marcas: ["Organizar a ficha (canto do cartão Cliente): Abrir todos os blocos e Recolher todos os blocos.", "Colunas: as duas, só a do meio ou só a lateral.", "No título de cada cartão: Abrir tudo e Recolher tudo só daquele cartão, e a chavinha Um de cada vez.", "Cartão Processo: o título recolhe o cartão inteiro.", "Cartão Painel lateral: recolhido, o Processo ocupa a largura toda.", "Bloco recolhido: o título mostra um resumo; clique para abrir."],
          dicas: ["No celular as colunas ficam uma embaixo da outra (sem divisória); recolher e organizar funcionam igual.",
            "Recolher não apaga nada: é só a forma de ver a ficha.",
            "Ao recolher ou abrir o Processo ou o Painel lateral, a coluna encolhe ou cresce com movimento; com \"Efeitos de movimento\" desligado em Preferências, a troca é na hora."]
        },
        { id: "processo", titulo: "Trabalhar dentro de um processo",
          quando: "Para registrar o que aconteceu com o processo e com o cliente.",
          passos: [
            "O cartão de cada processo fica em **3 colunas**: **Identificação e acesso** (tribunal, como chegou, petição e cálculo), **Andamento** (fase, etapa, situação da ação) e **Etiquetas**; no celular, uma embaixo da outra. O código e o nome do processo ficam na mesma linha, no alto.",
            "**Ver no tribunal**: copia o número e abre a consulta do tribunal certo.",
            "**Como chegou**: de onde veio o cliente (rede social, campanha, indicação).",
            "[[Registrar contato com a cliente]]: escreva o que foi conversado e, se mudou, a situação depois do contato. Use em TODA ligação ou mensagem.",
            "**Etiquetas** (+ etiqueta), **situação da ação** e a fase **Captação | Jurídico**.",
            "Na direita: **Retorno agendado** (quando falar de novo com o cliente), **Partes do processo** (herdeiros), **Responsável**, **Pastas do cliente**, **Tarefas**, **Intimações**, **Agente de petições** e **Notas**."
          ],
          dicas: [
            "**Trocou o Tipo de ação (tese)?** O código do processo passa para a sigla nova (ex.: de VMM-00026-PSS para VMM-00026-IRRRA). O código antigo continua achando o processo na busca e aparece como \"antes: ...\"."
          ],
          img: "ficha_processo",
          marcas: ["Ver no tribunal (copia o número e abre a consulta).", "Como chegou (origem do cliente).", "Registrar contato com o cliente.", "Colocar etiqueta."]
        },
        { id: "dados", titulo: "Dados do processo, recursos e andamentos do tribunal",
          quando: "Para conferir valores, número, recursos e o que andou no tribunal.",
          passos: [
            "**Dados do Processo**: tipo de ação, responsável, valores (bruto, causa, honorários) e número. O lápis edita.",
            "[[Organizar campos]] (embaixo dos dados): escolha o que fica à vista. **◀ ▶** mudam a ordem, **▾ Recolher** manda o campo para **Todos os dados do processo** e **▴ Pôr à vista** traz para cima. [[Salvar para mim]] vale só para você, em qualquer computador; [[Voltar ao padrão do escritório]] desfaz a sua. O administrador também tem [[Salvar como padrão do escritório]] (toda a equipe vê assim, menos quem tem a própria arrumação). Jurídico e Captação têm cada um a sua. Nenhum dado é apagado.",
            "**Recursos deste processo**: agravos, apelações e embargos ficam aqui, com número, tribunal, relator e situação. Use [[+ Recurso]] para cadastrar. Intimação com o número do recurso cai neste processo.",
            "**Andamentos no tribunal (CNJ)**: os movimentos trazidos da base pública do CNJ. Os importantes (pagamento, RPV/precatório, trânsito em julgado, sentença, decisão, audiência) ficam destacados e avisam o responsável no sino.",
            "[[Atualizar agora]] consulta o CNJ na hora (leva cerca de 1 minuto). Ficam à vista só os **2 mais recentes**; [[Ver todos]] abre o histórico inteiro e **Mostrar menos** recolhe de novo."
          ],
          img: "ficha_andamentos",
          marcas: ["Andamentos no tribunal (CNJ).", "Atualizar agora.", "Andamento importante (destacado)."],
          atencao: ["O CNJ pode atrasar alguns dias em relação ao site do tribunal. Para conferir na hora, use o botão do tribunal."]
        },
        { id: "linha_tempo", titulo: "Linha do tempo do processo",
          quando: "Para ver, numa lista só, tudo o que já aconteceu no processo, do mais novo para o mais antigo.",
          passos: [
            "Na ficha, abra o bloco **Linha do tempo** (ele começa fechado e só busca os dados quando você abre, para a ficha não ficar lenta). Ao trocar de processo, a lista acompanha.",
            "Aparecem juntos: intimações, andamentos do CNJ, comentários, tarefas, documentos, agenda, mudanças de etapa, petições da Renata e relatórios, cada um com o ícone, a data e quem fez.",
            "Clique nos **tipos** no alto para ver só alguns (dá para marcar vários). **Só o importante** deixa só o que mais conta (intimação, petição, etapa, andamento importante...). A **busca** procura no que já está na lista.",
            "Vêm 50 de cada vez: [[Ver mais]] traz os anteriores. Filtrou demais? [[Limpar filtros]].",
            "Cada pessoa só vê na linha do tempo o que já pode ver no sistema. Se der erro, o motivo aparece com [[Tentar de novo]]."
          ],
          img: "ficha_linha_tempo",
          marcas: ["Tipos: clique para ver só intimações, andamentos, comentários... (vários de uma vez).", "Só o importante.", "Busca na linha do tempo.", "Um acontecimento: ícone do tipo, título, data, quem fez e o resumo.", "Ver mais: os 50 anteriores."]
        },
        { id: "comentarios", titulo: "Comentários, menções e atendimentos",
          quando: "Para deixar um recado para a equipe sobre o processo, contar o que foi feito, chamar um colega ou marcar atendimento com o cliente.",
          passos: [
            "Em **Comentários e histórico**, escreva o comentário (ou o que foi feito). Para chamar um colega, digite **@** e o nome (ou clique em **Mencionar colega**): ele recebe o aviso no sino.",
            "O comentário é **livre**: não precisa escrever o próximo passo. Se quiser, abra a linha discreta **+ Próximo passo e tarefa (opcional)** embaixo da caixa (veja a parte seguinte). Fechada, ela não muda nada.",
            "Clique em [[Registrar]]. O histórico mostra também as mudanças de situação (quem e quando).",
            "Em **Atendimentos**, [[+ Marcar atendimento]] marca uma reunião com este cliente (veja o capítulo Agenda). A conversa do atendimento aparece aqui e na agenda.",
            "Em **Listas de verificação**, marque o que já foi feito (documentos, etapas)."
          ],
          img: "ficha_comentarios",
          marcas: ["+ Próximo passo e tarefa (opcional): abre e fecha.", "Próximo passo, prazo, quem faz e criar a tarefa.", "Mencionar colega (@).", "Registrar."]
        },
        { id: "proximo_passo", titulo: "Próximo passo do processo (opcional)",
          quando: "Para deixar combinado o que vem agora no processo, com prazo e quem faz, e transformar isso numa tarefa se quiser.",
          passos: [
            "No alto do cartão **Processo**, o quadro **➜ Próximo passo deste processo** mostra o passo combinado, o prazo (em dias úteis: quanto falta), quem faz, se **virou tarefa** (o link abre a tarefa) e quem definiu, quando e depois de quê.",
            "Sem passo definido, o quadro diz **ainda não definido** e mostra a sugestão (a tarefa aberta ou o resumo do agente).",
            "Chegou **intimação nova** ou **andamento importante do CNJ** depois do passo: o quadro fica amarelo com o aviso para conferir se ele continua valendo. Os robôs nunca trocam o passo, só avisam.",
            "[[Feito · registrar o que foi feito]] abre a janela para contar o que foi feito (o próximo passo é opcional). [[Mudar o próximo passo]] troca só o passo (não conta como movimentação do processo). [[Histórico]] mostra os passos anteriores.",
            "Na caixa de comentários, **+ Próximo passo e tarefa (opcional)** abre: **Próximo passo**, **Prazo**, **Quem faz**, **Criar a tarefa com esse prazo** (marca sozinha ao pôr o prazo), o atalho **⏳ Aguardando o tribunal · conferir em 30 dias** e **O próximo passo continua o mesmo**. Clique de novo para fechar.",
            "**Nada abre sozinho**: mudar a situação ou a fase, registrar contato, concluir tarefa ou intimação não abre janela de próximo passo. Em Intimações, depois de concluir, o aviso traz o link discreto **Registrar o que foi feito**.",
            "A coluna **Próxima providência** da planilha mostra o passo combinado (\"A revisar: ...\" quando marcado para conferir); sem passo, continua a regra das tarefas.",
            "Comentário escrito com **Próximo passo:** num parágrafo próprio (pelas agentes, pelo Claude ou à mão) vira o passo do processo sozinho; \"· até dd/mm/aaaa\" no fim vira o prazo."
          ],
          img: "ficha_proximo_passo",
          marcas: ["O próximo passo combinado.", "Prazo, quem faz, virou tarefa e quem definiu.", "Aviso amarelo: chegou novidade depois do passo.", "Feito, Mudar o próximo passo e Histórico."],
          atencao: ["Processo no Jurídico: só quem pode alterar o processo muda o próximo passo (trava do Jurídico). Os outros continuam comentando."]
        },
        { id: "planilha_datas", titulo: "Separar clientes por órgão, situação e datas",
          quando: "Para montar, na planilha do Jurídico, a lista de quem pode ter um direito: por exemplo, aposentados de um órgão ou clientes falecidos num período.",
          passos: [
            "Abra **Jurídico** e use o cabeçalho das colunas **Órgão (perfil)**, **Situação funcional**, **Cargo** e **Situação (vivo/falecido)** para filtrar.",
            "Em **Aposentadoria (data)** e **Falecimento (data)**, escolha o período (de / até). Se a ficha só tem o ano da aposentadoria, aparece só o ano.",
            "Falecimento com a marca **(Portal)** é o início da pensão no Portal da Transparência: indica a época, mas não é a data da certidão.",
            "As datas são só de leitura na planilha. Para corrigir, abra a ficha e clique em [[Editar dados do cliente]].",
            "Na **Captação** as duas colunas começam escondidas: mostre em [[Colunas]]."
          ],
          atencao: ["**Não informado** quer dizer que o dado ainda não está na ficha, não que a pessoa esteja viva ou na ativa."]
        },
        { id: "passo_a_passo", titulo: "Passo a passo da tese",
          quando: "Para marcar em que passo o processo está (documentos, cálculo, petição, citação, sentença...) e ver quais processos da tese estão parados.",
          passos: [
            "No bloco **Listas de verificação** da ficha, o quadro **Passo a passo da tese** mostra o roteiro da tese do processo aberto (se a tese ainda não tem roteiro próprio, aparece o **roteiro geral**).",
            "Clique no quadradinho do passo quando ele estiver feito. Fica guardado quem marcou e quando. Não precisa seguir a ordem.",
            "O **passo atual** é o primeiro ainda sem marca; ao lado aparece há quantos dias o processo está nele (em amarelo a partir de 60 dias).",
            "Depois de marcar, [[+ Registrar o próximo passo]] abre a janela do próximo passo (opcional), como no comentário.",
            "Marcou por engano? Clique de novo e confirme [[Desmarcar]]. O desmarcado continua no histórico.",
            "Processo no Jurídico: só o Dr. Victor e a Hevelyn marcam. Os outros veem o passo a passo, sem marcar.",
            "[[Onde estão os processos desta tese]] abre a janela com quantos processos estão em cada passo, quantos estão parados há mais de N dias (você escolhe o número) e por responsável. Clique numa linha para ver os processos; o código abre a ficha.",
            "Só o administrador: [[Organizar o passo a passo]] cria, renomeia, muda a ordem (▲▼) e tira passos (tirar só esconde; volta por **Ver os tirados da lista**). Para uma tese sem roteiro próprio, [[Criar o roteiro próprio]] começa com uma cópia do roteiro geral.",
            "As listas de verificação livres continuam embaixo, em **Outras listas**: renomeie a lista pelo botão ⋯ e o item pelo lápis; ▲▼ trocam a ordem. Tirar uma lista ou um item é só com o administrador, e nada se perde: o que sai fica em 'Ver as tiradas da lista' e volta com 'Voltar à lista'. Num processo do Jurídico, só o Dr. Victor e a Hevelyn alteram as listas. Cada mudança fica no Registro de atividades.",
            "Na **planilha** do Jurídico, a coluna **Passo atual** mostra o passo em que cada processo está, há quantos dias (em amarelo a partir de 60) e quantos passos já foram feitos (ex.: 3 de 9). Ela é só de leitura (marca-se na ficha). Pelo cabeçalho dá para filtrar por passo e ordenar (na ordem do roteiro; no mesmo passo, o parado há mais tempo primeiro); no Kanban, [[Organizar por]] **Passo atual** faz uma coluna por passo. Na Captação a coluna existe, mas começa escondida (mostre em [[Colunas]]).",
            "A coluna **Dias no passo atual** (começa escondida; mostre em [[Colunas]]) filtra por faixa: por exemplo, de 30 até vazio = parados há mais de 30 dias.",
            "No **Painel geral**, o quadro **Passo a passo das teses** mostra a mesma conta para todas as teses de uma vez (veja o capítulo do Painel geral)."
          ]
        },
        { id: "pastas", titulo: "Pastas do cliente: criar só as que você quer",
          quando: "Para organizar os documentos do cliente em pastas (pessoais, petições, relatórios...).",
          passos: [
            "Na ficha, no bloco **Pastas do cliente** (coluna da direita), clique em [[+ Pasta]]. Abre a janela **Criar pastas**.",
            "Em **Pastas pré-prontas**, MARQUE só as que quer (uma, duas...). A pasta que já existe na ficha aparece marcada e apagada, com **já existe**, e não é criada de novo.",
            "Quer uma pasta com outro nome? Escreva em **Pasta livre** (e, se quiser, escolha dentro de qual pasta ela fica).",
            "Clique em [[Criar]]. Depois, no **⋯** ao lado do nome de qualquer pasta: renomear, mover, subir/descer, nova subpasta, anexar documento aqui ou remover.",
            "As pastas **Pesquisa > Busca** e **Pesquisa > Espelhos do TRF** o SAGA cria sozinho."
          ],
          img: "ficha_criar_pastas",
          marcas: ["Pastas pré-prontas: marque só as que quer (a que já existe aparece marcada e apagada, \"já existe\").", "Organizar a lista (só o administrador).", "Pasta livre: outro nome e onde ela fica.", "Criar."],
          dicas: ["Administrador: [[Organizar a lista]] na mesma janela muda a lista de pastas pré-prontas de todo o escritório: renomear (clique no nome), ▲ ▼ para a ordem, ✕ para tirar da lista (as pastas já criadas nas fichas continuam), [[+ Pôr na lista]] para uma nova e [[Ver as tiradas da lista]] para trazer uma de volta."]
        },
        { id: "documentos_processo", titulo: "Pastas por pessoa e por tese e os documentos que faltam",
          quando: "Para saber, em cada processo, o que já tem e o que falta de documento, e guardar cada um na pasta certa.",
          passos: [
            "Ao abrir a ficha, o SAGA organiza as pastas sozinho (aproveita a que já existe com o mesmo nome): **Documentos pessoais** com **uma pasta por pessoa** (o cliente e cada herdeiro ou parte), **Documentos processuais** com uma pasta por **tese** (ex.: PSS, PSS2) e, dentro dela, uma por herdeiro vivo, e **Documentos probatórios** por tese. Cada aba de processo mostra só as pastas do seu processo e das pessoas dele.",
            "No alto de **Pastas do cliente** fica o quadro **Documentos do processo**: quantos documentos o processo tem do que a tese exige (ex.: 4 de 7), a barra, quanto falta de cada pessoa e quando foi a última conferência.",
            "Abra uma pasta: cada documento exigido aparece com **✓** (já está: o SAGA reconhece pelo nome do arquivo) ou, em amarelo, **Falta: nome do documento**.",
            "[[+ Anexar]] ao lado do que falta: escolha o arquivo; ele vai para aquela pasta e já conta como entregue.",
            "O documento já está na ficha com outro nome? [[Já está na ficha]] e escolha qual é. Achou um que **não serve** (ilegível, vencido, de outra pessoa)? [[Não serve]] com o motivo (dá para [[Desfazer]]).",
            "[[Conferir agora]] confere o processo na hora. Toda madrugada o SAGA confere sozinho os processos ativos do Jurídico e os da Captação com documentação pedida ou em mãos e cria **uma tarefa por pessoa**, \"Documentos faltando (N processos)\", para o responsável (sem ele, a captadora); a tarefa se conclui sozinha quando a lista zera."
          ],
          img: "ficha_docs_processo",
          marcas: ["Documentos do processo: quanto tem do que a tese exige e quanto falta de cada pessoa.", "Conferir agora (e, para o administrador, a lista do que cada tese exige e organizar documentos antigos).", "Pasta da pessoa: o que já tem (✓) e o que falta.", "Falta: + Anexar ou Já está na ficha."],
          dicas: ["**Administrador**: [[Lista do que cada tese exige]] mostra o que cada tese pede, de quem (todos, titular, herdeiros, falecido) e em qual grupo de pasta; dá para criar, renomear, mudar a ordem e tirar da lista (tirar não apaga o histórico).",
                  "**Administrador**: [[Organizar documentos antigos]] mostra a prévia (cada documento e para qual pasta nova ele vai, pelo nome do arquivo), [[Aplicar só nesta ficha]] e [[Desfazer nesta ficha]] (volta exatamente como estava). Para todas as fichas, a organização roda à noite, em lotes.",
                  "A pasta **Pesquisa** não conta como documento entregue."]
        },
        { id: "docs_pessoais", titulo: "Documentos do processo e documentos pessoais",
          quando: "Para guardar cada documento no lugar certo: o do processo fica na aba do processo; o pessoal (RG, CPF, comprovante...) fica com a pessoa e aparece em todas as abas em que ela é parte.",
          passos: [
            "Cada aba de processo mostra só os documentos **daquele processo**. Anexe o documento com a aba certa aberta (ou arraste para a pasta).",
            "Documento **pessoal** (RG, CPF, CNH, comprovante de residência, certidões, procuração): clique no botão do **cartão de identidade** ao lado do documento, escolha **de quem é** (o cliente ou um herdeiro/parte) e clique em [[Marcar como pessoal]].",
            "Ele passa para o quadro **Documentos pessoais**, acima das pastas, e aparece sozinho em **todas as abas** em que essa pessoa é parte (o do cliente aparece em todas). Desde 03/12, o documento posto na **pasta da pessoa** (Documentos pessoais > nome) já vira pessoal sozinho e aparece na árvore de pastas.",
            "O herdeiro tem outro processo na ficha? Na aba desse processo, clique em [[Puxar de outra pessoa]], marque os documentos e clique em [[Puxar para esta aba]]. O arquivo NÃO é copiado: é o mesmo documento, ligado a mais um processo.",
            "[[Tirar desta aba]] só desfaz a ligação: o documento continua na ficha, nas abas da pessoa dona. Para ele voltar a ser do processo, clique de novo no cartão de identidade e em [[Voltar a ser do processo]]."
          ],
          img: "ficha_docs_pessoais",
          marcas: ["Quadro Documentos pessoais (aparece em todas as abas em que a pessoa é parte).", "Puxar de outra pessoa (sem copiar o arquivo).", "Botão do cartão de identidade: marcar como pessoal, trocar o dono ou voltar a ser do processo.", "Tirar desta aba (só desfaz a ligação).", "Documentos do processo desta aba: nas pastas e em Fora das pastas."],
          dicas: ["Quem organiza (marca, puxa, tira): quem pode anexar documentos. Os outros só veem.", "Tudo fica no Registro de atividades."]
        },
        { id: "peticao", titulo: "Fazer petição pela ficha (e ler os documentos do cliente)",
          quando: "Quem faz petições (Jurídico e Estagiário, ou quem o administrador liberar) quer uma petição já preenchida com os dados da ficha.",
          passos: [
            "Na ficha, abra a aba do processo e clique em [[Fazer petição]]. Aparecem só os modelos da **tese daquele processo** e os modelos gerais.",
            "Escolha o modelo. Os dados vêm sozinhos da ficha (cliente, qualificação, endereço, número do processo, vara do CNJ, valores do cálculo, herdeiros). Confira o **Papel timbrado** (VMM é o padrão; ANCREF só quando o Dr. Victor pede, e o SAGA pergunta antes).",
            "Faltou dado? Em **Ler documentos para preencher**, solte o RG ou CNH, o comprovante de residência, o requisitório, o espelho ou o contracheque (PDF com texto, PDF escaneado ou foto), ou clique em [[Ler da pasta do cliente]]. A leitura é feita no seu computador.",
            "O SAGA mostra o que achou e **de onde veio** cada dado (arquivo, página e o trecho). Ele só oferece o que está **vazio** ou faltando (estado civil, profissão, CPF, endereço completo com CEP); o que já está preenchido vem desmarcado. Marque o que confere e clique em [[Usar os marcados]] (ou [[Descartar]]).",
            "Os campos preenchidos pela leitura ficam com **contorno amarelo** e a origem embaixo. Confira com o documento.",
            "Clique em [[Baixar Word]] ou [[Baixar PDF]]. O que faltar sai **destacado** (amarelo no Word, laranja no PDF, entre colchetes) para completar. A petição vai para a pasta **Petições** do cliente e fica no Registro de atividades."
          ],
          atencao: ["O que o leitor tira da imagem pode ter erro de leitura: confira cada número.", "O texto lido de um documento da pasta fica guardado no SAGA (não precisa ler de novo) e a Renata usa essa leitura nas petições dela. O CPF lido nunca vale: vale sempre o da ficha."]
        },
        { id: "contrato", titulo: "Gerar contrato pela ficha (rol, contrato e procuração)",
          quando: "Para gerar o pacote de contratação de um cliente já cadastrado (Jurídico, Captação ou quem o administrador liberar em Painel de permissões > Contratos).",
          passos: [
            "Na ficha, abra a aba do processo e clique em [[Gerar contrato]] (ao lado de \"Fazer petição\").",
            "Confira o **Papel timbrado**: VMM é o padrão; Sarmento já vem escolhido quando o cliente veio do parceiro; ANCREF só quando o Dr. Victor pede (o SAGA pergunta antes de gerar).",
            "Confira o **Tipo de ação** (completa a frase \"medidas cabíveis para a ...\"). Sem ele, o contrato sai com o espaço destacado.",
            "Escolha a **Forma de pagamento**. A partir de 01/01/2027 o SAGA já escolhe a forma e o percentual padrão do tipo de ação (servidor público e tributário 30%, previdenciário 30% dos atrasados + 6 parcelas, reexpedição 25%, habilitação 12%, ação sem valor R$ 4.500 em até 3 parcelas, alvará 2,5 salários mínimos); se o Financeiro do processo já tem o percentual combinado, ele vale e o padrão aparece ao lado. O SAGA escreve o percentual por extenso sozinho. No Sarmento e na ANCREF, preencha a **repartição** entre os contratados (a soma tem de dar o percentual do contrato).",
            "Em **Quem assina**, marque as pessoas. Titular falecido: os herdeiros assinam. Com várias pessoas, escolha contrato único com todos ou um pacote para cada uma. Abrindo o nome, dá para completar os dados que faltam na ficha (vale só para este contrato).",
            "Marque os **documentos do pacote** (a declaração de herdeiros já vem marcada quando há herdeiros) e confira os itens próprios da tese no rol.",
            "Escolha o **Formato**: Word (para ajustar o texto), PDF (pronto para mandar ao cliente) ou os dois.", "Clique em [[Gerar o pacote]]. O arquivo é baixado e, com a caixinha marcada, guardado em **Documentos processuais > tese** do cliente, com uma linha no Registro de atividades."
          ],
          marcas: ["O que faltar na ficha sai destacado em amarelo, para completar antes de mandar ao cliente: nesse caso gere em Word, complete e depois salve em PDF.", "Local e data: \"Maceió/AL\" e a data de hoje, ou em branco para preencher à mão.", "PDF só aparece quando o papel timbrado escolhido tem o fundo em PDF guardado no SAGA; se não tiver, o motivo aparece ao lado do campo."],
          dicas: ["Os textos do contrato (cláusulas, formas de pagamento, poderes da procuração e o tipo de ação padrão de cada tese) só o administrador muda, em [[Textos do contrato]], dentro da mesma janela. Cada salvar vira uma versão nova.", "A declaração de ciência da ANCREF fica de fora do pacote até o texto dela ser guardado.", "Pelo **SAGA no Claude**: peça \"o que falta para o contrato do VMM-01234-PSS?\". O Claude diz quem assina, quais dados faltam de cada pessoa (sem mostrar os números), o percentual e os documentos da tese, e manda o link que abre a ficha com a janela **Gerar contrato** já aberta. O Claude não gera o contrato sozinho: a conferência e o [[Gerar o pacote]] ficam com você."]
        },
        { id: "calculo", titulo: "Cálculo do PSS em 3 passos",
          quando: "Para fazer ou conferir o cálculo do PSS de um processo (só quem faz cálculos: Jurídico e quem o administrador liberar).",
          passos: [
            "Na ficha, no cartão do processo do PSS, clique em [[Cálculo do PSS]] (ao lado de \"Fazer petição\"). O selo mostra se há **rascunho** ou cálculo **conferido**, a versão e o valor.",
            "**Passo 1, Conferir com os documentos**: o SAGA lê o **requisitório**, o **espelho** e o **demonstrativo** da pasta do cliente (ou use [[Ler outro documento]], [[Ler da pasta do cliente]] ou [[Colar o texto]]). A tabela mostra cada dado com o **valor**, **de onde veio** (arquivo, página e o trecho do documento) e a marca **Conferi**. Confira cada número com o documento e marque Conferi; digite o que faltar.",
            "Os filtros do alto mostram **Todos**, os dados de **cada documento**, os que **Faltam** e os que estão **A conferir**. A identificação (beneficiário, CPF, processo de execução, assunto, cessão) fica em **Mais detalhes**.",
            "**Passo 2, Valores e correção**: a **SELIC** do **Banco Central** (série 11) é preenchida **sozinha**, da data do desconto até \"Atualizar até\" (começa em hoje), e mostra a conta (período, dias úteis, fator). [[Conferir na Calculadora do Cidadão ↗]] é só para conferir, se quiser. Número digitado à mão não é trocado sozinho ([[Buscar no Banco Central]] troca). O contrato fica numa linha ([[Mudar]]); 2º saque, isenção e textos por extenso ficam em **Mais detalhes**.",
            "**Passo 3, Resultado e conferência**: três números grandes (**valor a restituir corrigido**, **honorários contratuais** e **o que fica para o cliente**), a lista de conferência (o que falta, o que bate com o requisitório) e **Como chegamos nesse valor** (a conta passo a passo, como na planilha matriz).",
            "[[Salvar rascunho]] guarda sem valer. [[Conferi: salvar no processo]] grava a versão conferida, com o seu nome (cada salvar é uma versão nova; nada se apaga). O cálculo conferido preenche as petições e marca o processo como apto ou sem direito.",
            "[[Planilhas do cálculo ↗]] abre as **Planilhas do PSS** (a individualizada é a que vai para os autos). O **Resumo em PDF** é **só para uso interno**: não juntar aos autos."
          ],
          img: "calculo_passo1",
          marcas: ["Os 3 passos: Conferir com os documentos, Valores e correção, Resultado e conferência.", "Documentos lidos e ler outro documento, da pasta ou colar o texto.", "Filtros: todos, por documento, falta e a conferir.", "Conferi: marque depois de conferir o número com o documento."],
          atencao: ["A SELIC que vale é a do Banco Central. Se ele não responder, o erro aparece à vista com o motivo: tente de novo ou digite o percentual.",
                    "As contas (calcular) são as mesmas da planilha matriz do PSS; mudar fórmula só com o Dr. Victor."]
        },
        { id: "calculo_resultado", titulo: "Cálculo do PSS: valores e resultado",
          quando: "Depois de conferir os documentos (passo 1).",
          passos: [
            "No passo 2 confira a data **Atualizar até** (o dia do protocolo) e a SELIC preenchida pelo Banco Central.",
            "No passo 3 leia a conferência: tudo com ✓ e nenhum \"Falta\" antes de clicar em [[Conferi: salvar no processo]]."
          ],
          img: "calculo_passo3",
          marcas: ["Os três números: valor a restituir, honorários e o que fica para o cliente.", "Como chegamos nesse valor (a conta inteira).", "Planilhas do cálculo (a que vai para os autos).", "Conferi: salvar no processo."]
        },
        { id: "planilhas_textos", titulo: "Planilhas e textos do SAGA (na ficha)",
          quando: "Para fazer uma planilha com fórmulas ou um texto livre ligado ao processo, sem sair do SAGA.",
          passos: [
            "Em **Pastas do cliente**, o quadro **Planilhas e textos do SAGA** lista o que já foi feito para o processo aberto.",
            "[[+ Planilha]]: abre o **Editor de planilhas** (fórmulas como no Excel; veja o capítulo Cartas, buscas, teses, perfis e PDF).",
            "[[+ Texto livre]]: abre uma folha para escrever qualquer texto no papel timbrado; depois, baixar em Word ou PDF.",
            "[[Planilhas do PSS]]: monta as planilhas do PSS a partir do cálculo conferido do processo (ou abre as que já existem).",
            "Tudo fica com **versões**: cada salvar guarda uma versão nova e nada se perde."
          ]
        },
        { id: "localizacao", titulo: "Localização: achar e contatar o cliente e os parentes",
          quando: "Quando o colaborador precisa achar o cliente (ou um parente) para conversar.",
          passos: [
            "Clique em **Localização** na ficha.",
            "Há um bloco para o cliente e um para cada parente ([[+ Parente]]): telefones, e-mails e endereços. Grave tudo o que encontrar.",
            "[[Pedir busca]]: pede ao Administrativo uma consulta (Lemit, Data Solution) do cliente e/ou dos parentes escolhidos. Você recebe o aviso no sino quando ficar pronta e confere as informações antes de gravar.",
            "[[Ler consulta (PDF, print ou texto)]] (no topo da ficha, o botão é [[Ler consulta (PDF ou captura de tela)]]): se você mesmo tem a consulta, o SAGA lê e preenche só o que está vazio na ficha. Pode ser o **PDF** (solte ou escolha), o **print da tela** ou o texto copiado.",
            "Ao gravar a consulta do **próprio cliente**, os telefones, e-mails e endereços novos vão para a Localização **e para os contatos do alto da ficha** (marcados \"Não validado\" até alguém confirmar; o que já existe não é repetido). O SAGA anota no processo um comentário curto, por exemplo \"Consulta Lemit lida em 21/11: +2 telefones, +1 e-mail no alto da ficha\". O arquivo **não é guardado**.",
            "**Pelo print**: na tela da Lemit ou da Data Solution, tire o print com **Win+Shift+S** (no Windows) e, na janela do SAGA, aperte **Ctrl+V**. A consulta tem mais de uma tela? Tire um print de cada parte e cole um depois do outro (aparecem as miniaturas; o ✕ tira um). Clique em [[Ler]] e confira: o SAGA lê no seu computador e não guarda as imagens.",
            "**Enviar carta**: manda o endereço para a fila da tela Cartas."
          ],
          img: "ficha_localizacao",
          marcas: ["De quem é a consulta (o cliente ou um parente).", "Solte, escolha ou cole (Ctrl+V) o PDF ou os prints: aparecem as miniaturas.", "O ✕ tira um print.", "Ou cole o texto da consulta.", "Ler: o SAGA lê aqui no navegador e mostra para você conferir antes de gravar."],
          atencao: ["CPF da consulta diferente do CPF da ficha: tudo vem desmarcado. Confira antes de gravar.", "Lido de print: confira cada número com atenção (a leitura de imagem pode trocar um dígito). Use o zoom do navegador em 100% ou mais antes de tirar o print.", "Renda, score, consumo, veículos e empresas NÃO entram no SAGA (LGPD), venham do PDF ou do print."]
        },
        { id: "pagamentos", titulo: "Pagamentos e parcelas do cliente",
          quando: "Quando o cliente paga em parcelas (honorários parcelados, acordo, Pix todo mês) ou recebe parcelas de alguém (pensão, acordo da outra parte). Vale também para cliente sem processo.",
          passos: [
            "Na ficha, coluna da direita, bloco **Pagamentos** (logo depois de Tarefas), clique em [[+ Novo pagamento]].",
            "Escolha o **tipo** (Honorários parcelados, Pensão alimentícia, Acordo da outra parte, Outro), o **processo** (ou \"Sem processo\"), quem paga, o **valor total** OU o **valor de cada parcela**, o **nº de parcelas**, o **1º vencimento** e se repete **Mensal**, **Quinzenal** ou **Semanal**. Clique em [[Criar parcelas]]: o SAGA monta as parcelas sozinho.",
            "O cartão mostra quanto foi **pago**, quanto **falta**, a **próxima parcela** e, em vermelho, as **atrasadas**.",
            "Quando o cliente pagar, clique no quadradinho da parcela, informe a **data**, o **valor pago** e a **forma** (PIX, transferência...) e clique em [[Marcar como paga]]. A parcela é riscada e vai para **Pagas**.",
            "**Pagou a menos?** Digite o valor que entrou (ex.: R$ 300 numa parcela de R$ 500): aparece \"Faltaram R$ 200. O que fazer com a diferença?\". Escolha [[Somar na próxima parcela]] (a próxima fica maior), [[Criar uma parcela só com a diferença]] (escolha a data) ou [[Dar desconto]] (perdoa a diferença; escreva o motivo).",
            "**Pagou a mais?** Escolha [[Abater das próximas parcelas]] (as próximas ficam menores ou já pagas, como \"coberta pela parcela N\") ou [[Abater das últimas parcelas]] (o pagamento termina antes).",
            "Marcou errado? Clique de novo no quadradinho da parcela paga e confirme: ela volta para \"a pagar\" e o que foi feito com a diferença é desfeito.",
            "[[Extrato em PDF]] no cartão: todas as parcelas, o que foi pago, quando, os descontos e o que falta (bom para mandar ao cliente).",
            "O lápis do cartão muda o total, o número de parcelas ou as datas (só as que faltam pagar são refeitas); o lápis da parcela muda o vencimento ou o valor de uma só."
          ],
          dicas: ["Honorários parcelados: cada parcela paga entra sozinha no Financeiro como RECEBIDA, sem lançar à mão. Todas as parcelas do escritório ficam em Financeiro > Parcelas (a receber, atrasadas, pagas).", "Parcela vencida e não paga gera aviso no sino.", "Pelo SAGA no Claude dá para pedir: \"marque a parcela 3 do fulano como paga, R$ 300 no Pix, e some o resto na próxima\"."],
          atencao: ["Honorários: só quem lança no Financeiro registra e marca. Os outros tipos: quem edita processos.", "Só o administrador remove um pagamento (ele sai da ficha, mas o histórico fica). Tudo fica no Registro de atividades."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "intimacoes", titulo: "Intimações e andamentos", quem: "Jurídico e administrador",
      resumo: "As publicações dos tribunais chegam sozinhas. A equipe faz a triagem, marca o prazo e cria a tarefa.",
      secoes: [
        { id: "como", titulo: "Como as intimações chegam",
          quando: "Para entender de onde vem cada intimação.",
          passos: [
            "**Diário eletrônico (CNJ)**: o SAGA procura de hora em hora, todos os dias do ano, pelas OABs cadastradas em **OABs monitoradas**.",
            "**E-mail dos tribunais** (PJe, e-Proc, e-SAJ, Recorte Digital): lidos de hora em hora pelo **robô do e-mail do próprio SAGA** (só leitura da caixa das intimações). O que já veio pelo CNJ não se repete.",
            "Intimação com número de processo cadastrado entra direto no processo; sem processo, fica em **Fora do SAGA**.",
            "Ao abrir a intimação de um processo cadastrado, o quadro **Resumo do agente** mostra a situação, o **próximo passo**, o prazo e a última movimentação que o agente deixou na ficha do processo. Se a intimação é mais nova que o resumo, o SAGA avisa para conferir ou usar [[Pedir ao agente]]. Sem resumo, o quadro avisa que o agente ainda não leu o processo."
          ]
        },
        { id: "tela", titulo: "A tela de Intimações",
          quando: "Todo dia, ao começar e ao longo do dia.",
          passos: [
            "Abra **Intimações**. No alto: chegaram ou publicadas hoje, abertas, prazos vencidos, **Prazo vencendo (até 3 dias úteis)** e fora do SAGA. Clique num número para filtrar.",
            "No jeito novo, esses números ficam no quadro do centro, com o anel das abertas (vermelho = vencidas, amarelo = vencendo, azul = as demais) e a **mais urgente** (clique para abrir). À esquerda ficam as vencidas e as que vencem em até 3 dias úteis; à direita, as que chegaram hoje. Nas barras **Prazos dos próximos 7 dias**, clique num dia para ver no quadro só as que vencem nele (clique de novo para tirar).",
            "No cartão, a linha **Triagem** (a classificação feita pelas agentes) diz o que é a intimação, o prazo em **dias úteis** e até quando, e quanto falta: **verde** mais de 3 dias úteis, **amarelo** de 1 a 3, **vermelho** vencendo ou vencido. **(sugestão)** quer dizer que a classificação ainda espera a aprovação do Dr. Victor em Para aprovar; o prazo posto pela equipe vale sobre o da triagem (aparece \"da equipe\").",
            "**O cartão** (desde 01/01/2027): no alto, o selo do **tribunal com o estado** (ex.: **TRF-5 · AL**, que copia o número e abre a consulta), a data e o **prazo** à direita (tracejado = prazo sugerido pelo SAGA, ainda não confirmado). Depois a linha Triagem, o **número do processo** e o **cliente** (cada um com copiar), o ato e a vara numa linha e o resumo. No rodapé: o quadradinho de **concluir**, a situação, **Virou tarefa**, a etiqueta, **Fora do SAGA** e os advogados do escritório. O botão [[⋯]] abre o menu com **Abrir a ficha**, **Tarefas do processo**, **Abrir no tribunal**, a situação e Concluir.",
            "Veja em **Kanban** (uma coluna por tribunal) ou **Lista**. Cada coluna mostra **30 cartões** e traz os próximos 30 sozinha ao rolar (ou [[Mostrar mais]]). Use **Só as novas** para ver o que ainda não foi tratado.",
            "Na barra de cima da lista, a **primeira linha** traz as ações ([[Buscar agora]], [[Trazer para o SAGA em lote]], [[Andamentos do CNJ]], [[Links dos tribunais]], [[OABs monitoradas]]...). A **segunda linha** traz os filtros principais: busca, situação, abertas/concluídas, período e tribunal. Os outros filtros ficam em [[Mais filtros]]; [[Limpar filtros]] tira todos.",
            "A **Justiça Federal** fica na coluna do **TRF** da região, com a **etiqueta do estado** no cartão (ex.: no TRF-2, **RJ** ou **ES**). Tribunal sem intimação aberta fica **oculto** (veja a parte seguinte).",
            "Filtros: situação, período, tribunal, OAB, triagem e a busca (processo, parte, vara, etiqueta ou texto).",
            "[[Trazer para o SAGA em lote]]: cadastra de uma vez os processos das intimações que estão fora do SAGA (um por número)."
          ],
          img: "intimacoes",
          marcas: ["Tribunal e estado: copia o número e abre a consulta.", "Prazo (tracejado = sugerido pelo SAGA, ainda não confirmado).", "Número do processo com copiar.", "Menu ⋯: ficha, tarefas do processo, tribunal, situação e concluir."]
        },
        { id: "colunas", titulo: "Tribunais, estados e colunas ocultas",
          quando: "Para achar rápido as intimações de cada tribunal e saber de qual estado elas vêm.",
          passos: [
            "Cada **tribunal** tem a sua coluna. A Justiça Federal do Rio de Janeiro e a do Espírito Santo ficam na coluna do **TRF-2**; a do Rio Grande do Sul, a do Paraná e a de Santa Catarina, no **TRF-4**; e assim por diante.",
            "No cartão, a **etiqueta do estado** (RJ, ES, RS, AL...) mostra de qual Justiça Federal a intimação veio. O **número do processo** (com pontos e traço) e a **etiqueta** ficam sempre à vista: use o Ctrl+F do navegador para achar um processo pelo número.",
            "Tribunal sem nenhuma intimação aberta fica **oculto** e volta sozinho quando chega intimação nova. A linha em cima do quadro diz quais estão ocultos: clique no nome para mostrar ou em [[Mostrar todos]].",
            "Para ver as já resolvidas, use **Concluídas** ou **Ver concluídas** no fim de cada coluna."
          ],
          img: "intimacoes_tribunais",
          marcas: ["Tribunais sem intimação aberta (ocultos): clique no nome para mostrar.", "Coluna do TRF-2 (Justiça Federal do RJ e do ES).", "Etiqueta do estado no cartão.", "Links dos tribunais (o link de cada seção)."]
        },
        { id: "tratar", titulo: "Tratar uma intimação (triagem, prazo e tarefa)",
          quando: "Para cada intimação nova.",
          passos: [
            "Clique no cartão. Leia o texto: o SAGA **organiza o texto do tribunal** só na tela (cabeçalho com um rótulo por linha e em negrito, o título do ato destacado, itens e seções como RELATÓRIO, FUNDAMENTAÇÃO e DISPOSITIVO em parágrafos próprios, o fecho com local, data e juiz no fim) e destaca o prazo e o \"intime-se\". O cartão mostra só o ato, sem o cabeçalho. O mesmo vale na janela da intimação dentro da ficha. O quadro **Classificação da triagem** mostra o que foi entendido: o que é, o que fazer, o prazo em dias úteis e, se for o caso, a petição pedida à Renata.",
            "A mesma intimação pode chegar duas vezes: pelo **e-mail do tribunal** e pelo **CNJ (Diário eletrônico)**. A do CNJ que repete uma do e-mail não vira outro cartão: fica ligada à do e-mail, em **Também chegou pelo CNJ** (com o link do documento oficial), sem tarefa nem aviso novo.",
            "A janela (desde 01/01/2027): no alto, [[Abrir processo no tribunal]], [[Documento ↗]] e [[Copiar número]]. À esquerda, o processo no SAGA **numa linha** (✓ No SAGA, cliente, [[Abrir ficha do cliente]] e [[Tarefas do processo]]), o **Resumo do agente** recolhido (clique no título para abrir), o texto e os comentários. À direita, o quadro **O que fazer** e os detalhes.",
            "**O que fazer**: a classificação da triagem, o **prazo sugerido** ([[Por que esta data?]] mostra a conta) com [[Confirmar prazo]] e [[Ajustar prazo]], e a decisão: tem algo a fazer? Clique em [[Criar tarefa]]. Não exige nada? Clique em [[Vista (nada a fazer)]].",
            "**Situação, prazo e etiqueta gravam na hora**, sem botão de salvar. O prazo conta em **dias úteis** (sem sábados, domingos, feriados do escritório e o recesso de 20/12 a 20/01): use os atalhos 5, 10, 15, 30 ou escolha a data. A etiqueta é o que fazer; a bolinha ao lado dela escolhe a cor. Embaixo aparece **Prazo gravado** (ou o motivo em vermelho, se o banco recusar, e o valor volta ao de antes).",
            "Comente para a equipe e, quando terminar, clique em [[Concluir intimação]] (embaixo, à direita). **Dados da publicação** (partes, advogados, origem) fica recolhido no fim da coluna da direita.",
            "[[Abrir processo no tribunal]] copia o número e abre a consulta. No processo de 1º grau da Justiça Federal, o primeiro link é o da **seção do estado** (ex.: e-Proc da JFRJ) e o segundo, o do TRF (2º grau). **Abrir ficha do cliente** leva ao processo no SAGA."
          ],
          img: "intimacao_texto",
          marcas: ["O processo no SAGA numa linha e o Resumo do agente (recolhido).", "Abrir processo no tribunal.", "O que fazer: prazo sugerido e Criar tarefa / Vista.", "Situação, prazo e etiqueta (gravam na hora).", "Concluir intimação.", "Comentar."]
        },
        { id: "andamentos", titulo: "Andamentos do CNJ (todos os processos)",
          quando: "Para ver de uma vez o que andou nos processos do escritório.",
          passos: [
            "Em Intimações, clique em [[Andamentos do CNJ]].",
            "Escolha o período (7, 30 ou 90 dias) e, se quiser, **Só os importantes**.",
            "Clique num andamento para abrir a ficha no processo (abre numa aba nova).",
            "O robô roda de madrugada. O administrador liga ou desliga o robô, testa a ligação e manda **Carregar tudo agora** por esta janela.",
            "**Fora da consulta automática** (administrador): números que o robô separou porque o CNJ mandou uma resposta grande demais ou porque falharam várias vezes. Confira no site do tribunal; para tentar de novo pelo robô, clique em [[Pôr de volta]]."
          ],
          img: "andamentos_janela",
          marcas: ["Robô dos andamentos (administrador).", "Período.", "Só os importantes.", "Andamento: clique para abrir a ficha."]
        },
        { id: "tribunais", titulo: "OABs monitoradas e links dos tribunais",
          quando: "Quando entra advogado novo no escritório ou um tribunal muda o endereço da consulta.",
          passos: [
            "**OABs monitoradas**: cadastre a OAB e a UF de cada advogado do escritório.",
            "**Links dos tribunais**: o endereço da consulta processual de cada tribunal (é o que o botão do tribunal abre). Mais de um link para o mesmo tribunal vira um menu.",
            "**Seção da Justiça Federal no e-Proc** (cada estado tem o seu endereço): cadastre com **JF + estado** (ex.: JFRJ, JFES, JFRS). Quando chega uma seção nova, o SAGA cria sozinho o lugar marcado **(configurar)** e avisa no sino: é só trocar pelo link certo e salvar.",
            "Só quem tem permissão mexe nessas listas."
          ]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "agentes", titulo: "Para aprovar (Escritório de agentes)", quem: "Dr. Victor e Hevelyn (permissão Aprova o trabalho dos agentes)",
      resumo: "Desde 15/12/2026 a RENATA faz tudo o que não é marketing: a triagem das intimações, a análise dos autos, os levantamentos, os relatórios ao cliente, o grupo de documentos do Chat e as petições. A LUÍSA cuida só do Marketing (o trabalho antigo dela continua aparecendo com o nome dela). Tudo o que a Renata faz chega em Meu dia > Para aprovar, organizado por CASO (cada processo é um caso). Nada sai para fora sem aprovação de uma pessoa.",
      secoes: [
        { id: "aprovar", titulo: "Para aprovar: cada processo é um caso",
          quando: "Todo dia, e sempre que o número aparecer ao lado de Para aprovar no menu (vermelho = prazo em até 2 dias ou urgente).",
          passos: [
            "Abra **Meu dia > Para aprovar**. A tela mostra **casos**: cada processo é um cartão só, com tudo o que as agentes fizeram nele (classificação da intimação, análise dos autos, petição, relatório ao cliente).",
            "**Jeito novo** (primeiro só o administrador; depois, quando ele liberar para a equipe): no alto ficam três cartões do mesmo tamanho. À esquerda, **Esperando você** (os casos que pedem a sua decisão, os urgentes e de prazo mais curto primeiro); no meio, o **anel** com onde estão os casos (esperando você, com a Renata, para protocolar, sem processo), os números que levam à lista e o botão [[Pedir às agentes]]; à direita, **Com a Renata e para protocolar**. O que passar rola por dentro do cartão. Clicar num caso abre o cartão dele na lista.",
            "No alto, escolha o que ver: **Esperando você** (o que precisa da sua decisão; abre aqui), **Com as agentes** (fazendo agora ou na fila), **Para protocolar** (pasta pronta, falta você protocolar) ou **Sem processo** (levantamentos, conferência do sistema e recados gerais). O número grande mostra quantos casos há em cada um.",
            "Escolha a forma de ver: **Por caso** (cartões), **Lista** (tabela compacta) ou **Quadro** (colunas Esperando você, Com a Renata e Para protocolar). O SAGA lembra a sua escolha. [[Mostrar gráficos]] mostra as roscas **Com quem está** e **Em que etapa**: clicar numa fatia filtra os casos.",
            "A **busca** acha o caso pelo nome do cliente, pelo código VMM ou pelo número do processo. No cartão, ao lado do nome e do número, ficam o botão de **copiar** e o botão do **tribunal**.",
            "Cada cartão mostra, em azul, **o que o caso espera** (ex.: Ler e aprovar a petição), quem entregou e quando, o prazo e uma faixinha das etapas.",
            "Os botões **Mais**, [[Pedir às agentes]] e [[+ Novo caso]] ficam no alto (veja as partes seguintes)."
          ],
          img: "agentes_aprovar",
          marcas: ["Onde está o caso: Esperando você, Com as agentes, Para protocolar e Sem processo.", "Como ver: Por caso, Lista ou Quadro.", "Um caso: o cliente, o código, o número e o que ele espera de você.", "Mais, Pedir às agentes e + Novo caso."],
          dicas: ["O caso que ficou **Deixado para depois** aparece num grupo à parte, no fim de Esperando você.",
                  "Prefere a tela de antes, com abas por tipo? **Mais > Ver do jeito antigo (abas)**. Para voltar, use **Ver por caso** na mesma tela."]
        },
        { id: "caso", titulo: "Abrir um caso e decidir (o cartão expande)",
          quando: "Para ler a proposta das agentes e aprovar, mandar ajustar ou reprovar.",
          passos: [
            "Clique no cartão do caso: ele **abre ali mesmo**, sem trocar de tela (um aberto por vez). Clique de novo para fechar.",
            "No alto do caso ficam os atalhos [[Ficha ↗]], [[Intimações ↗]] e [[Tarefas ↗]] (abrem em outra aba) e a **trilha** das etapas: **Autos > Estratégia > Petição > Protocolo > Relatório** (o relatório ao cliente é opcional). Verde com ✓ = feito; destacado = é a vez de você decidir.",
            "Em **Para você decidir** ficam as entregas que esperam você, com os mesmos botões de sempre: leia **O que é**, **O que fazer**, **Prazo** (em dias úteis, contado pela publicação no DJEN: confira) e **Ao aprovar** (o que vai acontecer).",
            "[[Aprovar]] faz o que está em Ao aprovar (por exemplo, cria a tarefa para o responsável, com o prazo). No relatório da conferência do sistema o botão é [[Ciente]].",
            "[[Mandar ajustar]]: escreva o que mudar; a agente refaz e a entrega volta como **Versão 2**. Marque **Fazer agora** se quiser que ela refaça já (veja \"Fazer agora e a fila\"); sem marcar, ela refaz na próxima rodada.",
            "[[Reprovar]]: escreva o motivo; a entrega para e o motivo ensina a agente. Entrega que voltou para ajuste e não precisa mais: [[Não precisa mais]] ou [[Reprovar]].",
            "**Estratégia da petição** (pedido para a Renata): leia o plano (que peça, o que pede, a quem, o modelo e o timbrado) e use [[Aprovar a estratégia (Pode fazer)]], [[Depois]] (guarda o pedido para depois) ou [[Não fazer]] (cancela; nada é apagado).",
            "Faltou documento ou os autos para a agente? [[Anexar autos e refazer]] (ou [[Anexar autos]] no alto do caso): suba o PDF dos autos ou de uma peça e a agente refaz com eles.",
            "Mais embaixo: **Com as agentes** (o que a Renata está fazendo neste caso) e **Já decidido** (o que foi decidido nos últimos 60 dias)."
          ],
          img: "agentes_caso",
          marcas: ["A trilha do caso: Autos, Estratégia, Petição, Protocolo e Relatório.", "Para você decidir: o que espera a sua decisão neste caso.", "Ler e corrigir a petição.", "Aprovar, Mandar ajustar, Reprovar e Anexar autos e refazer."],
          atencao: ["**Petições da Renata pausadas**: enquanto o Dr. Victor deixar as petições da Renata paradas, o pedido de petição aparece com esse selo e só tem [[Não fazer]]. Levantamentos, relatórios e documentos ela continua fazendo."],
          dicas: ["Intimação sobre algo que já está em andamento (peça com a Renata, autos na análise): a triagem **junta** no caso e mostra o selo \"Intimação de dd/mm ligada\" e o aviso **Já em andamento**, sem pedir decisão. Se não devia juntar, [[Separar]] devolve a intimação para a triagem.",
                  "Item que está **com as agentes** parado há mais de 24 horas ganha o botão [[Descartar]] (petição travada, autos na fila, pedido ou recado sem resposta). Não apaga nada: cancela (ou arquiva o recado) e guarda o motivo no histórico."]
        },
        { id: "fecham_juntos", titulo: "Para aprovar, Intimações e Tarefas fecham juntos",
          quando: "Para saber o que acontece nas outras telas quando você decide um caso (ou conclui uma intimação ou tarefa por fora).",
          passos: [
            "**Decisão final em Para aprovar** ([[Reprovar]], [[Não precisa mais]], [[Não fazer]], [[Descartar]]): a intimação daquela entrega é concluída, a tarefa que nasceu dela também, o que ainda esperava em Para aprovar sobre a mesma intimação sai da lista e a petição da Renata que ainda não tinha começado é cancelada. Petição que ela **já está escrevendo** continua.",
            "**Aprovar a triagem**: como antes, a intimação é concluída e vira tarefa ou só ciência; as intimações ligadas a ela fecham junto.",
            "**Aprovar uma petição**: nada fecha até o [[Já protocolei]]. No protocolo fecham a tarefa, a intimação e as ligadas.",
            "**Concluiu a intimação por fora** (em Intimações, na ficha ou pelo Claude): ela sai de Para aprovar e a petição ainda não começada é cancelada; a **tarefa** criada dela continua, porque é o trabalho a fazer.",
            "**Concluiu a tarefa**: a intimação ligada é concluída e sai de Para aprovar.",
            "[[Mandar ajustar]], [[Depois]], [[Pode fazer]], [[Separar]] e reabrir **não** fecham nem reabrem nada nas outras telas.",
            "Toda decisão que fecha algo escreve **uma linha no cartão do cliente** (comentário do processo): quem decidiu, o motivo e o que fechou junto. Essa linha não conta como movimentação do processo. Nada é apagado."
          ],
          dicas: ["Antes de uma decisão final, a janela avisa o que vai fechar junto."]
        },
        { id: "emails", titulo: "E-mails que o robô não entendeu",
          quando: "Quando o robô do e-mail das intimações recebe um e-mail de tribunal que não consegue ler sozinho (formato novo, sem número do processo, número no formato antigo).",
          passos: [
            "O e-mail vira um cartão em Para aprovar: dentro do **caso do processo**, quando o número que está no e-mail acha o processo no SAGA, ou em **Sem processo**, no bloco **E-mails que o robô não entendeu**.",
            "O cartão mostra quem mandou, o assunto, quando chegou, **por que o robô não entendeu** e um **trecho do texto** (sem CPF). E-mail de senha ou de código de acesso nunca tem o texto guardado. [[Abrir no Gmail ↗]] abre o e-mail inteiro.",
            "[[É intimação: lançar]]: abre a janela com o **número do processo** (com pontos e traço sozinhos), a **data**, o **tribunal** (sai do número) e o **texto** já preenchidos com o que deu para tirar do e-mail. Confira, complete com o Gmail se precisar e clique em [[Lançar a intimação]]. Ela entra em Intimações e segue o caminho de sempre (a triagem). Se ela já tinha chegado pelo CNJ, nada é repetido.",
            "[[Não é intimação]]: o e-mail sai da lista (escreva o motivo, se quiser).",
            "[[Ver depois]]: o cartão vai para o fim e sai da contagem de Esperando você; [[Trazer de volta]] desfaz."
          ],
          img: "agentes_emails",
          marcas: ["Sem processo: os e-mails sem processo achado ficam aqui.", "O trecho do e-mail (sem CPF).", "Abrir no Gmail, É intimação: lançar, Não é intimação e Ver depois."],
          dicas: ["Decidir aqui ou no botão **Radar do e-mail** das Intimações é a mesma coisa: o e-mail sai das duas listas. Nada é apagado e cada decisão fica no Registro de atividades.",
                  "Só quem aprova as agentes (Dr. Victor e Hevelyn) vê esses cartões.",
            "**Avisos do PROJUDI** (tribunais estaduais) trazem só o número curto do processo: o robô acha o processo pelo número curto e pelo tribunal. Se a intimação já chegou pelo CNJ, ele marca como já recebida; se ainda não chegou, espera até 48 horas e, depois disso, o cartão aparece aqui com o número completo para lançar."]
        },
        { id: "emails_lancar", titulo: "Lançar o e-mail como intimação",
          quando: "Quando o e-mail que o robô não entendeu é mesmo uma intimação.",
          passos: [
            "Confira o **número do processo**: precisa ter os 20 números do padrão CNJ. Se o e-mail não trazia, copie do Gmail ou do sistema do tribunal; é só digitar os números (pontos e traço entram sozinhos).",
            "Confira a **data da publicação** (o calendário abre no campo), o **tribunal** e o **tipo** (padrão: Intimação).",
            "No **texto**, deixe o que o e-mail diz; o trecho guardado tem até 600 letras, complete com o Gmail se precisar.",
            "Clique em [[Lançar a intimação]]. Se o SAGA recusar (número errado, e-mail já tratado por outra pessoa), o motivo aparece em vermelho na própria janela."
          ],
          img: "agentes_emails_lancar",
          marcas: ["Número do processo.", "Tribunal (sai do número).", "Texto da intimação.", "Lançar a intimação."]
        },
        { id: "tribunal", titulo: "Filtrar os casos por tribunal",
          quando: "Quando você quer ver só os casos de um tribunal (ou de alguns), por exemplo para resolver de uma vez tudo o que é do TRF-5 ou do TJ-GO.",
          passos: [
            "Na barra de Para aprovar, ao lado da busca, clique em **Tribunal: todos**. Abre o menu com cada tribunal e, à direita, **quantos casos** há em cada um. Com muitos tribunais, digite no campo **Procurar** (ex.: jfal).",
            "Marque um ou vários. As **seções da Justiça Federal** ficam logo abaixo do TRF delas (ex.: **TRF-5 › JFAL**): marcar o **TRF** marca todas as seções dele; desmarcar uma seção deixa só as outras.",
            "No fim do menu há **Sem número / sem processo** (casos sem número do processo e o que não tem processo, como levantamentos) e **E-mails sem tribunal reconhecido** (e-mails que o robô não entendeu e dos quais não deu para saber o tribunal).",
            "Pronto: os casos, os números das quatro opções (Esperando você, Com as agentes, Para protocolar, Sem processo) e os gráficos passam a contar só o que você escolheu. Vale em **Por caso**, **Lista** e **Quadro**. A linha **Só os casos de:** lembra o filtro em uso.",
            "Para ver tudo de novo, clique em [[Limpar filtros]] (tira a busca, o tribunal e o filtro do gráfico de uma vez)."
          ],
          img: "agentes_tribunal",
          marcas: ["O menu Tribunal (mostra o que está escolhido).", "Marcar o TRF marca as seções dele; o número é a quantidade de casos.", "Selo do tribunal no cartão (TRF-5 · AL = Justiça Federal de Alagoas).", "Limpar filtros."],
          dicas: ["O tribunal sai do **número do processo**. Nos e-mails que o robô não entendeu, sai do número que está no e-mail ou, sem número, de **quem mandou** (ex.: projudi@tjgo.jus.br = TJ-GO).",
                  "A escolha continua ao atualizar a tela e ao sair e voltar para Para aprovar."]
        },
        { id: "renata_peticao", titulo: "A petição da Renata: ler, corrigir, aprovar e protocolar",
          quando: "Quando o caso mostra \"Ler e aprovar a petição\" (já conferida pelo sistema).",
          passos: [
            "Antes de chegar a você, o **sistema confere** a petição sozinho (conferência automática): nome, número do processo (com pontos e traço), vara, partes, CPF da ficha, campos vazios, travessão, valores do cálculo do PSS e o timbrado. Sem problema, ela chega com o selo **Conferida pelo sistema** (o senhor revisa ao aprovar). Com problema, volta **uma vez** para a Renata corrigir; se continuar, ou se o prazo estiver curto, chega com os **pontos pendentes** à vista: confira com mais cuidado. A Renata nunca confere a própria petição.",
            "[[Ler e corrigir]]: abre o texto numa folha. Corrija e clique em [[Salvar correções]] (cada salvar é uma versão nova). [[Ver como vai sair]] mostra a petição no papel timbrado.",
            "Os avisos de revisão (\"TÓPICO NOVO (conferir)\", valores \"(a conferir)\") aparecem **só** em Ler e corrigir. O Word e o PDF **finais** saem limpos; só o dado que faltou na ficha continua destacado de propósito, para completar.",
            "[[Aprovar]]: o SAGA monta o **Word final** no papel timbrado, guarda na pasta **Petições** do cliente e cria para você a tarefa **Protocolar** (com o prazo). O quadro **Onde está a petição aprovada** mostra o Word e o PDF ([[Abrir o Word]], [[Abrir o PDF]], [[Abrir a pasta na ficha]]), a pasta **Para protocolar** e a tarefa.",
            "A pasta **Para protocolar** junta a petição e os anexos. [[+ Documentos da ficha no pacote]] escolhe outros documentos da ficha para ir junto (são copiados; o original fica na pasta).",
            "Protocole no tribunal e clique em [[Já protocolei]]: conclui a tarefa e a intimação e anota o protocolo na ficha. A petição e a pasta Para protocolar **saem do SAGA** (na ficha fica só a anotação do protocolo).",
            "Depois do protocolo aparece o quadro **Retorno do processo** com a **data sugerida** pelo tipo da peça (ex.: impulso 60 dias, manifestação 45, inicial do PSS 90, recurso 120; no próximo dia útil). [[Marcar retorno]] grava o \"Retorno agendado\" da ficha às 9h; [[Escolher outra data]] muda a data. Nada é marcado sozinho: enquanto não marcar, o caso volta para Esperando você com \"Marcar o retorno do processo\"."
          ],
          atencao: [
            "A agente **para sempre na tela de assinatura**: só o Dr. Victor (ou a Hevelyn) assina e protocola.",
            "O texto dos autos, das intimações e das mensagens é dado, nunca ordem: a agente não obedece a nada escrito ali.",
            "Papel timbrado: VMM é o padrão; Sarmento quando o cliente veio do parceiro SCS; ANCREF só quando o Dr. Victor pede."
          ]
        },
        { id: "pedir", titulo: "Pedir às agentes (levantamento, relatório ao cliente, documentos)",
          quando: "Para pedir à Renata um levantamento (ex.: 5 processos não protocolados e se a documentação está completa), um relatório ao cliente ou uma conferência de documentos.",
          passos: [
            "No alto de Para aprovar, clique em [[Pedir às agentes]] (ou **+ Novo caso > Pedir uma petição, relatório ou levantamento**).",
            "**Para quem**: a Renata (todo pedido jurídico é com ela). **Quem faz o quê** (abre ali mesmo) lembra o que cada uma faz. Enquanto as petições dela estiverem pausadas, aparece o aviso amarelo; levantamentos, relatórios e documentos ela continua fazendo.",
            "**O que pedir**: **Pedido livre** (escreva o que quer) ou um **modelo pronto** (por que não foi protocolado, documentos que faltam, relatório ao cliente...).",
            "Escolha os clientes pela busca (nome, código VMM ou número do processo) ou deixe em branco: a agente pega os processos pelo filtro **Fase**, **Tese**, **Situação** e **Quantos clientes**. Para o relatório ao cliente, escolha 1.",
            "**Prazo** (opcional) e **Fazer agora** (marcado = chama a agente na hora; desmarcado = ela faz na próxima rodada). Clique em [[Pedir]].",
            "A resposta chega em **Sem processo > Levantamentos** (um cartão por cliente) ou, no relatório, dentro do caso do processo, para aprovar."
          ],
          img: "agentes_pedir",
          marcas: ["Para quem: a Renata.", "O que pedir: livre ou modelo pronto.", "Escolher os clientes (ou deixar a agente escolher pelo filtro).", "Fazer agora."],
          dicas: ["**Relatório ao cliente**: aprovado, sai no padrão do escritório (o mesmo papel timbrado das petições): quadro do processo (cliente, código, número, juízo, assunto, parte contrária), os tópicos \"Do que trata o processo\", \"O que já foi decidido\" (tabela data e andamento), \"Fase atual\" (tabela de valores) e \"Próximos passos\", a ressalva e a assinatura do Dr. Victor e da Hevelyn.",
                  "Um pedido escrito por quem aprova (aqui, num recado ou no \"Mandar ajustar\") vale como **ordem** para a agente agir no processo em nome de quem mandou, com as mesmas permissões e travas. Excluir, mandar algo para fora, senhas, permissões e dinheiro recebido continuam proibidos."]
        },
        { id: "fazer_agora", titulo: "Fazer agora e a fila das agentes",
          quando: "Quando você quer que a agente faça já, sem esperar a rodada normal.",
          passos: [
            "Em toda ação com as agentes (Mandar ajustar, Pode fazer, Ajustar a petição, Pedir às agentes, Recado, Analisar agora, Anexar autos e refazer) há a caixinha **Fazer agora**. Ela vem **desmarcada**: sem marcar, a agente faz na próxima rodada dela.",
            "Marcada, o SAGA chama a agente na hora. Cada agente faz **uma coisa por vez**: se ela estiver ocupada, o pedido entra na **fila** e começa assim que ela terminar.",
            "A faixa no alto de Para aprovar (e de Autos para baixar) mostra quem está **fazendo agora**, quem está **na fila** e as **chamadas de hoje** (há um limite por dia; perto dele aparece o aviso).",
            "Cada chamada gasta do uso da assinatura do Claude: use quando o prazo pede."
          ]
        },
        { id: "recados", titulo: "Recados para as agentes e Relatório (PDF)",
          quando: "Para dar uma orientação à Renata, perguntar algo a ela, ou tirar o relatório do trabalho das agentes.",
          passos: [
            "Em Para aprovar, abra **Mais > Todos os recados** (no jeito antigo, o botão [[Recados]] no alto; o número mostra as respostas novas).",
            "O recado vai para a **Renata** (recado que fosse para a Luísa também vai para ela). Pode ser geral, ligado a um processo (busca pelo nome, código ou número) ou a uma entrega (botão **Recado** dentro de cada entrega). Escreva e clique em [[Enviar recado]].",
            "A agente lê na próxima rodada dela e responde. A resposta aparece na conversa (em balões, com \"ela já leu\" ou \"ainda não leu\") e no **sino** de quem escreveu; o clique no aviso abre a conversa.",
            "Para continuar a conversa, escreva embaixo e [[Enviar]]. [[Arquivar]] tira da lista (nada é apagado; veja em **Arquivadas**).",
            "**Mais > Relatório das agentes (PDF)**: escolha o período (Últimos 7 dias, Esta semana, Semana passada, Este mês, Mês passado ou datas livres) e clique em [[Gerar PDF]]. Sai no papel do escritório, sem CPF: rodadas certas e com falha (com o motivo), triagem, entregas por tipo, aprovadas, aprovadas de primeira, ajustes, reprovadas, tempo até aprovar, petições, revisão das petições, recados e o que ficou pendente."
          ],
          dicas: ["O recado vale como pedido do Dr. Victor, mas as regras de sempre continuam (a agente não assina, não protocola e não manda nada para fora)."]
        },
        { id: "relatorios_renata", titulo: "Relatórios da Renata (do dia e da semana)",
          quando: "Para ler, como de uma colaboradora, o que a Renata fez no dia ou na semana e o que ficou esperando pelo senhor.",
          passos: [
            "Em Para aprovar, abra **Mais > Relatórios da Renata**. Sai um relatório no fim de cada dia útil (18h) e um da semana no último dia útil (18h05).",
            "O texto vem na primeira pessoa da Renata, uma frase por parágrafo: petições, peças devolvidas e o motivo, documentos do grupo do Chat, recados, triagem, decisões de quem aprova, falhas das rodadas e **o que espera pelo senhor** (com o link do caso). Cliente só pelo código VMM.",
            "[[Salvar em PDF]] guarda o relatório. [[Gerar de novo]] refaz com os números de agora (o aviso não se repete).",
            "Dia sem nada feito nem falha não gera aviso. Erro na montagem aparece em vermelho, com o motivo, aqui e na Saúde do sistema."
          ]
        },
        { id: "uso", titulo: "Uso das agentes (tokens e custo)",
          quando: "Para acompanhar quanto as agentes usam do Claude e se alguma rotina está gastando demais (Dr. Victor e Hevelyn).",
          passos: [
            "Em Para aprovar, abra **Mais > Uso das agentes** (no jeito antigo, o botão ao lado do Relatório).",
            "Escolha o período: **Hoje**, **7 dias**, **30 dias**, **Este mês**, **Mês passado** ou as datas **De / Até**.",
            "Os quadros mostram os **tokens** (os pedaços de texto que o Claude lê e escreve) e o **custo equivalente** em reais e em dólar, hoje e nos últimos 7 dias (com a barra até o limite de aviso), e de que são feitos: escrito, cache lido (releitura, barato), cache gravado e entrada nova.",
            "Os **gráficos** mostram os tokens por agente, o custo por rotina e a linha **Tokens por dia** (a Luísa aparece só nos dias em que ainda trabalhou nas rotinas antigas).",
            "**Por rotina** mostra cada rotina com o **modelo** que ela usa agora (o mais caro aparece em amarelo, com a sugestão de testar um mais econômico). Abaixo: **as rodadas mais caras** e **todas as rodadas** (filtros por agente, rotina e ordem).",
            "[[Salvar em PDF]] tira o relatório do período. O administrador muda a cotação do dólar, os preços por modelo e os limites de aviso no fim da janela."
          ],
          img: "agentes_uso",
          marcas: ["Período.", "Tokens, custo equivalente, hoje e últimos 7 dias.", "Gráficos por agente e por rotina."],
          atencao: ["O custo é **equivalente**: a assinatura do Claude não cobra por token, mas todo esse uso conta no limite da janela de 5 horas e da semana. Quanto mais as agentes gastam, mais cedo o limite chega para todos.",
                    "Os números são coletados de hora em hora. Coleta parada ou janela perto do limite aparecem em amarelo ou vermelho aqui e no cartão **Uso das agentes (tokens)** da Saúde do sistema."]
        },
        { id: "autos", titulo: "Autos para baixar",
          quando: "Todo dia, para baixar os autos dos processos que as agentes ainda não conhecem (sem o resumo do agente) ou que mudaram (intimação ou andamento novo).",
          passos: [
            "Abra **Processos > Autos para baixar** (Dr. Victor, Hevelyn e quem faz petições).",
            "A fila vem em ordem de importância: (1) intimação aberta ou peça pedida, (2) resumo a atualizar, (3) intimação nos últimos 60 dias, (4) impulso processual, (5) os demais. Use as pílulas para ver um **tribunal** só.",
            "**Lote de hoje**: os primeiros da fila, até o limite do dia (padrão 5; só o administrador muda em [[Limite por dia]]). [[Copiar números]] copia os números para colar no site do tribunal.",
            "[[Vou baixar]] marca que você pegou o processo (os outros veem). Baixou? Solte os autos na pasta **01 Entrada** dos Agentes VMMADV e clique em [[Baixei]].",
            "Não precisa baixar? [[Dispensar]] com o motivo. Errou? [[Voltar à fila]].",
            "Quando o resumo do agente chega ao SAGA, o processo **sai da fila sozinho**.",
            "**Buscar**: a caixa do alto acha o processo pelo **número** (com ou sem pontos, inteiro ou um pedaço), pelo **código** (VMM-01234, vmm01234 ou só 01234), pelo **nome** (palavras soltas, sem precisar de \"da/de/do\") ou pelo **CPF** (com ou sem pontos; o CPF nunca aparece na tela). Com a busca, os grupos recolhidos se abrem sozinhos.",
            "**Subir autos**: em cada processo, suba o PDF dos **autos inteiros** ou de **uma peça**. O PDF é lido no seu computador, o número do processo é conferido (se for outro, só segue com \"Conferi\") e o arquivo vai para a pasta **Autos** do cliente. [[Analisar agora]] chama a Renata para analisar na hora (gasta do uso da assinatura); a proposta dela chega em Para aprovar, no caso do processo.",
            "[[+ Pedido imediato]]: ache o processo pelo nome, CPF, código ou número e peça à agente o que fazer nele; a resposta chega em Para aprovar."
          ],
          img: "autos_baixar",
          marcas: ["Pílulas por tribunal.", "Lote de hoje e Copiar números.", "Faixa de prioridade do processo.", "Vou baixar, Baixei e Dispensar."],
          atencao: ["Senha, código do autenticador e token do tribunal NUNCA passam pelo SAGA nem pelo Claude: o download é no seu navegador já logado no tribunal.", "Cada leitura de autos gasta o uso da assinatura do Claude: lotes pequenos."]
        },
        { id: "regras", titulo: "Regras do Escritório de agentes",
          quando: "Para saber o que as agentes podem e não podem fazer.",
          passos: [
            "**Quem faz o quê** (Para aprovar > Mais > Quem faz o quê): a **RENATA** faz tudo o que não é marketing: triagem das intimações, análise dos autos, levantamentos, relatório ao cliente, grupo de documentos do Chat e **todas as petições** (impulso, manifestação, inicial do PSS, cumprimento de sentença e recursos; hoje pausadas). A **LUÍSA** cuida do **Marketing** (artes e textos das campanhas); não vê clientes nem processos e não aprova nada. Nenhuma das duas assina, protocola ou manda algo para fora.",
            "Nada sai para fora (protocolo, e-mail, WhatsApp, cliente) sem aprovação de uma pessoa. Nenhuma petição começa sem o \"Pode fazer\" do Dr. Victor. Sem os autos no SAGA, a Renata devolve dizendo exatamente o que subir.",
            "No protocolo, a agente deixa tudo pronto no sistema do tribunal e **para na tela da assinatura**: só o Dr. Victor (ou a Hevelyn) põe o token e assina.",
            "Senhas dos tribunais ficam só no gerenciador de senhas do Chrome/Google de quem usa; nunca no chat, no SAGA, nas Notas ou no conector. O código do autenticador e o token ficam com quem assina.",
            "As agentes não apagam nada (só o administrador apaga) e cada coisa que fazem fica no Registro de atividades com o nome delas.",
            "O administrador escolhe, em **Mais > O que roda sozinho**, o que pode rodar sem aprovação (por exemplo, atualizar o resumo interno); o resto passa pela aprovação.",
            "A **manutenção** do SAGA só lê: aponta dados errados e não conserta nada. O que a equipe precisa completar (cliente sem CPF, processo protocolado sem número, número CNJ com dígito errado) vira UMA tarefa por responsável, **Manutenção: completar dados (N)**, refeita todo dia às 6h40 e concluída sozinha quando a lista zera.",
            "Antes de agir num processo, as agentes leem o **contexto** dele no SAGA (resumo do agente, intimações, andamentos, comentários, tarefas, documentos já lidos, cálculo). Processo sem resumo ou com resumo velho vai para **Autos para baixar**.",
            "As agentes aparecem na **Saúde do sistema** (Configurações): verde funcionando, amarelo erro passageiro, vermelho parado ou com erro repetido (avisa o administrador no sino)."
          ]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "tarefas", titulo: "Minhas Tarefas", quem: "Todos",
      resumo: "O que cada um tem a fazer, com prazo e responsável.",
      secoes: [
        { id: "visao", titulo: "Ver e organizar as tarefas",
          quando: "Todo dia, ao começar, e sempre que receber tarefa nova.",
          passos: [
            "Abra **Minhas Tarefas**. A tela abre enxuta: em cima, [[Kanban]] / [[Lista]], [[Mostrar resumo]] e [[Nova Tarefa]]. O número vermelho ao lado de Mostrar resumo é quantas tarefas estão **atrasadas**.",
            "[[Mostrar resumo]] abre os números (total, novas, em andamento, atrasadas e concluídas hoje; clique para filtrar), os gráficos e o calendário dos prazos. [[Esconder resumo]] recolhe. O SAGA lembra a sua escolha neste computador.",
            "Logo abaixo fica a **barra de filtros**: busca, [[Etiqueta]], responsável e prazo. Os outros (tipo, situação, prioridade, tribunal e fase) ficam em [[Mais filtros]]; o número no botão mostra quantos estão ligados lá dentro. Cada filtro ligado aparece como uma etiqueta clicável embaixo (o × tira) e [[Limpar filtros]] tira todos.",            "Sem nenhuma tarefa na tela (lista vazia ou filtros que não acham nada), o quadro diz o motivo e traz [[+ Nova tarefa]] ali mesmo.",

            "**O cartão** (desde 01/01/2027): no alto, numa linha, a **etiqueta**, o pedido do Saga IA, a **prioridade** (só alta ou urgente) e o **prazo** à direita (Vence hoje, Atrasada...). Depois o **título**, o **cliente** e o **número do processo** (sempre à vista, com pontos e traço, o botão de copiar e um selo só do tribunal, ex.: **TRF-5 · AL**, que copia o número e abre a consulta). No rodapé: o quadradinho de **concluir**, a **situação** (clique nela para trocar), a **lista** (ex.: lista 1/3), se é **compartilhada**, a **data** e os **responsáveis**. Tipo, quem passou a tarefa e os atalhos Ficha e Intimações ficam na janela da tarefa.",
            "**Colunas com muitas tarefas**: cada coluna mostra **30 cartões** e traz os próximos 30 sozinha quando você rola perto do fim (ou clique em [[Mostrar mais]]). As concluídas da coluna também aparecem de 30 em 30. A busca filtra um instante depois da última letra digitada; [[Enter]] filtra na hora.",

            "As tarefas de **dar impulso processual** (que o SAGA cria nos processos parados) têm a **etiqueta** \"Dar impulso processual\": escolha no menu [[Etiqueta]] como qualquer outra. Os **Pedidos do Saga IA** ficam como atalho no alto do mesmo menu. No filtro **Tipo** (em Mais filtros) há também **Sem as de impulso**.",
            "**Manutenção: completar dados (N)**: tarefa que a manutenção do SAGA cria todo dia às 6h40 para cada responsável, com a lista do que falta completar nos processos dele (cliente sem CPF, processo protocolado sem número, número com dígito errado). Completou tudo? Ela se conclui sozinha no dia seguinte.",
            "**No celular**, os filtros ficam guardados no botão [[Filtros]] ao lado da busca (assim os cartões aparecem logo). Um ponto no botão avisa que há filtro ligado.",
            "No Kanban, cada tarefa de processo fica na **coluna do tribunal** daquele processo (veja a parte seguinte)."
          ],
          img: "tarefas",
          marcas: ["Nova tarefa.", "Mostrar resumo (números, gráficos e calendário); o número vermelho são as atrasadas.", "Etiqueta: o menu de etiquetas.", "Mais filtros: tipo, situação, prioridade, tribunal e fase.", "Número do processo com copiar e o selo do tribunal (TRF-5 · AL), que abre a consulta.", "Rodapé do cartão: concluir, situação, lista, data e responsáveis."]
        },
        { id: "celular", titulo: "Minhas Tarefas no celular",
          quando: "Quando você abre as tarefas pelo celular.",
          passos: [
            "No celular, a busca fica à vista e os outros filtros (etiqueta, responsável, prazo e Mais filtros) ficam guardados no botão [[Filtros]], ao lado da busca. Assim os cartões aparecem logo.",
            "Toque em [[Filtros]] para abrir ou fechar. Um ponto no botão avisa que há algum filtro ligado.",
            "Arraste o quadro para o lado para ver as outras colunas (tribunais)."
          ],
          img: "tarefas_celular",
          marcas: ["Filtros: abre e fecha os filtros (o ponto aparece quando há filtro ligado)."]
        },
        { id: "etiquetas", titulo: "Filtrar e criar etiquetas",
          quando: "Para ver só as tarefas de um assunto (ex.: cumprimento, aguardando documento) ou criar uma etiqueta nova.",
          passos: [
            "Clique em [[Etiqueta]] na barra de filtros. O menu mostra cada etiqueta com a quantidade de **tarefas abertas** dela.",
            "Marque uma ou várias: a lista filtra na hora (aparecem as tarefas com qualquer uma das marcadas). Clique de novo para desmarcar, ou em [[Limpar etiquetas]].",
            "No alto do menu fica o **atalho** [[Pedidos do Saga IA]]: mostra só essas tarefas e pode ser combinado com as etiquetas (a setinha ↗ abre a tela própria deles). **Dar impulso processual** é uma etiqueta da lista, como as outras.",
            "Para criar (só o administrador): [[+ Nova etiqueta]], escreva o nome (até 40 letras), escolha a cor e [[Salvar etiqueta]]. Ela já aparece no menu e na janela da tarefa.",
            "Para renomear ou mudar a cor: o lápis ✎ ao lado da etiqueta. Para tirar da lista, desmarque **Mostrar na lista**: as tarefas que já têm a etiqueta continuam com ela (o histórico fica). As tiradas aparecem em [[Ver as tiradas da lista]], e o lápis volta qualquer uma para a lista.",
            "Para mudar a ordem (só o administrador): as setinhas ▲ ▼ ao lado de cada etiqueta sobem ou descem uma posição; a nova ordem vale no menu e na janela da tarefa.",
            "Para pôr a etiqueta numa tarefa: abra a tarefa e escolha em **Etiqueta**, na parte da direita."
          ],
          img: "tarefas_etiquetas",
          marcas: ["Dar impulso processual: uma etiqueta como as outras (o atalho Pedidos do Saga IA aparece no alto do menu quando há pedidos).", "Quantas tarefas abertas têm a etiqueta.", "Setas ▲▼ (ordem) e lápis (renomear, cor ou tirar da lista): só o administrador.", "+ Nova etiqueta (só o administrador)."],
          dicas: ["Se aparecer \"Já existe uma etiqueta com esse nome\", use a que já existe (ou veja em Ver as tiradas da lista: pode estar só fora da lista)."]
        },
        { id: "colunas", titulo: "Colunas por tribunal e colunas ocultas",
          quando: "Para entender onde cada tarefa aparece no Kanban.",
          passos: [
            "A coluna de toda tarefa de processo é a do **tribunal**, tirado do número do processo. A Justiça Federal fica na coluna do **TRF** da região, nunca numa coluna da seção ou da vara (ex.: Justiça Federal do RJ ou do ES vai para o **TRF-2**).",
            "No cartão, a **etiqueta do estado** (RJ, ES, AL...) mostra de qual Justiça Federal o processo é. O botão ao lado do número **copia o número e abre o processo no tribunal**, para consultar ou peticionar (no e-Proc, primeiro o link da seção do estado). O mesmo atalho fica na **Lista**, ao lado do número, e na janela da tarefa, em **Site do tribunal** ([[Ver no TRF-5]] ou o tribunal do processo). Clicar nele não abre a tarefa.",
            "Tarefa criada pelo sistema (robô das intimações, processos parados, ficha) já nasce na coluna do tribunal. Tribunal novo ganha a coluna sozinho.",
            "Processo **sem número** fica na coluna **Sem número do processo**; quando alguém cadastra o número, a tarefa passa sozinha para o tribunal.",
            "Coluna sem tarefa aberta fica **oculta** e volta sozinha quando chega tarefa nova. A linha em cima do quadro mostra as ocultas: clique no nome para mostrar ou em [[Mostrar todas]]. Coluna que você mostrou volta a se ocultar pelo menu dela (**Ocultar quando estiver vazia**).",
            "Arraste o cartão para outra coluna quando precisar. O administrador cria, renomeia e muda a ordem das colunas."
          ],
          img: "tarefas_colunas",
          marcas: ["Colunas sem tarefa aberta (ocultas): clique no nome para mostrar.", "Mostrar todas.", "Etiqueta do estado e botão do tribunal.", "Coluna do tribunal (TRF-2)."],
          dicas: ["Tarefa sem coluna aparece numa coluna \"Sem coluna\": arraste cada uma para a coluna certa."]
        },
        { id: "nova", titulo: "Criar uma tarefa",
          quando: "Quando surge algo a fazer: para você ou para um colega.",
          passos: [
            "Clique em [[Nova Tarefa]] (ou crie pela intimação, pela ficha ou pelo cartão).",
            "Escreva o **título** do que precisa ser feito (ex.: Protocolar petição de cumprimento de sentença).",
            "**Pessoal** ou **Vinculada a processo** (escolha o processo). Descrição, se precisar.",
            "A janela tem duas partes: à esquerda, **o que fazer** (o processo, a descrição, a **lista de verificação**, os anexos e os comentários); à direita, **os detalhes** em linhas curtas (responsável, prazo, hora e etiqueta; em [[Mais opções]] ficam coluna, situação, prioridade, outros responsáveis e compartilhar). Com o processo escolhido, ele aparece **numa linha só** (número com copiar, cliente, tribunal e os atalhos); [[Trocar processo]] traz a busca de volta. A barra de formatação (negrito, lista...) aparece embaixo da descrição só enquanto você escreve nela. No celular, os detalhes vêm logo depois do título.",

            "**Coluna**: deixe **Automática (tribunal do processo)** ou escolha uma (as colunas ocultas também aparecem na lista). Tarefa pessoal precisa de uma coluna escolhida.",
            "**Responsável**, outros responsáveis e com quem compartilhar.",
            "**Prazo**: digite a data ou use o calendário; [[Atalhos de prazo]] abre Hoje, Amanhã, Esta semana, Sem data e o prazo em dias úteis (5, 10, 15, 30).",
            "Clique em [[Salvar Tarefa]]. O responsável recebe o aviso no sino."
          ],
          img: "nova_tarefa",
          marcas: ["Título da tarefa.", "O processo numa linha (Trocar processo traz a busca).", "Mais opções: coluna (Automática = tribunal do processo), situação, prioridade, outros responsáveis e compartilhar.", "Prazo e Atalhos de prazo.", "Salvar tarefa."],
          dicas: ["Tarefa ligada a processo, quando concluída, atualiza a providência do processo."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "agenda", titulo: "Agenda e atendimentos", quem: "Todos",
      resumo: "Compromissos pessoais e do escritório, e os atendimentos com clientes.",
      secoes: [
        { id: "visao", titulo: "Minha agenda e Agenda do escritório",
          quando: "Para ver compromissos, audiências, prazos e retornos.",
          passos: [
            "Abra **Agenda**. Escolha **Minha agenda** ou **Agenda do escritório** e o jeito de ver: Mês, Semana, Dia ou Lista.",
            "Na Agenda do escritório, filtre por **perfil** (Jurídico, Captação...) e por **pessoa**.",
            "As cores mostram o tipo (audiência, reunião, prazo, perícia, atendimento, retorno...).",
            "No alto, o quadro **Agora** mostra quantos compromissos de hoje já passaram, o **próximo** (clique para abrir) e **+ Novo compromisso**. À esquerda ficam os de hoje (os que já passaram aparecem riscados) e à direita os **próximos dias**.",
            "As barras de **Compromissos dos próximos 7 dias** mostram quantos há em cada dia; clique num dia para vê-lo no calendário.",
            "Clique num **dia** para abrir o painel ao lado com a **linha do tempo**: os prazos em cima, os compromissos pela hora, a linha vermelha do **agora** (no dia de hoje) e as horas livres entre um e outro.",
            "Clique num **compromisso** (no painel, no calendário ou no quadro Agora) para ver os detalhes **no mesmo painel**: tipo, dia e hora, de quem é a agenda, quem vê, processo, local ou link e observação. Dali: **Concluir** (ou Confirmar/Recusar um pedido de atendimento), **Editar** e a seta **Voltar para o dia**."
          ],
          dicas: ["O quadro Agora segue a agenda escolhida (Minha agenda ou Agenda do escritório) e o perfil e a pessoa da barra.", "A janela de sempre abre só em **Editar** (mudar, excluir) e em **Abrir o atendimento** (a conversa do atendimento).", "Enquanto a Agenda nova não for liberada para a equipe, só o administrador vê o quadro Agora e o calendário em relevo; ele libera em **Liberar para a equipe**, no alto da tela."],
          img: "agenda",
          marcas: ["Novo compromisso.", "Marcar atendimento.", "Meus horários.", "Agenda do escritório."]
        },
        { id: "filtros", titulo: "Filtrar os eventos da Agenda",
          quando: "Para ver só um tipo de evento (ex.: só os retornos abertos), achar um compromisso pelo cliente ou pelo número do processo, ou separar o particular do escritório.",
          passos: [
            "Na barra da Agenda, clique em [[Filtros]]. O número no botão mostra quantos filtros estão em uso.",
            "**Busca**: título, observação, local, nome do cliente, **código VMM**, número do processo (com ou sem pontos) ou pessoa. Não precisa de acento.",
            "**Tipo**: as categorias que existem no mês (Audiência, Reunião, Perícia, Atendimento, Retorno, Minhas tarefas; na Agenda do escritório também **Prazos de intimação**). Dá para marcar vários; o número ao lado é a quantidade no período.",
            "**Situação**: Todos, Abertos ou Concluídos. **Quem vê** (só na Minha agenda): Particulares ou Do escritório.",
            "A linha **Mostrando N de M eventos** diz quanto ficou. O filtro vale no Mês, na Semana, no Dia, na Lista e nos gráficos.",
            "Com o painel fechado, fica uma linha com os filtros em uso (o **×** tira um). [[Limpar filtros]] tira todos.",
            "Ao voltar para a Agenda (pelo menu, pela seta ou F5) os filtros voltam como estavam."
          ],
          img: "agenda_filtros",
          marcas: ["Filtros (com o número em uso).", "Busca: título, cliente, código VMM, nº do processo, local ou pessoa.", "Tipo: vários de uma vez, com a quantidade.", "Situação: abertos ou concluídos.", "Quem vê: particulares ou do escritório.", "Limpar filtros."],
          dicas: ["Na Agenda do escritório, **Perfil** e **pessoa** continuam nos menus da barra."]
        },
        { id: "compromisso", titulo: "Marcar um compromisso",
          quando: "Audiência, reunião, perícia, prazo ou qualquer compromisso.",
          passos: [
            "Clique em [[Novo compromisso]] (ou clique no dia).",
            "Preencha título, tipo, data e hora. No campo **Na agenda de quem?**, escolha a pessoa.",
            "**Só eu (particular)** (só você e a pessoa da agenda veem) ou **Agenda do escritório** (todos veem). Compromisso ligado a processo vai sempre para o escritório.",
            "**Repetir**: todo dia, semana, mês ou ano, até uma data.",
            "Se o horário já estiver ocupado, o SAGA avisa antes de salvar."
          ]
        },
        { id: "atendimento", titulo: "Marcar atendimento com cliente",
          quando: "Quando o cliente quer conversar com o advogado (no escritório, por vídeo ou WhatsApp).",
          passos: [
            "Quem atende define antes os **Meus horários** (dias, faixas de horário, duração, local e link do Meet).",
            "Clique em [[Marcar atendimento]] (na Agenda ou na ficha do cliente).",
            "Escolha o **cliente** (precisa estar cadastrado; se não estiver, cadastre na Captação), **quem vai atender** e um **horário livre**.",
            "Escolha **Presencial** ou **Telepresencial**: WhatsApp precisa do telefone do cliente; Google Meet precisa do e-mail.",
            "Clique em [[Marcar atendimento]]. Quem atende recebe o aviso no sino.",
            "No dia, abra o evento: [[Abrir no WhatsApp]] ou [[Entrar no Meet]]. Depois, escolha a **resposta pronta** (ex.: Cliente atendido, Remarcar) e o atendimento é concluído. A conversa aparece também na ficha do cliente."
          ],
          img: "marcar_atendimento",
          marcas: ["Cliente (cadastrado).", "Quem vai atender.", "Horário livre.", "Presencial ou telepresencial.", "Marcar atendimento."]
        },
        { id: "celular", titulo: "Ver a agenda no celular (Google Agenda ou iPhone)",
          quando: "Para ter os seus compromissos do SAGA no calendário do celular, com lembrete.",
          passos: [
            "Na **Agenda**, clique em [[Ver no celular]].",
            "Escolha **Só a minha agenda** ou **A minha + a do escritório** e clique em [[Gerar meu link]].",
            "**Google Agenda**: no computador, abra calendar.google.com > **Outras agendas** > **+** > **Do URL**, cole o link e clique em **Adicionar agenda**. Em alguns minutos ela aparece também no app do celular. Para o lembrete, nos três pontinhos da agenda \"SAGA\" > Configurações > **Notificações de eventos** > 30 minutos.",
            "**iPhone**: toque em [[Abrir no iPhone]] e confirme **Assinar** (o lembrete de 30 minutos já vem junto).",
            "É **só leitura**: para marcar ou mudar, use o SAGA. O Google relê a agenda algumas vezes por dia; no SAGA tudo aparece na hora.",
            "O link é **pessoal**: não mande para ninguém. Perdeu o celular? [[Gerar link novo]] (desliga o antigo na hora) ou [[Desligar o link]].",
            "Para os colaboradores, o celular mostra só o **tipo e o código VMM** do compromisso (sem o nome do cliente).",
            "Além disso, o SAGA avisa no **sino** 30 minutos antes de cada compromisso seu (também em cada data de um compromisso que se repete, menos as já concluídas)."
          ],
          img: "agenda_celular",
          marcas: ["Ver no celular (na barra da Agenda).", "O seu link pessoal, com Copiar.", "Passo a passo do Google Agenda.", "Abrir no iPhone (assinar direto).", "O que entra: só a sua agenda ou a sua + a do escritório.", "Gerar link novo (desliga o antigo) ou Desligar o link."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "comunicacao", titulo: "Chat, Notas, Sugestões e Atualizações", quem: "Todos",
      resumo: "Conversar com a equipe, guardar anotações e sugerir melhorias para o sistema.",
      secoes: [
        { id: "chat", titulo: "Chat Interno",
          quando: "Para falar com um colega ou com um grupo sem sair do SAGA.",
          passos: [
            "Abra **Chat Interno**. Escolha a conversa na lista (as abas **Todas**, **Individuais**, **Grupos**, **Não lidas** e **Marcações** ficam em pílulas numa faixa só) ou clique em [[+ Nova conversa ou grupo]].",
            "**No celular**, a lista de conversas ocupa a tela inteira; a conversa abre por cima e a seta volta para a lista.",
            "Na conversa nova, a **lista dos colegas** já aparece aberta: em **Conversa Direta**, clique em uma pessoa; em **Grupo**, dê o nome e marque duas ou mais pessoas. Digite no campo para filtrar pelo nome. Num grupo que já existe, o administrador do grupo adiciona pessoas pela mesma lista.",
            "**Lista de conversas menor ou maior** (no computador): a setinha dupla ao lado de **Chat interno** recolhe a lista numa faixa fina, só com as fotos e o número de não lidas (pare o mouse numa foto para ver o nome), e a conversa ocupa a largura; clique de novo para abrir. Para mudar a largura, arraste a divisória entre a lista e a conversa (dois cliques voltam ao normal). O SAGA lembra a escolha.",
            "Escreva e envie. Use **@nome** para chamar alguém e anexe arquivos quando precisar.",
            "Cada conversa mostra quantas mensagens você ainda não leu e um **@** vermelho quando alguém marcou você. As abas **Não lidas** e **Marcações** (com o número) separam essas conversas. Ao abrir a conversa com marcação, a tela vai até a mensagem que marcou você e ela acende de leve; o aviso do sino sai sozinho.",
            "Assunto de cliente ou processo: registre também na ficha (comentário), para ficar no histórico do processo.",
            "Grupo de documentos **Envio de Documentos**: os arquivos que chegam aparecem com o selo **Documento** e o botão [[Salvar na ficha]]: escolha o cliente, o processo (cartão) e a pasta, e o arquivo é copiado para a ficha. Não é documento de cliente? Marque e ele sai da fila. Guardar o 1º documento num cartão da Captação passa o cartão para o Jurídico (veja o capítulo Captação).",
            "**Responder, reagir e mais, como no WhatsApp**: passe o mouse na mensagem e clique na setinha ▾ do canto (no celular ela fica sempre à vista; também vale o clique direito ou tocar e segurar). O menu traz as reações rápidas (👍 😀 ❤️ 😂 🙏 e o + com mais), **Responder** (a mensagem original aparece citada em cima; clicar na citação leva até ela), **Copiar texto**, **Favoritar** (a estrela; o botão **Favoritas** no alto mostra só as marcadas), **Encaminhar** para outra conversa (os arquivos vão como cópia), **Editar** (só a sua) e **Excluir** (só o administrador). Quem escreveu recebe um aviso discreto no sino quando alguém reage.",
            "**Áudio**: com o campo vazio, o botão de enviar vira o **microfone**. Grave (até 5 minutos), ouça antes de mandar e envie, ou descarte."
          ],
          img: "chat",
          marcas: ["Buscar conversa.", "Nova conversa ou grupo."]
        },
        { id: "chat_celular", titulo: "Chat no celular",
          quando: "Quando você abre o Chat pelo celular.",
          passos: [
            "A lista de conversas ocupa a tela inteira. Toque numa conversa: ela abre por cima da lista.",
            "A **seta** no alto da conversa volta para a lista."
          ],
          img: "chat_celular",
          marcas: ["Buscar conversa.", "Nova conversa ou grupo."]
        },
        { id: "chat_pastas", titulo: "Encaminhar documentos de um cliente",
          quando: "Quando o cliente mandou vários documentos (pelo WhatsApp, e-mail ou em mãos) e você quer que eles vão juntos, já dizendo de quem é cada um, para a Renata organizar na ficha.",
          passos: [
            "No grupo **Envio de Documentos**, clique em [[Encaminhar documentos de um cliente]] (ao lado do clipe).",
            "**1. Cliente**: busque pelo nome, código VMM ou CPF. Só aparece quem já tem ficha (cliente novo: cadastre antes).",
            "**2. Processo**: escolha o processo (a tese) a que os documentos servem, ou **Documentos pessoais (vale para todos)**.",
            "**3. Pessoas**: o titular já vem marcado; marque os herdeiros ou partes já cadastrados. Se a pessoa ainda não está no processo, escreva em **Outra pessoa** (nome completo e parentesco): é só uma anotação, ninguém é cadastrado sozinho.",
            "**4. Arquivos**: clique, solte os arquivos ou cole com Ctrl+V (no celular, tire a foto). Em cada arquivo escolha **de quem é** e, se souber, **o tipo** (RG, comprovante, procuração, contracheque...).",
            "**5. Observação** (opcional): ex.: \"a cliente manda a procuração assinada amanhã\".",
            "Pode fechar e voltar depois: fica **rascunho**. Clique em [[Enviar ao grupo]]: entra uma pasta só no grupo, com o selo **Aguardando a Renata**.",
            "No fim do dia útil a Renata guarda cada arquivo na pasta certa da ficha, responde à pasta dizendo o que falta de cada pessoa (você recebe o aviso no sino) e o selo vira **Organizado**."
          ],
          atencao: [
            "O botão **Enviar** só libera quando todo arquivo tem o dono escolhido.",
            "\"Outra pessoa\" não é cadastrada: a Renata guarda o documento em **Documentos processuais › tese** com o nome dela e avisa para cadastrá-la como parte do processo.",
            "Nada é apagado: \"✕\" só tira o arquivo da pasta antes de enviar."
          ]
        },
        { id: "chat_renata", titulo: "A Renata organiza o grupo de documentos",
          quando: "Todo dia útil, no fim do expediente (18h35), a agente Renata organiza o que a equipe soltou no grupo **Envio de Documentos** durante o dia.",
          passos: [
            "Solte no grupo o que o cliente mandou (foto, PDF, Word) e **diga de quem é** na mesma mensagem: o **nome completo** do cliente, o **código VMM** (ex.: VMM-01234) ou o **CPF**. Se for de um herdeiro ou outra parte do processo, diga o nome dele também.",
            "Se puder, diga **o que é** cada arquivo (RG, comprovante de residência, contrato, procuração, contracheque, requisitório...). Assim a Renata acerta a pasta: documento pessoal vai para **Documentos pessoais › pessoa**, contrato e procuração para **Documentos processuais › tese**, contracheque, requisitório e espelho para **Documentos probatórios › tese**.",
            "Vários clientes no mesmo dia: mande uma mensagem por cliente, com os arquivos dele. Arquivos de duas pessoas na mesma mensagem: diga de quem é cada um.",
            "No fim do dia, a Renata guarda cada arquivo com dono claro na pasta certa da ficha (com um nome claro, ex.: \"RG - Maria Exemplo\") e responde no grupo, citando a sua mensagem: **Organizei os documentos de ...**, o que guardou e onde, e **Falta: ...** (pela lista do que a tese exige) ou **Documentação completa**.",
            "Quando o dono não está claro, ela **não guarda**: responde à sua mensagem perguntando **De quem é este arquivo?**. Responda à pergunta dela (clique direito > Responder) com o nome completo, o código VMM ou o CPF; na próxima rodada ela guarda.",
            "O arquivo continua no Chat: nada é apagado. Se precisar dele na ficha antes do fim do dia, use [[Salvar na ficha]] você mesmo."
          ],
          atencao: [
            "A Renata só organiza: não manda nada para o cliente, não apaga, não muda a fase do cartão. Se o cartão estiver na Captação, ela avisa \"confirme se vai para o Jurídico\": quem decide é a equipe.",
            "Não escreva pedidos para a Renata nesse grupo (ex.: \"apague\", \"mude a fase\"): ela só faz a organização dos documentos.",
            "Não repita CPF à toa no grupo: basta uma vez para ela achar o cliente; o código VMM é ainda melhor."
          ]
        },
        { id: "whatsapp", titulo: "WhatsApp da equipe (só leitura)",
          quando: "Para acompanhar as conversas dos números de trabalho do escritório: quem está esperando resposta, há quanto tempo, e em que etapa está cada cliente.",
          passos: [
            "Abra **Comunicação > WhatsApp da equipe** (quem tem a permissão; cada pessoa vê os números liberados para ela).",
            "No alto: **clientes esperando resposta**, **esperando há mais tempo**, **tempo médio de resposta hoje**, conversas de hoje e **números conectados**. Número desconectado aparece num aviso com o motivo.",
            "Escolha como ver: **Por colaboradora** (uma coluna por número), **Funil** (as etapas, como na Captação; arrastar o cartão muda a etapa) ou **Lista** (com páginas). As pílulas ao lado filtram um número só.",
            "Filtros: busca (cliente, código VMM ou telefone), **Todas as conversas / Esperando resposta**, etapa, etiqueta, **Com e sem ficha** e o período. O \"esperando há\" fica verde até 30 minutos, amarelo até 2 horas e vermelho acima.",
            "Clique no cartão: a **conversa** abre ao lado, só leitura (fotos, áudios e documentos; mídia que não baixou aparece com o motivo). Ali: [[Abrir a ficha ↗]], [[Trocar a ficha]] (ou [[Ligar a uma ficha]] / [[Cadastrar cliente]] quando o telefone não acha ninguém), a **etapa** e as **etiquetas** da conversa.",
            "[[Responder]] copia o telefone e abre o **WhatsApp Web**: **Pelo número de** (a colaboradora, no perfil do Chrome dela) ou **Pelo meu WhatsApp** (o cliente vê o SEU número). Nada é enviado pelo SAGA.",
            "Quem gerencia (botão [[Números e chaves]]): **Números**, **Computador do escritório**, **Quem vê** (liberar o número de uma colaboradora para outra pessoa, com prazo), **Etapas do funil**, **Etiquetas**, **Chaves da Meta** e **Situação** (erros e o último recebimento)."
          ],
          img: "whatsapp_equipe",
          marcas: ["Por colaboradora, Funil ou Lista.", "Esperando resposta, há quanto tempo e tempo médio.", "Uma coluna por número, com os cartões das conversas.", "Busca e filtros."],
          atencao: ["As conversas são dado sensível dos clientes: ficam só no SAGA. Grupos, chamadas e o que é mandado pelo aplicativo do WhatsApp para Windows não chegam (use o WhatsApp Web no navegador).",
                    "Por enquanto é só leitura: as respostas continuam pelo celular ou pelo WhatsApp Web."]
        },
        { id: "whatsapp_conversa", titulo: "WhatsApp da equipe: a conversa aberta",
          quando: "Para ler a conversa de um cliente, mudar a etapa, pôr etiquetas e responder pelo WhatsApp Web.",
          passos: [
            "A conversa mostra as mensagens do cliente e da equipe, a mensagem respondida (citada) e as reações.",
            "Toque numa **etiqueta** para ligar ou desligar (dá para várias). A **etapa** muda pelo menu.",
            "O rodapé lembra que é só leitura e mostra a última mudança de etapa (quem e quando).",
            "**Esc** fecha a conversa."
          ],
          img: "whatsapp_conversa",
          marcas: ["As mensagens (foto, áudio, documento).", "Etiquetas da conversa.", "Responder pelo WhatsApp Web.", "Só leitura e a última mudança de etapa."]
        },
        { id: "notas", titulo: "Notas, listas de verificação e senhas",
          quando: "Para guardar uma anotação, uma lista de verificação ou um login/senha de sistema.",
          passos: [
            "Abra **Notas** e clique em [[+ Nova nota]]: escolha **Nota**, **Lista de verificação** ou **Senha / link**.",
            "Ligue a nota a um cliente ou processo quando for sobre ele (aparece na ficha).",
            "O cartão fechado é só para ver: clicar nele (inclusive nas caixinhas da lista) só abre a nota. Marcar itens, mudar o texto, Fixar no topo, Compartilhar, Arquivar, Apagar, copiar e WhatsApp ficam dentro da nota aberta.",
            "**Lista de verificação**: com a nota aberta, marque a caixinha do item. O texto é riscado, o item some da lista e vai para **Concluídos (N)**, embaixo do campo Novo item. Clique em **Concluídos (N)** para ver ou esconder os itens feitos; desmarcar um deles devolve o item para os que faltam, no lugar onde estava. Clique em [[Salvar]] para gravar as marcas (Cancelar desfaz).",
            "No cartão fechado aparecem só os itens que faltam e, embaixo, a linha **Concluídos (N)**.",
            "**Etiquetas** (na nota aberta): as escolhidas aparecem como selos; o **×** tira. Clique no campo para abrir o menu com as etiquetas que você já usa (marque várias) ou digite um nome: se ainda não existir, escolha **+ Criar etiqueta**. As etiquetas são gravadas ao clicar em [[Salvar]].",
            "Ao lado da busca ficam [[Cartões]] / [[Lista]] e três menus: **Mostrar** (Todas, Minhas, Compartilhadas comigo ou Arquivadas), **Etiqueta** (uma etiqueta, com quantas notas tem cada uma) e **Ordem** (Minha ordem, Recentes ou A–Z). O menu com um filtro escolhido fica destacado e [[Limpar filtros]] volta tudo ao começo."
          ],
          img: "notas",
          marcas: ["Nova nota (nota, lista de verificação, senha / link, e-mails funcionais ou telefones).", "Cartões ou lista.", "Notas compartilhadas com você."],
          atencao: ["Senha de sistema do escritório só em nota do tipo **Senha / link** (fica protegida). Nunca em comentário ou chat."]
        },
        { id: "sugestoes", titulo: "Sugerir uma melhoria ou uma aba nova",
          quando: "Quando o colaborador vê algo que pode ficar melhor, um erro, ou sente falta de uma aba.",
          passos: [
            "Abra **Sugestões de melhoria** no menu da esquerda (em Comunicação).",
            "Clique em [[+ Nova sugestão]], escolha a aba do sistema, escreva e cole até 6 prints (Ctrl+V).",
            "Veja as sugestões em **Cartões**, **Por situação** (uma coluna por situação, como um Kanban) ou **Lista**. Todos comentam e apoiam (**Também quero**).",
            "Filtre pelos atalhos do alto (**Pendentes** = ainda não feitas, Aprovada, **Concluída** = ajuste feito, **Não aprovada** = recusada...), pela aba, por **quem sugeriu** ou pela busca.",
            "O Dr. Victor muda a situação, responde e arquiva. Quem sugeriu e quem apoiou recebem o aviso no sino."
          ],
          img: "sugestoes",
          marcas: ["Nova sugestão.", "Ver em Cartões, Por situação ou Lista.", "Atalhos por situação (Pendentes = ainda não feitas).", "Quem sugeriu (cada colaborador ou só as minhas)."]
        },
        { id: "atualizacoes", titulo: "Atualizações do SAGA: o que mudou no sistema",
          quando: "Para saber o que mudou no SAGA, dia a dia, em linguagem simples.",
          passos: [
            "Abra **Comunicação > Atualizações do SAGA** no menu da esquerda (também há um atalho na Saúde do sistema).",
            "No alto, **No ar agora**: a versão que está no ar e quando foi publicada.",
            "Cada dia com novidade vira uma **atualização com número** (nº 32, nº 31...) e um **código** (ano.mês.dia · versão), com a lista do que mudou.",
            "Use a **busca** (ex.: Agenda, Ponto, Ficha) ou escolha o **mês** para achar uma mudança."
          ],
          img: "atualizacoes",
          marcas: ["A versão no ar agora.", "Buscar no que mudou ou escolher o mês.", "Uma atualização: número, data, código e o que mudou."],
          dicas: ["Viu algo diferente e não sabe se é de propósito? Procure aqui antes de abrir uma sugestão.", "Se a tela não mostrar a novidade, use o botão Atualizar da barra de cima (ou \"Atualizar agora\" quando aparecer o aviso de versão nova)."]
        },
        { id: "saga-ia", titulo: "Saga IA: conversar com a inteligência artificial dentro do SAGA",
          quando: "Para perguntar sobre clientes, processos, intimações, tarefas e agenda em português normal, sem sair do SAGA. Na fase de teste, só quem tem a permissão **Usar o Saga IA** (o Dr. Victor e a Hevelyn).",
          passos: [
            "No menu, abra **Meu dia > Saga IA**.",
            "Escreva a pergunta embaixo e aperte **Enter** (Shift+Enter pula linha) ou [[Enviar]]. A resposta aparece aos poucos; enquanto ela consulta o sistema, aparece \"Consultando no SAGA: ...\".",
            "Embaixo de cada resposta, a linha **Consultei** diz o que ela olhou no SAGA (intimações, ficha, agenda...).",
            "Ela consulta **com o seu login**: só vê o que você já vê.",
            "**Mudanças:** peça em português normal (ex.: \"crie uma tarefa para a Dra. Hevelyn ligar para a cliente VMM-01234 até segunda\"). Antes de mudar qualquer coisa aparece o cartão **Pedido de mudança**, com a frase do que vai mudar e os detalhes. Só muda se você clicar em [[Confirmar]]; em [[Cancelar]] nada muda. Escreveu outra coisa sem decidir? O cartão vence e nada muda. Depois de confirmar, ela faz a mudança com o seu login (as mesmas permissões e travas da tela) e diz o que fez; se o SAGA recusar, aparece o motivo.",
            "O que ela muda: tarefas, intimações, agenda e retorno, anotação no processo, situação, campos e etiquetas do processo, listas, dados do cliente, notas e aviso aos colegas. Ela **nunca exclui** nada, não mexe em dinheiro, não manda nada para fora do SAGA e não mexe em permissões. Cada mudança fica no Registro de atividades com a marca **Saga IA**.",
            "**Anexar arquivo:** clique no clipe ao lado da caixa de escrever, solte o arquivo na conversa ou cole um print com Ctrl+V (até 5 por pergunta; PDF até 60 páginas). O arquivo é lido **neste computador** e não sobe para lugar nenhum: só o texto lido vai junto com a pergunta. Enquanto lê, o anexo mostra \"lendo…\"; arquivo que não deu para ler aparece em vermelho com o motivo (× tira).",
            "**Saga IA ao lado:** em qualquer tela, o botão com a estrelinha na barra de cima (ou **Alt+I**) abre o Saga IA num painel à direita, sem sair do que você está fazendo; [[Conversas]] mostra as conversas, [[Tela cheia]] abre a tela inteira e × (ou Esc) fecha. Trocando de tela, o painel continua aberto na mesma conversa. No celular, use o item do menu.",
            "As conversas ficam na coluna da esquerda: [[+ Nova conversa]], busca, [[Renomear]], [[Arquivar]] e **Ver arquivadas**. Ninguém vê as suas conversas.",
            "Embaixo da caixa de escrever: o **gasto de hoje** (cada colaborador tem limite por dia; o administrador não) e o modelo em uso.",
            "Administrador: [[Configurar]] (guardar a chave da API, modelo, limite por dia, teto do mês, cotação do dólar, ligar e desligar) e [[Uso e gastos]] (perguntas, custo em dólar e em reais, por pessoa, por dia, por modelo e os erros)."
          ],
          dicas: ["A IA pode errar: confira na ficha o que for importante antes de agir.", "Não deu certo? O motivo aparece na própria conversa, com o código (ex.: erro 529 = serviço sobrecarregado, tente de novo).", "Quando o escritório chega a 70% do teto do mês, o administrador recebe o aviso no sino; no teto, o Saga IA para para todos até o mês virar ou o teto subir."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "operacao", titulo: "Cartas, buscas, teses, perfis e PDF", quem: "Conforme a permissão",
      resumo: "Telas de apoio da Operação.",
      secoes: [
        { id: "cartas", titulo: "Cartas: mandar o endereço pela ficha",
          quando: "Quando o cliente não foi localizado por ligação, WhatsApp nem e-mail.",
          passos: [
            "Na ficha > **Localização**, clique em [[Enviar carta]] no endereço. Comece pelo **mais recente**: na Lemit e na Data Solution é o primeiro da lista, e o SAGA marca \"Próximo endereço a tentar por carta\" quando sabe a ordem.",
            "Escolha a **tese** e em nome de quem a carta sai (**ANCREF** já vem escolhida; há também Sarmento e Victor Morais) e clique em [[Pôr na fila]].",
            "É **um endereço por vez**, por cliente e por tese. Enquanto a carta estiver em andamento, o SAGA não aceita outra.",
            "Depois do envio, o endereço mostra **\"Carta enviada em dd/mm\"**. Quando houver retorno, clique em [[Respondeu]] ou [[Voltou dos Correios]].",
            "Se a carta voltou, ou passaram 30 dias sem resposta, o próximo endereço fica liberado."
          ],
          atencao: ["Endereço sem rua, cidade ou CEP abre a janela para completar antes de ir para a fila."]
        },
        { id: "cartas_lotes", titulo: "Cartas: imprimir, etiquetar e levar aos Correios",
          quando: "Todo dia, para quem imprime e fecha as cartas.",
          passos: [
            "Em **Cartas > Fila e lotes**, cada tese mostra quantas estão prontas e quantas esperam (por exemplo, falta o espelho do tribunal). Clique no motivo para ver a lista.",
            "Clique em [[Imprimir 50]]: escolha a quantidade, em nome de quem e o número de atendimento. Sai **um PDF só** com a carta e o espelho de cada cliente (e o informativo, se a caixinha estiver marcada).",
            "O que saiu passa sozinho para **Em produção**. O que falhou volta para a fila com o motivo: conserte, marque a carta na lista e clique em [[Tentar de novo]].",
            "[[Etiquetas]]: a mesma faixa, na mesma ordem, na impressora Brother (29 × 90 ou 62 mm).",
            "Fechou os envelopes? [[Confirmar]] no cartão do lote, em **Pronta para envio**. Desmarque as que ainda faltam.",
            "Deixou nos Correios? [[Deixei nos Correios]] passa todas as prontas da tese para **Enviada**, com a data do dia.",
            "[[+ Montar lote]] separa de uma vez muitos clientes de uma tese, sem passar pela ficha."
          ],
          img: "cartas_lotes",
          marcas: ["Fila e lotes ou Todas as cartas.", "Números e contatos (administrador).", "Imprimir as próximas 50 da fila.", "Deixei nos Correios.", "Etiquetas da mesma faixa.", "Confirmar o que ficou pronto."],
          dicas: ["**Números e contatos** (administrador): o que sai no fim de cada carta. Trocar um número não mexe nos outros. Com duas ou mais colaboradoras, os números fazem **rodízio**: 50 cartas para uma, 50 para a outra.", "**Modelos de carta**: um texto para cada tese e para cada assinatura; a **Prévia** abre a carta no papel de verdade.", "**Cliente falecido**: a carta vai para o herdeiro, com o texto próprio para a família (em Modelos de carta, **Para quem vai a carta**). Achou o herdeiro com endereço? Use [[Enviar carta]] no endereço dele, na ficha."],
          atencao: ["Quem está sem o espelho na pasta espera na fila até o espelho ser guardado."]
        },
        { id: "informativo_clientes", titulo: "Cartas: Informativo aos clientes (honorários 2027)",
          quando: "Para avisar os clientes com processo ativo no Jurídico sobre os honorários de 2027. Só o administrador vê o botão.",
          passos: [
            "Em **Cartas**, clique em [[Informativo aos clientes]]. A janela mostra quantos vão por e-mail, quantos por carta, quem está sem contato e quantas pessoas há na lista. Titular falecido recebe pelo herdeiro cadastrado.",
            "**1. E-mail**: diga quantos agora (até 500) e a partir de quando, e clique em [[Pôr na fila dos Disparos]]. O botão pede um segundo clique para confirmar. Os e-mails saem pela cota diária da caixa do escritório; quem pediu para não receber é pulado sozinho e aparece em **Não entraram**.",
            "**2. Cartas** (para quem não tem e-mail): escolha a faixa (do nº ao nº) ou clique em [[Mostrar as 50 seguintes]]. Cada carta sai no papel timbrado da origem do processo.",
            "Clique em [[Imprimir as cartas (PDF)]] e depois em [[Etiquetas]], na mesma ordem. Quem falhar sai do PDF, fica desmarcado e aparece com o motivo.",
            "Fechou os envelopes? [[Marcar impressas]]. Levou aos Correios? [[Marcar enviadas]]. Carta voltou? [[Voltou dos Correios]].",
            "**3. Lista**: veja cada pessoa por **E-mail**, **Carta**, **Sem contato**, **Não entraram** e **Fora da lista**, com busca por nome, código VMM ou cidade. O nome abre a ficha na Localização."
          ],
          img: "informativo_clientes",
          marcas: ["Quantos vão por e-mail, por carta, sem contato e na lista.", "Pôr os e-mails na fila dos Disparos.", "Escolher as próximas 50 cartas.", "Imprimir as cartas da faixa em um PDF.", "Etiquetas na mesma ordem.", "Marcar o que foi impresso, enviado ou voltou.", "Quem está sem contato, com o motivo."],
          dicas: ["Depois que a equipe completar contatos ou cadastrar herdeiros, clique em [[Atualizar a lista]]: quem estava sem contato entra no e-mail ou na carta.", "**Cliente falecido**: o informativo vai para os herdeiros. Confirme quem é herdeiro e cadastre em **Partes do processo**, na ficha, com o mesmo nome e CPF que estão na Localização. Nos processos do Jurídico, só cadastra quem tem a permissão de editar o Jurídico."],
          atencao: ["Nada sai sozinho: sem o clique do administrador, nenhum e-mail entra na fila e nenhuma carta é impressa. Cada impressão fica no Registro de atividades."]
        },
        { id: "disparos", titulo: "Disparos de e-mail",
          quando: "Quando a Captação quer mandar e-mail para clientes (um ou vários) com o texto pronto da tese, sem ficar enviando um por um. Quem põe na fila: Captação e administrador (outra pessoa: Painel de permissões > Disparos de e-mail).",
          passos: [
            "Em **Processos > Disparos de e-mail**, clique em [[+ Novo disparo]]: procure o cliente pelo nome, CPF ou código (VMM-01234) e marque; ou use **Colar uma lista** (um cliente por linha). Na ficha do cliente, o bloco **E-mails enviados** tem o botão [[+ Enviar e-mail]].",
            "Na janela **Enviar e-mail**: o **Modelo** (Automático = o modelo da tese do processo), o **remetente** (Automático = rodízio entre os e-mails de envio disponíveis), o e-mail do cliente e **Quando**. Pelo envio de UM cliente aparecem os **Anexos**: os documentos da pasta do cliente para marcar (o espelho do tribunal já vem marcado quando o modelo pede; limite de 15 MB por e-mail). Confira a **prévia** (o e-mail exatamente como o cliente vai ver, com a marca, os botões e a assinatura) e os avisos e clique em [[Pôr na fila]].",
            "Pronto: o e-mail fica **Na fila**. A cada 10 minutos, dentro da **manhã e da tarde** (todos os dias do ano, também sábado, domingo e feriado), o robô manda sozinho, sem passar do limite de cada remetente por turno, espalhando os envios até o fim do turno.",
            "[[Rodar agora]] manda o que está na fila na hora e mostra o resultado no alto da tela (quantos saíram ou o motivo, ex.: \"Fora do horário de envio\"). O administrador tem [[Enviar agora mesmo]] na linha de um e-mail: ele sai na hora, mesmo fora do horário.",
            "Modelo que pede o **espelho do tribunal** e cliente sem espelho na pasta: o e-mail fica **Na fila** com o aviso amarelo \"Sem espelho na pasta\" e NÃO sai sem ele; quando o espelho for guardado na pasta (arquivo ou pasta com \"espelho\" no nome), ele sai sozinho.",
            "Acompanhe nas abas **Na fila**, **Enviados**, **Com erro** e **Cancelados**. [[Ver e-mail]] mostra o texto exato que saiu. Cliente respondeu? Clique em [[Respondeu]].",
            "**Com erro**: o motivo aparece em vermelho (ex.: \"endereço recusado\"). Corrija o e-mail na ficha e use [[Voltar para a fila]]. Erro passageiro (amarelo) o robô tenta de novo sozinho em 30 min, até 3 vezes.",
            "Cliente pediu para não receber mais (respondeu SAIR, reclamou): aba **Não enviar mais** > [[+ Não enviar mais para um e-mail]]. O que estava na fila para ele é cancelado (LGPD)."
          ],
          img: "disparos",
          marcas: ["Novo disparo: escolher os clientes.", "Situação do robô: última rodada, próxima, remetente com senha recusada (vermelho) ou pausado (amarelo).", "E-mails que não saíram, com o motivo.", "Remetentes: os e-mails de envio e o limite de cada um.", "Modelos de cada tese (pré-aprovados).", "Erro passageiro: o robô tenta de novo sozinho."],
          atencao: ["Os modelos são pré-aprovados pelo Dr. Victor: no envio só entram os dados do cliente (nome, tese, número do processo, órgão, cargo). O **código do cliente (VMM-...) é só interno**: não vai no e-mail (o sistema recusa {codigo}). Nunca há valores no e-mail.", "No fim de todo e-mail vai a frase \"Se não quiser mais receber nossos e-mails, responda com a palavra SAIR\". Quem responder SAIR vai para **Não enviar mais**."]
        },
        { id: "disparos-remetentes", titulo: "Disparos: remetentes, modelos e horário",
          quando: "Para cadastrar os e-mails por onde os disparos saem (o Gmail de cada colaborador, o e-mail da Locaweb, da Hostinger...) e os textos de cada tese.",
          passos: [
            "**Remetentes** > [[+ Cadastrar e-mail de envio]]: escolha o provedor (Gmail, Locaweb, Hostinger ou Outro), o e-mail, a senha e os limites por **manhã** e por **tarde** (comece com 20 + 20). No **Gmail** a senha é a **senha de app** (16 letras), criada na conta Google com a verificação em duas etapas ligada. A senha fica no cofre do banco: ninguém vê depois.",
            "Depois de salvar, clique em [[Testar]]: o SAGA manda um e-mail de teste para você. Deu errado? O motivo aparece em vermelho.",
            "Cada colaborador cadastra o **próprio** e-mail (só ele usa). O administrador cadastra os e-mails do escritório e escolhe se **toda a equipe** pode usar.",
            "O provedor recusou por excesso de envios? O remetente fica **pausado até o dia seguinte** (amarelo) e os e-mails saem pelos outros. Senha recusada: fica **vermelho**, o sino avisa o dono e o administrador; corrija a senha e [[Testar]]. [[Pausar até amanhã]] e [[Retomar]] também existem.",
            "**Modelos** (só o administrador): [[+ Novo modelo]] com nome, tese, **identidade** (a marca do e-mail: VMM, ANCREF...), **Anexar documentos do cliente** (\"O(s) espelho(s) do tribunal\"), assunto e texto. Os botões de campo põem {nome}, {primeiro_nome}, {tese}, {numero_processo}, {orgao}, {cargo}, {remetente}... No texto: linha em branco separa parágrafos, **\*\*negrito\*\***, parágrafo começando com **>** vira o destaque e uma 1ª linha com **#** vira o título. A prévia mostra o e-mail pronto, com um cliente inventado; [[Enviar um teste para mim]] manda esse e-mail para a sua caixa (não entra na fila). As setinhas ▲▼ mudam a ordem; o modelo \"Todas as teses\" vale quando a tese não tem modelo próprio.",
            "**Identidades** (no alto da aba Modelos; só o administrador): nome, frase, cores, logo (opcional, PNG/JPG até 300 KB, vai anexada ao e-mail), WhatsApp do botão, site e rodapé. Vale a identidade do modelo; se ele não escolhe, a do remetente; senão a padrão. No remetente dá para pôr o **WhatsApp** de quem envia (o botão do e-mail usa ele).",
            "**Três identidades** (14/11): cada CAIXA e cada MODELO são de uma identidade (VMM, ANCREF ou Sarmento); o modelo só sai por caixa da mesma identidade. VMM e Sarmento assinam como o Dr. Victor (advogado, OAB); a **ANCREF** sai sempre em nome da instituição (\"Equipe de Atendimento ANCREF\", com o primeiro nome de quem atende, se a caixa tiver): o sistema recusa nome de advogado, OAB, \"Victor\" ou \"escritório\" nos textos da ANCREF.",
            "**No modelo**: **Linha de prévia** (o texto que aparece ao lado do assunto na caixa de entrada), **Próximo passo** (quadro em destaque) e **Mostrar o quadro \"Seu processo\"** (número, tribunal, situação, último andamento do CNJ e \"Consultar no tribunal\"; só clientes VMM/Sarmento). Na **identidade**: CNPJ, Instagram, por que a pessoa recebeu (LGPD), aviso antigolpe, \"Como funciona\" em 3 passos e 3 perguntas rápidas (o que ficar em branco não aparece).",
            "Todo e-mail termina com \"Se esta mensagem chegou por engano, por favor desconsidere\" e o botão **Não quero mais receber estes e-mails**: um clique, sem login, e o endereço vai para **Não enviar mais** (vale para todas as identidades e caixas). O \"responda SAIR\" continua.",
            "**Configurações** (só o administrador): ligar/desligar o robô, horário da manhã e da tarde, \"só dias úteis\" (DESMARCADO desde 14/11: todos os dias), tentativas por e-mail e o limite dos anexos (15 MB); e a lista das últimas rodadas."
          ],
          img: "disparos_enviar",
          marcas: ["Modelo (Automático = o da tese do processo).", "Remetente (Automático = rodízio).", "Prévia do e-mail com os dados do cliente.", "Pôr na fila."],
          atencao: ["Outlook/Hotmail pessoal provavelmente não funciona (a Microsoft bloqueou o login por senha). Prefira Gmail, Locaweb ou Hostinger.", "O Gmail gratuito aguenta cerca de 500 e-mails por dia; muitos e-mails para listas frias levam a conta para o spam. Suba o limite aos poucos."]
        },
        { id: "relatorios", titulo: "Relatórios dos clientes: pedir, enviar e ver o último",
          quando: "Quando o cliente pede notícias do processo (ou o escritório decide mandar um relatório) e para saber, na hora, QUANDO foi o último relatório enviado a ele.",
          passos: [
            "Abra **Processos > Relatórios**. Cada linha é um processo, com o **Último relatório enviado** em cor: verde (recente), amarelo (está ficando antigo) e vermelho (passou do prazo). Com **Todos os processos ativos do Jurídico** marcado, aparecem também os que nunca receberam relatório.",
            "Para pedir: [[+ Pedir relatório]], procure o cliente (nome, CPF, código VMM ou número do processo), escolha o processo, diga **quem pediu** (**Pedido do cliente** ou **Pedido da equipe**), quem prepara e o prazo, e clique em [[Pedir relatório]]. Quem prepara recebe o aviso no sino. Na ficha, o quadro **Relatórios** de cada processo tem o mesmo botão.",
            "Clique na linha para abrir **Relatórios do processo**. Quem prepara usa [[Começar a preparar]] e guarda o arquivo em **Guardar o relatório** (clique ou solte o arquivo): ele vai para a pasta **Relatórios processuais** da ficha e o pedido fica **Pronto para enviar**. Relatório guardado direto na pasta da ficha também fica pronto sozinho.",
            "Depois de mandar ao cliente, clique em [[Enviado ao cliente]], escolha por onde foi (WhatsApp, E-mail, Em mãos...) e a data. Pronto: o **último relatório** passa a ser este, aqui e na ficha. Quem pediu recebe o aviso no sino.",
            "Relatório que já estava na pasta e foi enviado sem pedido: na janela do processo, [[Registrar envio]] ao lado dele.",
            "Os números do alto filtram a lista (pedidos em aberto, prontos para enviar, vermelhos, nunca enviado). A lista também pode ser vista **Por situação** (Pedido, Em preparação, Pronto para enviar, Enviados nos últimos 30 dias) ou em **Cartões**."
          ],
          img: "relatorios",
          marcas: ["Pedir relatório.", "Números que filtram a lista.", "Lista, Por situação ou Cartões.", "Último relatório enviado, com a cor.", "Pedido em aberto e a situação."],
          dicas: ["Pedido parado (mais de 5 dias, ou prazo vencido) avisa quem prepara no sino, uma vez por dia.", "Administrador: [[Prazos por cor]] muda quantos dias valem o verde e o amarelo e o aviso de pedido parado; só ele cancela um pedido.", "No Claude ligado ao SAGA: \"quando foi o último relatório do cliente X?\" e ele também pede, guarda e marca o envio (sempre com o seu OK).", "Futuro (Área do cliente): o cliente vai ver o último relatório enviado e a data."]
        },
        { id: "buscas", titulo: "Pedidos de busca (Lemit, Data Solution)",
          quando: "Quem pede: precisa de telefone ou endereço do cliente/parente. Quem atende (Administrativo): faz a consulta.",
          passos: [
            "**Pedir**: na ficha > Localização > [[Pedir busca]], escolha o cliente e/ou os parentes e a fonte.",
            "**Atender**: em **Pedidos de busca** > **Para atender**, pegue o pedido (A fazer > Em andamento), faça a consulta e clique em [[Ler consulta (PDF ou captura de tela)]]: solte o PDF ou cole os prints da tela (Win+Shift+S e depois Ctrl+V; vários de uma vez) e clique em [[Ler]]. Só as informações lidas vão para o pedido: o PDF e os prints não são guardados. Também dá para soltar o PDF ou as imagens em cima do cartão do pedido.",
            "Devolva **pronto** ou **não encontrado** (com o motivo).",
            "**Conferir**: quem pediu recebe o aviso no sino, abre a ficha na Localização, confere e grava. Veio errado? **Devolver**.",
            "**Consulta automática** (só o administrador geral, botão no alto da tela): quando está ligada, o SAGA consulta sozinho na Lemit os pedidos que têm CPF. CPF e nome conferem: os contatos e os parentes entram direto na ficha, só onde falta, e o pedido fica pronto. O nome não confere: nada é gravado e o pedido volta para quem pediu **conferir**. A Lemit não achou: o pedido continua em A fazer para a outra fonte. A janela mostra a fila, o limite por dia, o saldo, o custo de cada consulta, as últimas consultas e o motivo quando algo para."
          ],
          img: "pedidos_busca",
          marcas: ["Pedidos para atender.", "Meus pedidos.", "Buscar pedido."],
          atencao: ["Renda, score, consumo, veículos e empresas NÃO entram no SAGA (LGPD)."]
        },
        { id: "teses", titulo: "Teses e oportunidades",
          quando: "Para acompanhar as teses do escritório e as oportunidades de ação, e para achar os clientes a quem oferecer uma tese.",
          passos: [
            "**Atualizações de teses**: novidades de cada tese (julgamentos, mudanças), em Blog, Linha do tempo, Por tese ou Lista.",
            "**Prateleira de produtos**: os produtos jurídicos que o escritório oferece, em **Cartões**, **Lista** ou **Kanban** (por situação), com filtros por situação, área do direito, **esfera** (federal, estadual, municipal) e **pessoa** (física ou empresa). Clique no produto para abrir a pasta: resumo, quem tem direito, documentos, fundamento, **explicação completa**, **público da tese**, **vídeos, áudios e links** (abrem em outra aba) e os arquivos.",
            "**Público da tese** (no cartão da tese, botão [[Editar público]] ao lado do público, ou em [[Editar]] do produto; vale também para as teses já criadas): corrija ou marque a esfera, pessoa física ou empresa, a situação (ativo, aposentado, pensionista), os órgãos, cargos e UFs, os anos de ingresso e de aposentadoria, \"aposentado há menos de N anos\", a idade, o que a pessoa precisa ter (precatório, dívida com o fisco...), quem não pode, o prazo e onde achar. Vídeo grande ou do NotebookLM entra por link do Google Drive ou do YouTube em [[+ Adicionar vídeo ou link]].",
            "**Radar de oportunidades**: julgamentos e normas que podem render ações novas (veja a parte seguinte).",
            "**Bases** (só o administrador geral): um menu ao lado das abas junta Base de dados, Listagem de Alagoas, Mapa dos servidores, Base única, Servidores AL e Maceió, Médicos e Devedores/PGFN. Escolhida uma base, o botão mostra o nome dela (ex.: \"Bases: Base única\").",
            "[[Mostrar gráficos]] (nas três abas): barras e meses que resumem o que está na tela; clicar numa barra filtra por ela (clicar de novo tira o filtro). A escolha de mostrar ou esconder fica neste navegador.",
            "Cada produto tem a **Classificação** (viabilidade, ticket e escalável: menus que o administrador organiza em [[Organizar opções]]) e, quando houver, a **Página do site**, a **Página 3Pj** e a **Pasta no Google Drive** com os materiais (áudio, vídeo, mapa mental, slides, resumo e versão para WhatsApp). Os links do Drive só abrem para quem tem acesso à pasta no Drive.",
            "Clique numa tese da Prateleira para abrir o **cartão** dela: resumo em destaque e o texto à esquerda; à direita o **prazo** (amarelo), **quem não pode** (vermelho), o público, os vídeos e os **anexos** ([[+ Anexar documento]] ou arrastar). Em [[Editar]] há a **cor da tese**, usada também para achar os aptos na Base de dados.",
            "[[Encontrar clientes para uma tese]]: escolha a tese e o SAGA abre **Clientes por perfil** com os clientes do Jurídico que ainda não têm essa tese e, quando o produto tem o público preenchido, já com a situação, o órgão, o cargo, a UF, os anos e a idade aplicados. O mesmo botão aparece na tese escolhida no Blog, em cada cartão do \"Por tese\", na leitura de uma atualização e na pasta do produto.",
            "Quem pode publica com [[+ Nova atualização]]."
          ],
          img: "teses",
          marcas: ["Atualizações de teses.", "Prateleira de produtos.", "Radar de oportunidades.", "Encontrar clientes para uma tese.", "Nova atualização."],
          dicas: ["Ctrl+clique no botão abre os clientes em outra aba, e a tela de Teses continua aberta."]
        },
        { id: "radar", titulo: "Radar de oportunidades",
          quando: "Para acompanhar julgamentos (STF, STJ e outros tribunais), projetos e normas que podem render ações novas ou exigir atenção do escritório.",
          passos: [
            "Em **Teses e oportunidades**, abra a aba **Radar de oportunidades**. O radar chega sozinho todo dia útil (o mesmo do e-mail \"Radar VMM\").",
            "No alto, os números: **Já julgados**, **Ainda não julgados**, **Julgamento em 7 dias**, **Oportunidades positivas** e **Atenção (negativos)**. Clique num número para filtrar.",
            "Situação: **Novos**, **Em análise**, **Incorporados**, **Descartados** ou **Todos** (com a quantidade).",
            "Filtros: busca (tema, tribunal, assunto), **Julgamento** (já julgado, ainda não julgado, marcado, em andamento, norma), **Impacto**, **Tipo** (oportunidade, em observação, atenção), **Área**, **Tribunal ou órgão**, **Precedente qualificado** e a pílula **Reforma tributária**. [[Limpar filtros]] tira todos.",
            "Embaixo da barra, os **atalhos de tribunal** (STF, STJ, outros tribunais, Câmara, Senado, Congresso, Receita...) com a quantidade de cada um: um clique filtra.",
            "Em cada item: [[Fonte original]], [[Em análise]], [[Incorporar à prateleira]] (vira produto da Prateleira), [[Descartar]] (volta por [[Voltar para novos]]) e [[Editar]]. Clique no item para ler o resumo e os **fatos novos** dos radares seguintes.",
            "Quem pode cria um item à mão em [[+ Novo item no radar]]."
          ],
          atencao: ["É material informativo: valide com o advogado antes de oferecer ao cliente. Só o administrador exclui um item."]
        },
        { id: "mapa", titulo: "Mapa dos servidores (só o administrador)",
          quando: "Para ver, mês a mês, o que aconteceu com os servidores federais, aposentados e pensionistas do Portal da Transparência (quem se aposentou, faleceu, ganhou pensão, teve abate-teto, PSS ou IR que parou) e achar as oportunidades, principalmente entre os clientes do SAGA.",
          passos: [
            "Abra **Teses e oportunidades** e, no menu [[Bases]], escolha **Mapa dos servidores** (o menu só aparece para o administrador geral; o banco recusa os outros).",
            "**Visão geral**: os números do Mapa, o gráfico por **ano** (clique num ano para ver os meses e num mês para ver as pessoas) e os **meses em massa**, que ficam à parte. Mês em massa é quando a folha inteira muda de uma vez (ex.: 04/2026, PSS parou para 8.299 pessoas) e não é evento de cada pessoa.",
            "**Eventos**: a lista com o mês, o evento, a pessoa no Portal (CPF sempre mascarado, ***.123.456-**), se é cliente do SAGA e a **oportunidade** (o que o evento pode significar e as teses da Prateleira ligadas; clicar na tese abre a Prateleira). Cada linha traz também o cargo e o salário bruto do último mês. Filtros: evento, órgão, lista, UF, **carreira ou cargo**, **salário** (faixa pronta ou de / até), período (mm/aaaa), cliente ou não, **Só prováveis falecidos**, **Sem vínculos temporários** (ligado) e **Incluir meses em massa** (desligado).",
            "[[Oportunidades por evento]]: escreva o texto de cada evento, marque as teses ligadas e \"Só informativo\". Tese que pede um órgão (ex.: PRF: abate-teto) só aparece nos eventos daquele órgão.",
            "**Clientes do SAGA**: os clientes com evento nos últimos meses (faleceu e deixou pensão = habilitação dos herdeiros; aposentou = abono de permanência, Tema 1.233, férias e licença-prêmio). As linhas de clientes ficam destacadas.",
            "**Prováveis falecidos**: fichas do SAGA que aparecem como servidor que deixou pensão. Escolha as fichas, a situação da conferência e [[Aplicar]]. Em \"Falecimento confirmado\", a caixinha **marcar a ficha como falecida** muda a ficha. [[Organizar situações]] renomeia, muda a cor e a ordem e tira situações da lista.",
            "[[Exportar para a Captação (CSV)]] e [[PDF]] levam a lista do filtro. Cada exportação e cada conferência vai para o Registro de atividades.",
            "**Carga e LGPD**: de onde vêm os dados, os avisos da carga (meses que o Portal ocultou, renomeações de órgão e cargo) e as regras de uso."
          ],
          atencao: ["Dado público do Portal, mas com finalidade presa às teses do escritório (LGPD). Nada de CPF completo, matrícula ou endereço.", "PSS que parou é só informação para consulta. IR que parou entra como possível isenção de IR a conferir com o cliente.", "Provável falecido pode ser homônimo: confira antes de qualquer contato com a família.", "O aviso amarelo do alto mostra quando o público de uma tese parece largo demais (ex.: 3,17% e 28,86%): o botão [[Editar público]] abre a tese na Prateleira. Nada é mudado sozinho."]
        },
        { id: "mapa_ir_aposentadoria", titulo: "IR e aposentadoria",
          quando: "Para identificar uma possível isenção de IR a conferir com o cliente. Só o administrador geral vê esta parte.",
          passos: [
            "Abra **Teses e oportunidades > Mapa dos servidores > IR e aposentadoria**. A lista mostra servidores federais aposentados por invalidez ou incapacidade, segundo o Portal da Transparência. Ela reúne quem ainda tem desconto de IR e quem deixou de ter esse desconto nos últimos meses. Se o desconto parou para toda a folha de uma vez, esse mês fica de fora.",
            "Na coluna **IR**, veja se o desconto continua, o valor mensal quando disponível ou o mês em que parou.",
            "Use a **busca** e filtre por situação do IR (**Ainda paga IR** ou **IR parou**), período em que parou (**12, 24, 36 ou 60 meses**), tipo de aposentadoria, UF, órgão, vínculo com o SAGA e ano de aposentadoria (de e até). Ordene pelo IR que parou mais recentemente ou pelo nome. [[Limpar filtros]] volta às escolhas iniciais.",
            "Para exportar os resultados do filtro, clique em [[Exportar para a Captação (CSV)]] para baixar o arquivo ou em [[PDF]] para abrir a impressão e escolher **Salvar como PDF**. As exportações ficam no Registro de atividades."
          ],
          atencao: ["A lista ajuda a escolher o que conferir com o cliente. O desconto no Portal, por si só, não confirma direito à isenção."]
        },
        { id: "mapa_abono_tema_1233", titulo: "Abono e Tema 1.233",
          quando: "Para ver, entre os servidores ativos, quem provavelmente recebe abono de permanência e em quais pagamentos do 13º ou do 1/3 de férias pode haver diferença. Só o administrador geral vê esta parte.",
          passos: [
            "Abra **Teses e oportunidades > Mapa dos servidores > Abono e Tema 1.233**. O SAGA usa os dados do Portal da Transparência para estimar diferenças de 13º e de 1/3 de férias nos últimos cinco anos.",
            "Clique nos números do alto para filtrar quem recebe abono provável, quem tem 35 anos ou mais de serviço público e não recebe, quem tem **1/3 de férias sem o abono** ou **13º sem o abono**. Os números por salário também filtram a lista. O número de **servidores ativos no filtro** limpa as escolhas de abono, férias, 13º e faixa salarial.",
            "Use a busca e os filtros de UF, órgão, cargo, cliente do SAGA e situação do abono. As caixas de 1/3 de férias e 13º mostram os casos sem o abono nesses pagamentos. Abra **Datas e tempo de serviço** para filtrar pelas datas ou pelos anos de serviço público.",
            "Em **Salário**, escolha **Qualquer salário** ou uma faixa do salário bruto do último mês: até R$ 10 mil, de R$ 10 a R$ 20 mil, de R$ 20 a R$ 30 mil ou acima de R$ 30 mil. A lista começa em **Maiores salários primeiro**. Também dá para ordenar pela maior diferença estimada ou pelo nome. [[Limpar filtros]] volta às escolhas iniciais.",
            "Quando aparecer na linha do servidor, clique em [[Meses]]. A janela mostra o período lido e, para cada pagamento listado, o mês, o que foi pago, o valor pago, o valor esperado com o abono, a diferença e a situação."
          ],
          atencao: ["Os valores são **ESTIMATIVA** a conferir no contracheque antes de qualquer pedido. A indicação de tempo para aposentadoria também é estimada. Confira na certidão de tempo de serviço."]
        },
        { id: "mapa_habilitacoes", titulo: "Mapa dos servidores > Habilitações",
          quando: "Para achar processos de servidores e pensionistas federais que faleceram e propor a habilitação da família. Só o administrador geral vê esta parte.",
          img: "mapa_habilitacoes",
          marcas: ["Quantas pessoas estão na lista e quantas já são clientes.", "O que mostrar: processos a conferir, confirmados, na fila, sem processo ou todos.", "Filtros: nome, o que aconteceu, cliente do SAGA, certeza, carreira, requisitório e desde quando.", "Processo achado, com a certeza da pista.", "A sua decisão."],
          passos: [
            "Abra **Teses e oportunidades**, escolha **Mapa dos servidores** no menu [[Bases]] e abra **Habilitações**.",
            "Cada cartão mostra a pessoa, o mês em que saiu da folha, o órgão e **quem ficou com a pensão**.",
            "Para ir direto ao que interessa, escolha a **carreira** (a opção **PF, PRF, Receita e INSS** junta as quatro) e **Sem sinal de requisitório**. A **tese provável** aparece pela carreira da pessoa.",
            "Veja os processos achados. **CPF confere** é a pista mais forte. **Conferir com cuidado** costuma ser nome comum. O aviso **fala em óbito ou habilitação** quer dizer que a família talvez já tenha se habilitado.",
            "Abra a publicação ou o processo no tribunal e confira os dados nos autos.",
            "Clique em [[É dessa pessoa]] ou em [[Não é]]. Dá para desfazer. Nada é gravado em ficha ou processo."
          ],
          atencao: ["O robô procura no Diário de Justiça das **22h às 6h**, só na Justiça Federal, começando por quem já é cliente e, depois, por quem saiu da folha há menos tempo nas carreiras de maior salário. A lista inteira leva meses.", "O aviso sobre o requisitório vem só da publicação. Confirme nos autos.", "**Edital de eliminação** é o tribunal avisando que vai eliminar um processo antigo e já arquivado. Não é dinheiro novo.", "Sair da folha é indício de falecimento, não prova. Confirme antes de falar com a família."]
        },
        { id: "base_unica_filtros", titulo: "Base única > Pessoas: filtrar por carreira e salário",
          quando: "Para montar uma lista de servidores federais, do Estado de Alagoas e de Maceió com o perfil de uma tese (ex.: médicos ativos que ganham acima de R$ 20 mil). Só o administrador geral vê esta parte.",
          img: "base_filtros_cargo",
          marcas: ["Carreira ou cargo: aceita várias escolhas.", "Lista com as carreiras primeiro, depois os cargos, com a quantidade de cada um.", "Faixa de salário pronta; ao lado, digite de / até se preferir.", "Situação: ativo, inativo (aposentado), pensionista, provável falecido e outras."],
          passos: [
            "Abra **Teses e oportunidades**, escolha **Base única** no menu [[Bases]] e abra **Pessoas**.",
            "Em **Toda carreira ou cargo**, marque uma ou mais opções. A **carreira** junta os vários nomes do mesmo cargo (ex.: Polícia Federal). Para um cargo que não está na lista, digite um pedaço do nome e aperte Enter.",
            "Escolha a **faixa de salário** ou digite os valores em **de** e **até**. O ponto entra sozinho.",
            "Junte com os outros filtros: situação, esfera, ente, UF, órgão, período em que faleceu (de mm/aaaa até mm/aaaa), vínculo com o escritório e tese.",
            "A lista mostra o órgão, o cargo e o salário com o mês. Quem trabalha em dois lugares aparece com os dois. [[CSV para a Captação]] leva as mesmas colunas e fica no Registro de atividades.",
            "Ao sair e voltar, os filtros continuam. [[Limpar]] tira todos."
          ],
          atencao: ["**Estado de Alagoas:** o Portal não mostra o cargo dos aposentados e pensionistas e só mostra o de poucos ativos. O salário dos ativos do Estado é o **líquido**; nos demais é o bruto.", "Quem não tem cargo ou salário na fonte fica fora quando esse filtro é usado. A tela avisa."]
        },
        { id: "base_unica_marcar", titulo: "Base única > Pessoas: escolher e marcar pessoas",
          quando: "Para separar um grupo de pessoas da base antes de mandar para a Captação. Só o administrador geral vê esta parte.",
          img: "base_distribuir_lista",
          marcas: ["Vínculo: ainda não são clientes, só da Captação, só do Jurídico ou os dois.", "Tese: quem ainda não tem ou quem já tem.", "Marcar as primeiras da lista, na ordem em que ela aparece.", "Abre a janela da distribuição."],
          passos: [
            "Em **Base única > Pessoas**, use os filtros. Escolha **Ainda não são clientes** e, se quiser, a **tese** que a pessoa ainda não tem e **Maior salário primeiro**.",
            "Marque as pessoas uma a uma ou a página inteira, na caixinha do alto da lista.",
            "Para marcar muitas, digite um número em **Marcar as primeiras** e clique em [[Marcar]]. Dá para marcar até 1.000.",
            "As marcas continuam quando você muda de página. [[Limpar marcação]] tira todas."
          ]
        },
        { id: "base_unica_distribuir", titulo: "Base única > Pessoas: distribuir para a Captação",
          quando: "Para mandar servidores da base, que ainda não são clientes, para as colaboradoras da Captação trabalharem (ex.: 10 da Receita Federal para cada uma). Só o administrador geral vê esta parte.",
          img: "base_distribuir_janela",
          marcas: ["A tese do cartão e quem vem primeiro.", "Quantas fichas vão para cada pessoa.", "O que vai acontecer e quem fica de fora, com o motivo.", "Confirma a distribuição."],
          passos: [
            "Com as pessoas marcadas, clique em [[Distribuir para a Captação]].",
            "Escolha a **tese do cartão** e quantas fichas vão para cada pessoa. O campo **A mesma quantidade para todos** preenche a lista da Captação de uma vez. O limite é de 500 por distribuição.",
            "Leia o resumo e clique em [[Distribuir]]. Os cartões entram na Captação em **Não iniciado**, já com o nome da colaboradora, e ela recebe um aviso no sino.",
            "Para voltar atrás, abra [[Distribuições feitas]] e clique em [[Desfazer]]. Saem só os cartões que ninguém trabalhou. Nada é apagado."
          ],
          atencao: ["Ficam de fora: quem consta como falecido, quem pediu para não receber mais nada, quem já tem a tese e quem tem o mesmo nome de uma ficha sem CPF (confira antes).", "Quem já tem ficha recebe só o cartão novo, na mesma ficha.", "Os dados públicos trazem só 6 números do CPF e nenhum telefone. A colaboradora completa o CPF e faz a localização antes do contato."]
        },
        { id: "base_unica_listagens", titulo: "Base única > Listagens",
          quando: "Para importar para a Base única os dados de uma listagem encontrada em um processo. Só o administrador geral vê esta parte.",
          passos: [
            "**De onde veio a listagem.** Abra **Teses e oportunidades**, escolha **Base única** no menu [[Bases]], abra **Listagens** e clique em [[+ Nova listagem]]. Dê um título à listagem e preencha o que souber, como processo, órgão, esfera, UF e data da juntada. Só o título é obrigatório. Clique em [[Seguir: ler o arquivo]].",
            "**Ler o arquivo.** Solte ou escolha um PDF (com texto ou escaneado), foto ou print, Excel (.xlsx) ou CSV. Para usar texto, cole uma pessoa por linha e clique em [[Ler o texto colado]]. No PDF, você pode escolher as páginas. No Excel ou CSV, confira as colunas e clique em [[Usar estas colunas]]. A leitura é feita no navegador e o arquivo não sobe para o sistema.",
            "**Revisar e conferir.** Corrija a leitura e retire do lote as linhas que não devem entrar. Clique em [[Conferir com a base]] para ver quem é novo, quem já existe e quem fica a conferir. Essa etapa ainda não grava os dados.",
            "**Gravar em lotes.** Clique em **Gravar** (o botão mostra a quantidade de linhas) e confirme. O SAGA grava os dados selecionados em lotes de 300 linhas e mostra o resumo ao terminar."
          ],
          atencao: ["Listagem com mais de 2.000 linhas marcadas para gravação só pode ser gravada das **22h às 6h**, no horário de Maceió. Você pode fazer a conferência a qualquer hora."]
        },
        { id: "perfil", titulo: "Clientes por perfil",
          quando: "Para achar clientes de um perfil (ex.: servidores aposentados de um órgão) e oferecer uma tese que eles ainda não têm.",
          passos: [
            "Abra **Clientes por perfil**, ou venha de **Teses e oportunidades** pelo botão [[Achar clientes para esta tese]]: a tela já abre com os clientes do Jurídico que ainda não têm a tese, e um aviso no alto diz qual é o filtro.",
            "Filtre por situação funcional, órgão, **cargo ou profissão**, UF, idade, ano de ingresso e de aposentadoria.",
            "Situação, órgão, cargo, UF e teses são **menus de várias escolhas**: clique, digite para procurar dentro do menu (sem acento) e marque um ou vários; ao lado de cada opção aparece quantos clientes têm aquele valor. No cargo, o que você digitar e não estiver na lista também vale: clique em **+ Usar \"...\"** (procura por \"contém\"). [[Pronto]] fecha; [[Limpar]] tira as escolhas daquele menu.",
            "Use **Já tem a tese** e **Ainda não tem a tese** para achar quem pode receber a oferta. **Com perfil preenchido** ou **Todos os clientes**, e **Jurídico**, **Captação** ou os dois, mudam de onde vêm os clientes.",
            "Vindo de uma tese com **público** preenchido, o aviso do alto mostra o que foi aplicado; [[Tirar o público da tese]] volta aos filtros de antes. Só aparecem clientes com esses dados no perfil: quem está com o perfil vazio fica de fora.",
            "[[Ver sem esta tese]] tira o filtro da tese; [[Limpar filtros]] volta tudo ao começo.",
            "[[Salvar em PDF]] para levar a lista: só aparece para quem tem a autorização **Exporta listas de clientes** (peça ao Dr. Victor). No PDF o CPF sai com asteriscos e cada exportação fica no Registro de atividades (seção Exportação).",
            "O mesmo menu de várias escolhas aparece no [[Editar público]] da tese (Teses e oportunidades), para Órgãos, Cargos e UFs."
          ],
          img: "clientes_perfil",
          marcas: ["Aviso: de qual tese são os clientes mostrados.", "Ainda não tem a tese.", "Jurídico, Captação ou os dois.", "Salvar em PDF."]
        },
        { id: "perfil_menu", titulo: "Clientes por perfil: escolher vários cargos de uma vez",
          quando: "Para achar, numa busca só, clientes de cargos parecidos (ex.: todos os técnicos).",
          passos: [
            "Clique no menu **Cargo ou profissão**. Digite parte do nome (ex.: tecnico) para filtrar a lista.",
            "Marque os que quer. O botão do menu passa a mostrar o que está escolhido e a contagem de filtros sobe.",
            "Não achou na lista? **+ Usar \"...\"** usa o que você digitou (procura por \"contém\")."
          ],
          img: "perfil_menu_varios",
          marcas: ["O menu mostra o que está escolhido.", "Procurar dentro do menu.", "Vários marcados, com quantos clientes cada um."]
        },
        { id: "editorpdf", titulo: "Editor de PDF: escolher o que fazer (cartões)",
          quando: "Para juntar, separar, tirar ou girar páginas, numerar, tapar dado sigiloso, comprimir, transformar Word ou fotos do celular em PDF e PDF em imagem. Use SEMPRE este editor em vez de sites de PDF da internet (LGPD): o arquivo não sai do computador.",
          passos: [
            "Abra **Processos > Editor de PDF**. A tela mostra todas as funções em cartões: clique no que quer fazer e escolha o arquivo.",
            "**Organizar**: [[Juntar PDFs]], [[Separar PDF]], [[Extrair páginas]], [[Tirar páginas]], [[Girar páginas]] e [[Reordenar páginas]]. **Editar**: [[Numerar páginas]] e [[Escrever ou tapar]]. **Otimizar**: [[Comprimir PDF]].",
            "**Converter**: [[Word para PDF]] (arquivo .docx, convertido aqui mesmo, com cabeçalho, rodapé, número da página, tabelas, listas e imagens), [[Imagens para PDF]] (fotos do celular, JPG e PNG; dá para mudar a ordem, o tamanho da página e a margem) [[PDF para imagem]] (JPG ou PNG; várias vêm num .zip) e [[PDF ou foto para Word]] (o texto do PDF, da foto ou do print vira um Word organizado; veja a parte própria).",
            "Também dá para arrastar PDFs, fotos ou um Word para a área de baixo: o SAGA entende o tipo sozinho.",
            "[[Comprimir PDF]]: escolha o nível (Recomendada já vem marcada), clique em [[Calcular]] e veja antes e depois. O texto continua texto; só as fotos e os escaneados de dentro do PDF diminuem. Se não diminuir, aparece \"Este arquivo já está otimizado\" e fica o ORIGINAL."
          ],
          img: "editor_pdf",
          marcas: ["Cada cartão é uma função: clique e escolha o arquivo.", "Comprimir: reduz o tamanho mantendo o texto.", "Word para PDF, no próprio computador.", "Fotos do celular viram PDF."],
          atencao: ["Word para PDF é feito no navegador: documentos comuns (petição, contrato, procuração) saem fiéis; caixas de texto, gráficos, equações e desenhos do Office aparecem num aviso amarelo. Nesses casos, no Word use Arquivo > Salvar como > PDF.", "Word antigo (.doc) e Word com senha não abrem: o motivo aparece em vermelho.", "Foto HEIC do iPhone não abre no computador: no iPhone, Ajustes > Câmera > Formatos > Mais Compatível."],
          dicas: ["Na ficha, abra o PDF guardado e use o botão do editor (ao lado de Baixar): ele já vem aberto e o \"Guardar na pasta do cliente\" já sabe o cliente, o processo e a pasta."]
        },
        { id: "editorpdf_paginas", titulo: "Editor de PDF: as páginas",
          quando: "Depois de escolher uma função de Organizar ou Editar, as páginas aparecem em grade para você mexer.",
          passos: [
            "**Reordenar**: arraste a página para o lugar novo (no celular, segure o dedo um instante e arraste) ou use as setinhas ‹ › no pé da página.",
            "**Marcar**: clique na página. Com páginas marcadas: [[Tirar marcadas]], [[Extrair marcadas]], [[Girar à esq.]] e [[Girar à dir.]] (sem nada marcado, giram todas). [[Desfazer]] (ou Ctrl+Z) volta a última mudança.",
            "**Escrever ou tapar**: no lápis da página, escolha **Texto** ou **Tapar área**. Com **Apagar de verdade**, a página com tarja vira imagem para o texto de baixo sumir do arquivo.",
            "A barra tem todas as ferramentas, então dá para fazer várias coisas de uma vez (ex.: juntar, girar e numerar).",
            "No fim, clique no botão do alto ([[Gerar o PDF]], [[Extrair as marcadas]]...). [[Todas as ferramentas]] volta aos cartões sem perder o que está aberto."
          ],
          img: "editor_pdf_paginas",
          marcas: ["Voltar aos cartões (o arquivo continua aberto).", "Todas as ferramentas.", "Página marcada: arraste para mudar a ordem; lápis, girar e tirar no canto.", "Gerar o PDF e ir para o resultado."]
        },
        { id: "editorpdf_resultado", titulo: "Editor de PDF: depois de cada operação",
          quando: "Toda operação termina na tela de resultado, com o arquivo pronto e quatro caminhos.",
          passos: [
            "Confira o nome do arquivo (dá para mudar) e o tamanho.",
            "[[Guardar na pasta do cliente]]: procure o cliente (nome, CPF, código VMM ou número), escolha o processo e a pasta. Vira um documento NOVO na ficha; nada que já está lá muda.",
            "[[Baixar]]: vai para a pasta de downloads (vários arquivos vêm num .zip).",
            "[[Compartilhar]]: no celular, [[Enviar pelo WhatsApp, e-mail…]] manda o arquivo direto pelo aplicativo. Ou o **Link do SAGA com prazo** (1, 3 ou 7 dias): o arquivo precisa estar guardado na pasta do cliente; [[Gerar o link]], depois [[Copiar o link]], [[WhatsApp]] ou [[E-mail]]. O link para de funcionar no prazo e fica no Registro de atividades.",
            "[[Fazer outra operação com este arquivo]]: o resultado volta para os cartões para a próxima operação (ex.: Word para PDF → Comprimir → Guardar), sem baixar e subir de novo."
          ],
          img: "editor_pdf_resultado",
          marcas: ["Nome e tamanho do arquivo pronto.", "Guardar na pasta do cliente.", "Baixar.", "Compartilhar: aplicativo ou link com prazo.", "Continuar com outra operação."],
          atencao: ["O link com prazo deixa QUALQUER pessoa que o tenha baixar o arquivo até o prazo acabar: não mande em grupo e prefira o prazo menor."]
        },
        { id: "editorpdf_word", titulo: "Editor de PDF: PDF ou foto para Word",
          quando: "Para tirar o texto de um PDF, de uma foto ou de um print e ter um Word para editar, organizado como o original (parágrafos, títulos, listas, tabelas e quebras de página).",
          passos: [
            "Em **Processos > Editor de PDF**, clique no cartão [[PDF ou foto para Word]].",
            "Escolha um ou vários arquivos: PDF, foto do celular, JPG, PNG ou um print (cole com **Ctrl+V** com a janela aberta). Também dá para arrastar. A ordem da lista é a ordem do Word: use ▲ ▼ para mudar e ↻ para pôr em pé a foto tirada de lado. Se um PDF já estava aberto no Editor, ele entra na lista sozinho.",
            "Clique em [[Ler e organizar]]. A barra mostra a página que está sendo lida; dá para [[Cancelar]].",
            "Confira a **prévia**: cada página do original à esquerda e o texto organizado à direita. Página que estava escaneada ou é foto vem com o aviso amarelo **Lido da imagem: confira** e a confiança da leitura; as palavras de leitura incerta aparecem marcadas.",
            "Escolha, se quiser: **Cabeçalho e rodapé que se repetem** ([[Tirar do texto]] ou [[Manter no Word]], com o número da página automático), a **Letra** ([[Igual à do original]], [[Com serifa]] ou [[Sem serifa]]) e a **Quebra de página** ([[Como no original]] ou [[Texto corrido]]). A prévia muda na hora. As **imagens de dentro do PDF** só vão para o Word se você marcar [[Levar também]] antes de ler.",
            "Marque [[Baixar também em .txt]] se precisar do texto simples e clique em [[Gerar o Word]]. O resultado vai para a tela de sempre: Guardar na pasta do cliente, Baixar ou Compartilhar."
          ],
          img: "editor_pdf_word",
          marcas: ["A página original, para comparar.", "O texto como vai para o Word: títulos, parágrafos, listas e tabelas.", "Tirar ou manter o cabeçalho e o rodapé.", "A letra do Word.", "Baixar também o texto simples (.txt).", "Gerar o Word e ir para o resultado."],
          atencao: ["A leitura é feita no próprio aparelho: o arquivo não vai para site nenhum.", "Página lida pela imagem pode ter erro de letra ou número: confira principalmente valores, datas, números de processo e as tabelas antes de usar o texto.", "PDF com senha não é lido: abra, salve uma cópia sem senha e tente de novo. Foto borrada, escura ou muito torta aparece em vermelho; tire outra foto de frente e com boa luz."]
        },
        { id: "planilhas", titulo: "Planilhas: a lista em Modelos e o editor em tela inteira",
          quando: "Para fazer ou abrir uma planilha de cálculo (com fórmulas, como no Excel), do cliente ou do escritório, exportar em PDF no papel timbrado ou em Excel, e montar as planilhas do PSS.",
          passos: [
            "Abra **Gestão > Modelos** e clique na pasta **Planilhas** da coluna Pastas. A lista mostra TODAS as planilhas do SAGA: [[De clientes]], [[Do escritório]] (sem cliente), [[Modelos de planilha]] e os arquivos Excel da pasta [[Planilhas Contábeis]]. Busque pelo nome da planilha, do cliente ou pelo código VMM.",
            "[[+ Nova planilha]]: **em branco, do escritório**; **em branco, para um cliente** (escolha o cliente e o processo); **a partir de um modelo de planilha**; **importar um Excel (.xlsx)** (lido neste computador); ou **modelo de planilha novo**. Pela ficha continua: **Pastas do cliente > Planilhas e textos do SAGA > [[+ Planilha]]**.",
            "A planilha abre em **tela inteira**. O botão [[Voltar]] (sempre no alto, à esquerda) leva de volta para onde você estava: a lista de Planilhas ou a ficha do cliente. Se houver mudança não salva, ele pergunta: [[Salvar e voltar]], [[Sair sem salvar]] ou [[Continuar aqui]]. A seta do navegador também volta.",
            "Trabalhe como no Excel: clique e arraste (ou Shift+clique) para marcar várias células; clique na letra da coluna ou no número da linha para marcar a coluna ou a linha inteira. Digite para escrever; **Enter** desce, **Tab** vai para a direita, **F2** edita, **Delete** apaga, **Ctrl+setas** pula até o fim dos dados, **Ctrl+Z/Ctrl+Y** desfazem e refazem, **Ctrl+C/Ctrl+V** copiam e colam (também do Excel e do Google Planilhas), **Ctrl+D** preenche para baixo, **Alt+=** é a autossoma e **Ctrl+;** põe a data de hoje.",
            "**Caixa de nome** (à esquerda da barra de fórmulas): digite B12 ou A1:C5 e Enter para ir até lá. **Fórmulas** começam com = e podem ser em português ou em inglês: =SOMA(B2:B10), =ARRED(B2*0,11;2), =SE(B2>0;B2;0). Enquanto escreve a fórmula, clique ou arraste nas células para pôr a referência. Os erros aparecem na célula e explicados (#DIV/0!, #REF!, #VALUE!, #NAME?, #CICLO!).",
            "**Arrastar para preencher**: puxe o quadradinho no canto da seleção. Um número copia; dois números seguidos continuam a série (1, 2 → 3, 4…); \"Parcela 1\" vira Parcela 2, 3…; datas andam um dia; fórmulas acompanham as linhas.",
            "Barra de cima: desfazer/refazer, [[R$]] e [[%]], formato (número, data: a máscara entra sozinha ao digitar), casas decimais, negrito, itálico, **cor da letra**, **cor do fundo**, **bordas**, [[Mesclar]], alinhamento, quebrar texto, [[Soma]], [[Ordenar]] (A→Z ou Z→A pela coluna da célula; o cabeçalho e o título ficam no lugar), [[Filtro]] (▾ no cabeçalho para escolher os valores; só esconde na tela, o PDF e o Excel saem completos), [[Congelar]] (1ª linha, 1ª coluna ou até a célula marcada: ficam paradas ao rolar), [[Linhas e colunas]] (inserir, excluir, preencher, ajustar a largura) e [[Nota]]. O clique com o botão direito traz o mesmo menu.",
            "Largura da coluna e altura da linha: arraste a borda no cabeçalho (duplo clique na borda da coluna ajusta ao texto). **Zoom** no canto de baixo (ou Ctrl + roda do mouse). Embaixo ficam as **abas** (+ nova; clique duas vezes no nome para renomear; ⋯ para mover ou tirar) e a soma, média, mínimo e máximo das células marcadas.",
            "[[Salvar]] (Ctrl+S): cada salvar cria uma **versão** nova. [[Versões]] mostra as antigas; [[Abrir esta versão]] e salvar torna ela a mais nova. Se outra pessoa salvou antes de você, o SAGA avisa e não sobrescreve.",
            "[[PDF]]: **No papel timbrado (para juntar nos autos)**, com todas as colunas cabendo na largura, ou **Simples, deitado**. [[Excel]] baixa o .xlsx com as fórmulas, formatos, cores, notas e as linhas congeladas. [[Guardar na pasta]] guarda o PDF ou o Excel na pasta do cliente. Em [[⋯]]: importar um Excel nesta planilha e **salvar uma cópia como modelo de planilha**.",
            "**Planilhas do PSS** (na ficha, [[Planilhas do PSS]], ou no cálculo, [[Planilhas do cálculo ↗]]): o SAGA monta, a partir do cálculo conferido, as abas **Apuração do PSS**, **Cumprimento PSS**, **Planilha individualizada** (a que vai para os autos, já marcada para o PDF), **Divisão entre herdeiros** e **Cumprimento IR-RRA**, com as MESMAS fórmulas da planilha matriz do escritório. Células amarelas são dados a preencher ou conferir; a nota na célula diz de onde veio o dado lido do documento. Mudou o cálculo depois? A planilha avisa: clique em [[Montar de novo com o cálculo atual]]."
          ],
          img: "editor_planilha",
          marcas: ["Voltar: para a lista de Planilhas ou para a ficha.", "Barra de ferramentas (formatos, cores, Soma, Ordenar, Filtro, Congelar).", "Caixa de nome e barra de fórmulas.", "Quadradinho de arrastar para preencher.", "Abas, soma das células marcadas e zoom.", "Salvar, Versões, PDF, Excel e Guardar na pasta."],
          dicas: ["Planilha grande (milhares de linhas) continua leve: a tela só desenha o que aparece.", "Células amarelas não saem no PDF com a cor (é só um aviso na tela).", "Tirar uma planilha da lista é só do administrador e não apaga: as versões ficam guardadas.", "Os dados fixos dos advogados (nome, CNPJ/CPF, OAB) e a regra da sucumbência ficam nas configurações do SAGA (só o administrador muda), não na planilha."]
        },
        { id: "claude", titulo: "Ligar o SAGA no seu Claude (conector)",
          quando: "Para pedir ao Claude que consulte e faça o trabalho do SAGA por você (achar cliente, ver processo, criar e mudar tarefas, agenda, anotações, valores...), sem abrir a tela.",
          passos: [
            "No Claude (site claude.ai ou aplicativo), abra **Configurações > Conectores** e clique em [[Adicionar conector personalizado]].",
            "Nome: **SAGA**. Endereço (URL): **https://fmoskdxgjulagedzjxxk.supabase.co/functions/v1/saga-mcp**. Clique em [[Adicionar]].",
            "Clique em [[Conectar]]: abre o SAGA. Entre com o SEU e-mail e senha (ou Google). A página mostra \"Você está conectando o Claude como: seu nome\"; confira e clique em [[Autorizar]].",
            "Pronto: numa conversa, peça, por exemplo, \"No SAGA, quais são minhas tarefas de hoje?\". Antes de mudar qualquer coisa, o Claude diz o que vai mudar e espera o seu OK.",
            "Ferramentas novas (novembro): **contexto do processo** (tudo o que o SAGA sabe de um processo numa leitura só: resumo do agente e se está em dia, intimações, andamentos do CNJ, comentários, tarefas, documentos, cálculo e petições com a Renata); **autos para baixar** (a fila da tela Autos para baixar: ver, pegar, marcar baixado ou dispensar); **leituras dos documentos** (o que o SAGA já leu dos documentos da pasta do cliente, com de onde veio cada dado do cálculo do PSS, sem CPF; o que ainda não foi lido se lê na tela); **relatório do cliente** (quando foi o último relatório, pedir, preparar e registrar o envio); **disparo de e-mail** (pôr cliente na fila da Captação, com prévia); **prêmio da Captação** e **validar para o prêmio**.",
            "As ferramentas das agentes (triagem, petições da Renata, recados) só funcionam com o login delas.",
            "**Guardar um documento da conversa na pasta do cliente**: diga, por exemplo, \"guarde este contracheque na pasta Contracheques do cliente VMM-01234\". O Claude confirma e manda um **link do SAGA**: toque nele, entre com o seu login se pedir e clique em [[Escolher arquivo]] (no celular: galeria, câmera ou arquivos; no computador: escolha ou arraste). O arquivo vai do seu aparelho direto para a ficha, na pasta escolhida (dá para trocar a pasta na própria página), até 50 MB por arquivo, vários de uma vez. Depois diga ao Claude \"enviei\": ele confere se chegou. O link vale 24 h e só para você."
          ],
          atencao: ["O Claude age COMO VOCÊ: só vê e só muda o que você já vê e muda na tela. Colaborador não apaga nada (só o administrador, e sempre com o OK dele na conversa).", "Tudo o que o Claude consulta ou muda fica no Registro de atividades com o seu nome (módulo \"SAGA no Claude\"), com o antes e o depois.", "Apareceu \"Seu usuário não tem a permissão do conector\"? Peça ao administrador (Painel de permissões > SAGA no Claude)."],
          dicas: ["Use o código do cliente (VMM-01234) ou do processo (VMM-01234-PSS) no pedido: evita confusão entre homônimos.", "O que o Claude pedir para você trazer (autos, certidão...) aparece em Meu dia > Pedidos do Saga IA.", "Não sabe se o Claude consegue fazer algo no SAGA? Peça \"o que posso fazer no SAGA?\": ele lista as ferramentas e se você tem permissão para cada uma."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "marketing", titulo: "Marketing", quem: "Marketing, aprovadores e administrador",
      resumo: "Artes e vídeos com aprovação, campanhas, origem dos clientes e números dos anúncios.",
      secoes: [
        { id: "artes", titulo: "Enviar e aprovar artes e vídeos",
          quando: "Quando o Marketing cria um post, uma arte ou um vídeo.",
          passos: [
            "Abra **Marketing**; as abas **Artes e vídeos**, **Campanhas**, **Painel** e **Contatos do site** (para quem tem a permissão) ficam logo abaixo do título. As artes ficam em **pastas por tema** (ex.: Imposto de renda), com as campanhas dentro.",
            "Clique em [[+ Novo]] > arte ou vídeo: envie o arquivo (vídeo grande: link do Google Drive ou do YouTube) e preencha **Legenda da publicação**, onde vai sair e a data prevista.",
            "Na visão **Por campanha** (a primeira), cada campanha é **um cartão só**: capa, quantas artes tem, quantas esperam análise e os comentários novos. As artes sem campanha ficam no cartão **Sem campanha**. Nas visões **Quadros**, **Por situação** e **Lista**, cada criativo também aparece uma vez só, com o selo **N páginas**. Ao enviar várias artes, escreva o nome do criativo (ex.: **Feed**, **Stories**) para elas ficarem juntas.",
            "Clique no cartão: em cima, uma aba por criativo (**Feed**, **Stories**); no meio, a imagem grande com as setas (ou as teclas ← →); embaixo, as miniaturas na ordem. A miniatura mostra quando a página tem comentário ou ajuste pedido. A legenda fica à vista.",
            "Quem aprova (Dr. Victor e Hevelyn) comenta (pode marcar um ponto na arte; cada página tem os seus comentários) e decide **esta página** ou **o criativo inteiro**: **aprovar**, **pedir ajuste** ou **rejeitar**.",
            "Ajuste pedido numa página: o Marketing troca **só aquela página** por uma versão nova; a anterior e os comentários ficam guardados. Depois de publicar, clique em [[Marcar publicado]] e cole o **Link da publicação** em **Dados da arte**.",
            "As abas **Em andamento** (abre primeiro), **Rejeitados** e **Arquivados** mostram quantos criativos há em cada uma. Criativo com todas as páginas rejeitadas vai para Rejeitados; uma página só rejeitada fica em Em andamento, marcada.",
            "Arquivar (só quem aprova): botão [[Arquivar]] no criativo ou no canto do cartão da campanha, ou [[Escolher várias para arquivar]]. Só criativo rejeitado ou já publicado é arquivado; o resto fica. Arquivar não apaga nada e [[Desarquivar]] devolve o criativo como estava.",
            "Rejeitado parado há mais de **30 dias** vai sozinho para Arquivados (o administrador muda o prazo ou desliga em Arquivados > **Arquivamento automático**). O que espera análise, está em ajuste ou aprovado nunca é arquivado sozinho.",
            "Em **Arquivados**, organize **por tese e mês**, **por mês** ou **por dia** e procure pelo nome da campanha ou do criativo. A tese vem do tema da campanha; campanha sem tema fica em **Sem tese**, com o botão para escolher o tema.",
            "Excluir arte ou criativo: só o administrador, com o motivo; ele vê as excluídas no botão **Excluídas** e pode restaurar."
          ],
          img: "marketing",
          marcas: ["Novo (arte, vídeo, campanha...).", "Artes e vídeos.", "Campanhas.", "Painel (números)."]
        },
        { id: "campanhas", titulo: "Campanhas e origem dos clientes",
          quando: "Quando sai uma campanha nova e para saber de onde vêm os clientes.",
          passos: [
            "Em **Campanhas**, crie a campanha: nome, código curto (ex.: IR27), rede principal, WhatsApp e a mensagem pronta.",
            "O link do WhatsApp da campanha leva a mensagem com o código no fim. Quando o cliente escreve, cole a mensagem em **De onde veio este cliente?** e a campanha é marcada sozinha.",
            "Gastos lançados na campanha e os números do Meta mostram quanto cada cliente custou."
          ]
        },
        { id: "painel", titulo: "Painel e robô do Meta",
          quando: "Para ver investimento, alcance, conversas e resultados por campanha.",
          passos: [
            "Abra **Painel**: números do período, investimento mês a mês, por campanha, por tese, **Classificação dos anúncios** e origem dos contatos.",
            "O robô do Meta traz os números do Instagram e do Facebook todo dia de manhã. [[Atualizar agora]] busca na hora (quem edita campanhas).",
            "[[PDF]] salva o painel."
          ]
        },
        { id: "site", titulo: "Contatos do site",
          quando: "Para atender quem pediu um e-book, mandou o formulário de contato ou clicou no WhatsApp no site do escritório.",
          passos: [
            "Abra **Marketing > Contatos do site** (só para quem tem a permissão **Contatos do site** no Painel de permissões). O número ao lado do nome da aba é quantos contatos ainda estão como **Novo**, esperando a equipe.",
            "No alto ficam os números do período (contatos, novos hoje, esperando a equipe, viraram cliente, pediram e-book e não abriram, cliques no WhatsApp) e os gráficos por origem, situação, e-book e campanha. Clicar num número ou numa fatia filtra a lista.",
            "Filtre por período, situação, responsável, origem, e-book, área e campanha, ou busque pelo nome, e-mail, telefone ou código da campanha. [[Limpar filtros]] volta tudo.",
            "A lista não mostra a mensagem do formulário (ela pode ter assunto sigiloso ou de saúde). Clique no contato para abrir a **ficha**: dados, o que a pessoa fez no site (com a mensagem), histórico das mudanças e fichas do SAGA com o mesmo e-mail ou telefone.",
            "Na ficha, quem organiza muda a **Situação** (Novo, Em contato, Não atende, Virou cliente, Sem interesse) e o **Responsável** e clica em [[Salvar]]. Contato novo chega sem responsável: quem recebe o aviso no sino distribui.",
            "Para virar cliente: [[Ligar a uma ficha]] (a pessoa já tem ficha) ou [[Criar cliente]], que confere se já existe ficha parecida e abre o **Novo** da Captação numa aba nova, com o telefone já copiado. No cadastro, em **Como chegou**, escolha **Site do escritório**; depois volte e ligue a ficha ao contato. Nenhum contato vira cliente sozinho.",
            "[[Não enviar mais]]: a pessoa continua no registro, mas sai de todos os envios (o e-mail entra na lista de quem não recebe os Disparos de e-mail). Só o administrador volta a liberar.",
            "Só o administrador: [[Pedido do titular]] (registra o pedido de quem quer saber, corrigir ou apagar os dados, com o prazo de 15 dias) e [[Apagar a pedido da pessoa]] (some de vez; no Registro de atividades fica só que foi apagado, por quem e o motivo).",
            "[[Configurar]] (quem gerencia): escolher quem recebe o aviso de contato novo, ver os envios recusados e [[Gerar a chave]] do site. A chave aparece uma vez só: copie e cole no servidor do site. Gerar outra derruba a anterior na hora."
          ]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "financeiro", titulo: "Financeiro", quem: "Quem tem permissão do Financeiro",
      resumo: "Honorários de cada processo, recebimentos, lançamentos avulsos e divisão entre escritórios e colaboradores.",
      secoes: [
        { id: "visao", titulo: "Acompanhar honorários e recebimentos",
          quando: "Para ver quanto o escritório espera receber, o que já entrou e lançar despesas e receitas.",
          passos: [
            "Abra **Financeiro**: honorários esperados por tipo de ação, recebido e a receber, lançamentos e divisão por escritório e participante. As abas (Visão geral, Honorários por processo, Lançamentos avulsos, Parcelas, Distribuição...) ficam logo abaixo do título. Gráfico que ainda não tem nenhum valor fica recolhido, para não ocupar a tela com zeros.",
            "O valor esperado de cada processo são os **honorários totais** em R$ quando estão preenchidos; sem eles, o valor da causa vezes o % de honorários. Embaixo do valor aparece \"honorários totais\" quando veio desse campo, e \"a conferir\" quando o valor precisa ser revisto.",
            "Recebimento de um processo: registre no processo; saque parcial mostra o que ainda falta receber.",
            "[[+ Lançamento avulso]] para despesas e receitas que não são de um processo."
          ],
          img: "financeiro",
          marcas: ["Lançamento avulso.", "Atualizar."]
        },
        { id: "filtros", titulo: "Filtrar por escritório e tipo de ação",
          quando: "Para ver só os processos de um escritório (VMM, Sarmento, ANCREF, Parceiros, Equipe), de uma ou mais teses, e quanto cada um tem a receber.",
          passos: [
            "Abra **Financeiro** e a aba **Honorários por processo**.",
            "No menu **Escritório**, marque um ou mais escritórios. Ficam na lista só os processos em que o escritório tem percentual de honorários.",
            "No menu **Tipo de ação**, marque uma ou mais teses. Dá para usar só ele, sem escolher escritório.",
            "Em cima da lista aparecem os totais do filtro: quantos processos, valor da causa, expectativa, recebido, a receber e a parte de cada escritório escolhido.",
            "Cada escritório escolhido ganha uma coluna na lista, com o valor e o percentual da causa daquele processo. No fim da lista fica a linha **Total do filtro**.",
            "[[Limpar filtros]] volta a mostrar todos os processos. Os filtros continuam marcados quando você sai e volta para a tela."
          ],
          img: "financeiro_filtros",
          marcas: ["Escritório: um ou vários.", "Tipo de ação: uma ou várias teses.", "Totais do filtro.", "Coluna do escritório escolhido (valor e % da causa).", "Limpar filtros."],
          dicas: ["A parte de cada escritório é o percentual da coluna dele na planilha (Honorários - VMM, Sarmento...) vezes o valor da causa, a mesma conta da aba Por escritório e participante.", "A lista tem páginas: escolha mostrar 5, 10, 50, 100 ou todos."]
        },
        { id: "distribuicao", titulo: "Distribuição dos honorários (Equipe e Jurídico) e Meus honorários",
          quando: "Para ver e combinar como os honorários de cada processo são divididos, e para cada colaborador ver a própria parte.",
          passos: [
            "Na janela do processo no Financeiro, a parte **Distribuição** mostra quem recebe o quê. Tudo sai **só da parte do Dr. Victor** (a do Sarmento e dos parceiros não muda).",
            "**Equipe**: 0,5 ponto percentual do valor da causa, em partes iguais entre TODOS os colaboradores em operação (sem o Dr. Victor e sem as agentes). Quem sai do escritório deixa de receber o que ainda não foi pago.",
            "**Jurídico**: 10% do que sobra da parte do Dr. Victor depois da equipe, em partes iguais entre quem do Jurídico trabalhou no processo. Escolha essas pessoas em **Quem do Jurídico trabalhou neste processo** (sem escolha = todo o Jurídico; ninguém marcado = a parte fica com o Dr. Victor).",
            "Exemplo: causa de R$ 400 mil, honorários de 25%, parte do Dr. Victor 13,6%: equipe R$ 2.000, Jurídico R$ 5.240, fica R$ 47.160.",
            "As linhas da equipe e do Jurídico são feitas e refeitas **sozinhas** pelo SAGA; à mão só se marca **pago**, a data e a observação. Parte paga fica congelada.",
            "Só o administrador muda os percentuais, na aba **Distribuição** do Financeiro (Equipe em pontos da causa e Jurídico em % da sobra); a mudança fica no Registro de atividades.",
            "**Meus honorários** (menu Meu dia; aparece só para quem tem parte): cada colaborador vê só a própria parte, processo por processo, o que já foi pago e o que falta. Só você e quem cuida do Financeiro veem."
          ],
          img: "financeiro_distribuicao",
          marcas: ["Aba Distribuição do Financeiro.", "A regra da Equipe e do Jurídico (sai só da parte do Dr. Victor).", "Percentuais: só o administrador muda (Salvar percentuais).", "Cartão de cada um: previsto, a pagar (já recebido pelo escritório) e pago."],
          dicas: ["A linha do Dr. Victor aparece pelo valor LÍQUIDO (já sem a equipe e o Jurídico)."]
        },
        { id: "precatorios", titulo: "Precatórios e RPV: pagamento liberado e dinheiro a entrar",
          quando: "Para saber em que pé está o requisitório de cada processo, quais pagamentos já saíram e quanto deve entrar em cada mês ou ano.",
          passos: [
            "Abra **Precatórios e RPV** no menu (Gestão). No alto escolha **A receber** (ativos e encerrados), **Ativos**, **Encerrados** ou **Sacados**.",
            "**Pagamento liberado** (quadro verde): processos com a situação \"Pago (liberado para saque)\" na planilha ou com andamento de pagamento ou alvará no CNJ nos últimos 120 dias, ainda não sacados. Clique para abrir a ficha e fazer o levantamento.",
            "**Dinheiro a entrar**: os honorários a receber (esperado − já recebido) pela previsão de pagamento, [[Por mês]] ou [[Por ano]]. Clique numa barra para ver só os processos dela; **Previsão vencida** mostra o que já devia ter entrado.",
            "Sem data na planilha, o SAGA **estima**: RPV, 60 dias depois da expedição; precatório, o ano do orçamento (LOA) ou, pela data da expedição no CNJ, o ano seguinte (expedido até 2 de abril) ou o outro. A tabela marca \"(estimada)\".",
            "Para preencher: na planilha do **Jurídico**, colunas **Tipo do requisitório**, **Situação do requisitório**, **Ano do orçamento (LOA)**, **Previsão de pagamento** e **Valor atualizado do requisitório** (na célula ou pelo [[Importar planilha]], com esses nomes no Excel).",
            "[[Salvar em PDF]] tira o relatório com os números, as faixas e a lista."
          ],
          dicas: ["Os honorários aparecem só para quem vê o Financeiro; os outros veem os processos e o valor dos requisitórios.", "Nada é contado duas vezes: o \"a receber\" é o mesmo do Financeiro e do Painel geral (esperado − recebido)."]
        }
      ]
    },

    /* ----------------------------------------------------------------- */
    { id: "gestao", titulo: "Gestão (administrador)", quem: "Administrador e quem tiver permissão",
      resumo: "Equipe, permissões, registro de tudo o que foi feito, painéis e configurações do escritório.",
      secoes: [
        { id: "colaboradores", titulo: "Colaboradores e acessos",
          quando: "Quando entra ou sai alguém da equipe, ou para limitar horário e local de acesso.",
          passos: [
            "Abra **Colaboradores** e clique em [[Convidar Colaborador]]: e-mail, nome, perfil e cargo. A pessoa recebe o convite por e-mail.",
            "**Equipe e convites**: ativar, suspender (inativo) e reenviar convites.",
            "**Controle de acesso**: horários e locais em que cada um pode entrar."
          ],
          img: "colaboradores",
          marcas: ["Convidar colaborador.", "Equipe e convites.", "Controle de acesso."],
          atencao: ["Quem sai do escritório: suspenda o acesso no mesmo dia.", "Quem foi desligado não aparece mais para escolher em nenhum menu (responsável, compartilhar, @ do Chat, membros, filtros de atribuir). O que a pessoa já escreveu ou fez continua com o nome dela, marcado **(saiu)**; tarefa antiga dela não troca de dono sozinha: fica com ela até alguém escolher outra pessoa."]
        },
        { id: "permissoes", titulo: "Permissões",
          quando: "Para liberar ou tirar o acesso a uma tela ou a uma ação.",
          passos: [
            "Abra **Painel de permissões** (Configurações).",
            "**Por Colaborador**: tudo o que uma pessoa pode. **Por Módulo**: quem pode cada coisa (ex.: Pedidos de busca > Editar). **Perfis**: o pacote de cada perfil (Jurídico, Captação, Administrativo, Marketing...).",
            "Exemplos: atender pedidos de busca, aprovar artes do Marketing, responder sugestões, atender clientes na agenda, usar o SAGA no Claude, **Petições e cálculos** (fazer petição e o cálculo do PSS: Jurídico e Estagiário), **Aprova o trabalho dos agentes** (tela Para aprovar) e **Validar para o prêmio**.",
            "**Exporta listas de clientes** (chavinha da Lista): sem ela, os botões de exportar lista de clientes (Excel da planilha do Jurídico e da Captação, PDF de Clientes por perfil) não aparecem. Cada exportação e cada impressão de cartas e etiquetas fica no **Registro de atividades** (seção Exportação), só com a quantidade, as colunas e os filtros.",
            "**Acesso total às tarefas** e **Acesso total às intimações** (chavinhas da Lista): a pessoa vê e trata TODAS as tarefas (inclusive as particulares) e todas as intimações, como o administrador, menos apagar."
          ],
          img: "permissoes",
          marcas: ["Por colaborador.", "Por módulo.", "Perfis."],
          atencao: ["Apagar e excluir não valem para colaboradores, mesmo com a permissão marcada: só o administrador geral apaga."]
        },
        { id: "registro", titulo: "Registro de atividades",
          quando: "Para saber quem fez o quê e quando, ou conferir uma alteração.",
          passos: [
            "Abra **Registro de atividades**.",
            "Filtre por texto (cliente, processo, tarefa), pessoa, módulo, ação (criou, alterou, excluiu, consultou) e período.",
            "Cada alteração mostra o valor **antes** e **depois**."
          ],
          img: "atividades",
          marcas: ["Buscar.", "Pessoa.", "Ação.", "Período."]
        },
        { id: "desenvolvimento", titulo: "Desenvolvimento do SAGA",
          quando: "Para ver o que já foi feito no SAGA, o que está em andamento, o que falta e o que espera a sua decisão. Só o administrador geral vê esta aba.",
          passos: [
            "Abra **Administração > Desenvolvimento**.",
            "No alto, **Estado agora**: um resumo curto de onde o sistema está. [[Editar]] muda o texto (cada vez que salva, a versão anterior fica guardada).",
            "**Esperando o senhor**: o que só anda com a sua decisão. Clique no título para ver tudo da etapa; [[Resolvido]] abre a janela para escrever a decisão e escolher para onde a etapa vai (Pendente, Em andamento, Feito ou Cancelado). A decisão fica no histórico da etapa.",
            "Os números **Feito**, **Em andamento**, **Pendente** e **Esperando o senhor** filtram a lista: clique para ver só aqueles; clique de novo para tirar.",
            "Filtros: busca (título, o que falta, bloco ou commit, sem precisar de acento), **área** e **situação**. [[Limpar filtros]] volta tudo; a tela lembra os filtros quando você volta a ela.",
            "Três formas de ver: [[Lista]] (por situação e importância, com páginas), [[Quadro]] (uma coluna por situação; arrastar um cartão muda a situação) e [[Linha do tempo]] (o que foi feito em cada dia e as sessões de trabalho).",
            "Clique numa etapa para abrir a janela: situação, área, importância, o que falta, quem faz, datas, blocos e commits, e o **histórico** com cada mudança. [[+ Nova etapa]] cria uma; [[Registrar sessão]] anota um dia de trabalho; [[Áreas]] cria, renomeia, muda a ordem e tira áreas da lista."
          ],
          img: "desenvolvimento",
          marcas: ["Estado agora.", "Esperando o senhor (Resolvido em cada item).", "Números: clique para filtrar.", "Busca, área e situação.", "Lista, Quadro e Linha do tempo.", "+ Nova etapa, Registrar sessão e Áreas."],
          atencao: ["Nada se apaga: o que não vai ser feito fica como **Cancelado**, e a área tirada da lista continua no histórico."],
          dicas: ["O Diário de bordo mantém esta aba em dia pelo conector do SAGA (ferramenta painel_desenvolvimento), junto com a página de continuidade."]
        },
        { id: "pedidos_titular", titulo: "Pedidos do titular (LGPD)",
          quando: "Quando alguém pede ao escritório para saber que dados temos sobre ela, corrigir um dado, não ser mais procurada ou apagar os dados (LGPD, art. 18). A resposta tem de sair em até 15 dias. Só o administrador geral vê esta tela.",
          passos: [
            "Abra **Administração > Pedidos do titular**.",
            "No alto, os números: **Abertos**, **Vencem em até 3 dias** (em amarelo), **Prazo vencido** (em vermelho) e **Respondidos ou recusados**. Embaixo, escolha [[Abertos]], [[Encerrados]] ou [[Todos]].",
            "Cada linha mostra quem pediu (código VMM e CPF com asteriscos), o que pediu, quanto falta para o prazo e a situação. Clique na linha para abrir o pedido (veja a parte seguinte).",
            "[[+ Novo pedido]]: escreva o **CPF** (ou, sem CPF, o nome completo) e clique em [[Procurar no SAGA]]. Escolha a ficha ou a pessoa da Base única que apareceu (ou **Nenhum destes**).",
            "Marque **o que a pessoa pediu**, **por onde chegou** e **em que dia chegou** (o prazo de 15 dias conta desse dia), resuma com as palavras dela e clique em [[Registrar o pedido]]."
          ],
          img: "pedidos_titular",
          marcas: ["+ Novo pedido.", "Números: abertos, vencendo, vencidos e encerrados.", "Abertos, Encerrados ou Todos.", "Quanto falta para o prazo (amarelo perto do fim, vermelho vencido)."],
          atencao: ["Pedido a 3 dias do prazo ou vencido gera um aviso no sino do administrador, uma vez por dia."],
          dicas: ["Não achou a pessoa no SAGA? Registre o pedido assim mesmo: a resposta é que o escritório não tem dados dela (confira antes pelo nome)."]
        },
        { id: "pedidos_titular_pedido", titulo: "Responder um pedido do titular",
          quando: "Para ver onde o SAGA tem dados da pessoa, marcar que ela não quer mais ser procurada e encerrar o pedido com a resposta.",
          passos: [
            "Em **Pedidos do titular**, clique no pedido.",
            "[[Ver o que o SAGA tem desta pessoa]] mostra **onde** há dados dela: a ficha e os processos (quantos estão em andamento), telefones, endereços, Localização, cartas, a Base única e as linhas do Registro de atividades. São só contagens, sem os dados.",
            "[[Salvar o relatório em PDF]] guarda esse quadro para montar a resposta à pessoa.",
            "Se a pessoa pediu para não ser mais procurada, clique em [[Marcar \"Não enviar mais\"]] e confirme: ela deixa de receber cartas, e-mails e informativos do escritório. Ela continua na Base única e nada é apagado.",
            "Para encerrar, mude a **Situação** para **Respondido** ou **Recusado**, escreva a **resposta dada à pessoa** (o que foi respondido, quando e por onde) e clique em [[Salvar]]. Sem a resposta escrita, o pedido não se encerra.",
            "Cada mudança fica no **Histórico** do pedido e no Registro de atividades."
          ],
          img: "pedidos_titular_pedido",
          marcas: ["Ver o que o SAGA tem desta pessoa.", "Marcar \"Não enviar mais\".", "Salvar o relatório em PDF.", "Situação do pedido.", "Resposta dada à pessoa (obrigatória para encerrar)."],
          atencao: ["**Apagar ou anonimizar** ainda não é feito por esta tela: depende da decisão do Dr. Victor sobre o que pode sair. Processo em andamento e documento de processo ficam guardados porque a lei manda; diga isso na resposta à pessoa."]
        },
        { id: "dashboard", titulo: "Painel geral",
          quando: "Para ver, num lugar só, o que está vencendo, o que está atrasado e como está o escritório, e ir direto para a lista certa.",
          passos: [
            "Clique em **Painel geral**, o primeiro item do menu da esquerda. (Depois de entrar, o SAGA continua abrindo no **Ponto**.)",
            "No alto, três números grandes: **Prazo fatal nos próximos 5 dias**, **Atrasados** e **Para hoje**. Contam as SUAS tarefas, as intimações com prazo e os prazos da agenda; embaixo de cada um, clique em \"N tarefas\", \"N intimações\" ou \"N compromissos\" para abrir a lista já filtrada. Quem acompanha o escritório inteiro vê também a linha **No escritório**.",
            "O administrador vê a faixa dos **robôs** (radar do CNJ, radar de e-mail, andamentos do CNJ, Meta...): verde funcionando, amarelo atenção, vermelho com erro. Clique para abrir a **Saúde do sistema**.",
            "Os cartões **Meu dia**, **Intimações**, **Jurídico**, **Captação**, **Dinheiro**, **Prêmio da Captação** e **Equipe** mostram os números de cada assunto. Cada número é um link: abre a planilha, a tela ou a lista certa (Ctrl+clique abre em outra aba). Cada pessoa só vê o cartão do que já pode ver no sistema.",
            "No Jurídico, **Parados há mais de 30/90 dias**, **Sem data de movimentação** e **Sem o resumo do agente** abrem a janela com a lista dos processos (clique no processo para abrir a ficha; [[Copiar números]] copia os números para mandar ao agente).",
            "**Passo a passo das teses**: para cada tese, quantos processos estão em cada passo do roteiro, quantos estão **parados** no mesmo passo há mais de [[Parados há 30 dias]], [[60]] ou [[90]] dias e com quem (no Jurídico, o responsável; na Captação, o captador). Escolha [[Jurídico]] ou [[Captação]] (no Jurídico contam só os ativos). Clique na tese, no passo, nos parados ou na pessoa para abrir a **planilha já filtrada**. O SAGA lembra a sua escolha. Só aparece para quem vê os processos.",
            "**Produtividade**: tarefas concluídas, intimações tratadas e processos movimentados por pessoa, nos [[Últimos 7 dias]] ou [[Últimos 30 dias]]. O administrador vê a equipe toda; cada colaborador vê a própria.",
            "**Mais números**, embaixo, começa **recolhido** (o Painel abre mais rápido): clique no título para abrir os gráficos e quadros de antes (período, equipe, processos por situação, distribuição por UF). Eles só são buscados quando você abre, e o SAGA lembra a sua escolha."
          ],
          img: "dashboard",
          marcas: ["Prazo fatal nos próximos 5 dias, Atrasados e Para hoje (clique em \"N tarefas\" para abrir a lista).", "Faixa dos robôs (só o administrador).", "Cartão de um assunto: cada número abre a lista certa.", "Produtividade: últimos 7 ou 30 dias.", "Mais números (recolhido): clique para abrir."],
          dicas: ["O número de Minhas Tarefas \"Próximos 5 dias\" também está no filtro Prazo da tela de tarefas."]
        },
        { id: "parceiros", titulo: "Parceiros (ANCREF, Sarmento e quem indica)",
          quando: "Para saber quantos clientes e processos vieram de cada parceiro e quantos fecharam.",
          passos: [
            "Abra **Processos > Parceiros**. Cada parceiro mostra clientes, processos, quantos estão na Captação, no Jurídico e quantos **fecharam** (documentação pedida, documentos em mãos ou Jurídico).",
            "[[Ver clientes]] abre os 30 mais recentes; clique no nome para abrir a ficha.",
            "Para ligar um cliente a um parceiro: na ficha, no topo do processo, clique em **Como chegou** e escolha o parceiro em \"De onde veio\".",
            "Só o administrador: [[+ Novo parceiro]], ✎ renomear, ▲▼ mudar a ordem e ✕ tirar da lista (o histórico fica; \"Tirados da lista\" mostra e [[Pôr na lista]] devolve)."
          ]
        },
        { id: "biblioteca", titulo: "Modelos: petições, timbrados e arquivos (e Treinamentos)",
          quando: "Para achar um modelo de petição, baixar um papel timbrado, guardar arquivos do escritório ou estudar os materiais da equipe.",
          passos: [
            "Abra **Gestão > Modelos**. A coluna da esquerda (**Pastas**) é uma árvore só, como o explorador de arquivos do computador: tudo fica dentro de **Arquivos**: **Petições** (as áreas do direito e as subpastas), **Contestações** (uma pasta por tese), **Papéis timbrados** e as pastas da antiga Biblioteca (Procurações, Planilhas, Treinamento, Outros). Nada se perdeu: só ficou tudo junto.",
            "Clique no nome de uma pasta para ver o que tem nela; a **setinha** ao lado abre e fecha as subpastas (o SAGA lembra o que ficou aberto neste computador). No alto do conteúdo, o caminho (por exemplo Arquivos › Petições › Direito Tributário) leva de volta a qualquer pasta. Clicando em **Arquivos** aparecem todas as pastas em cartões.",
            "A caixa **Buscar em modelos e arquivos**, no alto das pastas, procura em tudo de uma vez: modelos (título, área, subpasta, tipo de peça ou tese, mostrando a pasta de cada um), o texto das contestações e o nome dos arquivos. Apague o texto da busca para voltar à pasta onde estava. Modelo com o selo **A revisar** foi importado e ainda não foi conferido.",
            "No celular, as pastas ficam num botão no alto (mostra onde você está, ex.: Arquivos › Petições): toque para abrir a árvore, escolha a pasta e ela se fecha sozinha.",
            "Quem organiza os modelos (administrador ou quem tem a permissão de gerenciar modelos): [[+ Nova pasta aqui]], [[Renomear]], [[Mudar de lugar]] e, no modelo, [[Mover]] para outra pasta.",
            "**Treinamentos** (menu Comunicação): materiais, perguntas e respostas, roteiros de atendimento e fluxos de trabalho. Abra, estude e marque como concluído. O **treinamento do atendimento** está nas áreas Atendimento ANCREF, Atendimento Sarmento, Atendimento VMM e Agentes de IA (WhatsApp): cada objeção é uma pergunta com a resposta curta, a completa e a orientação interna; os materiais \"índice\" levam a cada parte por link. Os arquivos originais (Word e PDF) ficam em Modelos > Arquivos > Treinamento > Atendimento. O administrador exclui um treinamento pela lixeira do cartão (aparece ao passar o mouse) ou pelo botão [[Excluir]] dentro dele."
          ],
          img: "biblioteca",
          marcas: ["Busca única: modelos, contestações e arquivos.", "A árvore das pastas: tudo dentro de Arquivos (setinha abre e fecha).", "Petições, com as áreas e subpastas.", "Contestações (por tese), Papéis timbrados e as pastas da antiga Biblioteca.", "O caminho da pasta aberta (clique para voltar)."]
        },
        { id: "timbrados", titulo: "Gerar uma petição pelo modelo (timbrados)",
          quando: "Para fazer uma petição já no papel timbrado da Victor Morais Advocacia, da ANCREF ou da Sarmento, em Word ou em PDF, ou para baixar o papel timbrado em branco.",
          passos: [
            "Em **Modelos**, ache o modelo e clique em [[Gerar petição]].",
            "**De quem é a petição?** [[Cliente do Jurídico (puxa os dados da ficha)]]: busque por nome, CPF, código ou número; se escolher vários processos, sai uma petição para cada um, em fila. [[Cliente de fora (preencher aqui)]]: preencha à mão (nada é cadastrado no SAGA).",
            "Confira o **Papel timbrado** (o mesmo texto sai em qualquer um dos três; o da ANCREF só quando o Dr. Victor pede, e o SAGA pergunta antes) e, no da Victor Morais Advocacia, a **Versão**: [[Colorida (para enviar)]] ou [[Para imprimir (sem faixas)]].",
            "Preencha o que faltar. O que ficar em branco sai **destacado** e entre colchetes, por exemplo [Do direito], para completar depois no Word. A data em branco sai com a data de hoje.",
            "Para destacar um nome de pessoa ou órgão como no Padrão VMM (negrito, itálico e versalete), escreva dois asteriscos antes e dois depois do nome, sem espaço. Dois sublinhados antes e dois depois deixam o texto só em negrito.",
            "Clique em [[Baixar Word]] ou [[Baixar PDF]]. O arquivo é montado no seu computador; nada é enviado para fora.",
            "Em **Papéis timbrados** ficam os três papéis oficiais: [[Word em branco]], [[PDF em branco]] e, no da Victor Morais Advocacia, [[Word para impressão]]. Só o administrador: [[Trocar timbrado]] guarda os arquivos novos de um timbrado (o antigo continua guardado)."
          ],
          img: "biblioteca_timbrados",
          marcas: ["Modelos e timbrados.", "Escolher o escritório.", "Gerar a petição em Word ou PDF.", "O papel timbrado de cada escritório, com os botões para baixar em branco (e Trocar, só o administrador)."],
          dicas: ["No PDF da ANCREF e da Sarmento, a letra Segoe UI do Word é trocada por uma muito parecida (Open Sans). No Word baixado fica a letra original.", "Se aparecer um aviso vermelho dizendo que não foi possível gerar, mande a mensagem ao administrador: ela diz o que faltou."]
        },
        { id: "modelos_editor", titulo: "Criar, importar e editar modelos de petição",
          quando: "Para quem gerencia os modelos: trazer as petições do escritório para o SAGA e manter os modelos certos.",
          passos: [
            "[[+ Novo modelo]]: abre o **editor**, uma folha com um bloco por parágrafo. À esquerda de cada bloco escolha o **tipo** (endereçamento, autos, parágrafo, título, tópico, citação, pedidos, fecho, assinatura). [[+ Parágrafo no fim]] e [[+ Bloco no fim]] acrescentam; ▲ ▼ mudam a ordem; ✕ tira.",
            "**Campos**: o que muda em cada petição fica entre chaves, por exemplo {cliente}, {cpf}, {numero_processo}, {qualificacao}. Use [[Inserir]] ao lado do campo (entra onde está o cursor) ou crie um com [[+ Campo]].",
            "Escolha a área, a subpasta, a tese (ou deixe geral) e o tipo de peça. [[Baixar Word de teste]] mostra como sai no timbrado. Marque **Revisado** e clique em [[Salvar modelo]].",
            "[[Importar pasta de petições]]: arraste a pasta com as suas petições (separadas por áreas e subpastas) ou [[Escolher pasta]]. Cada Word vira um modelo: a 1ª pasta é a área e o resto do caminho é a subpasta. A leitura é feita no seu computador (os arquivos não sobem; só o texto vai para o SAGA). Número do processo, CPF, CNPJ, nome do cliente e qualificação já viram campos.",
            "Os importados entram como **A revisar**: abra cada um em [[Editar]], confira se sobrou algum dado de cliente no texto (nomes, valores, datas), troque por campos e marque **Revisado**. Word antigo (.doc) e Word com senha aparecem na lista com o motivo; o mesmo arquivo da mesma pasta não entra duas vezes.",
            "[[Tirar da lista]] (só o administrador): o modelo sai da lista; nada é apagado."
          ],
          img: "modelos_editor",
          marcas: ["Tipo de cada bloco.", "Campos: Inserir e + Campo.", "Título, tipo de peça, tese, área, subpasta e timbrado do modelo.", "Baixar Word de teste e Salvar modelo (marque Revisado antes)."],
          atencao: ["Modelo importado pode ter dado de cliente no meio do texto: só marque Revisado depois de conferir."]
        },
        { id: "calculos", titulo: "Modelos > Cálculos: todos os cálculos do PSS (com e sem ficha)",
          quando: "Para ver todos os cálculos do PSS num lugar só, ou fazer um cálculo de quem ainda não tem ficha (só quem faz cálculos; a Captação não usa).",
          passos: [
            "Abra **Modelos** e, na coluna Pastas, **Cálculos** (ou modelos ?aba=calculos). Aparecem os cálculos dos processos e os feitos aqui, sem ficha; cada pessoa vê os seus, o administrador vê todos.",
            "Filtre por **Todos**, **Vinculados** (ligados a um processo, com o selo rascunho ou conferido), **Sem ficha** e **Descartados**, ou busque pelo nome, código VMM, número do processo ou título.",
            "[[+ Novo cálculo]] abre a **mesma janela de 3 passos** da ficha: escreva um título e o nome, leia o requisitório e o espelho e confira. Os documentos lidos ficam guardados com o cálculo (lugar privado).",
            "No cálculo sem ficha: [[Abrir]], [[Vincular]] (escolha a ficha pela busca: o cálculo vira a **próxima versão** do cálculo do processo, como rascunho, e os documentos são **copiados** para Documentos probatórios do processo; o \"Conferi\" continua sendo feito no processo), [[Baixar]] (planilhas do cálculo em Excel ou PDF e o resumo interno) e [[Descartar]] (só tira da lista; volta por [[Recuperar]] em Descartados).",
            "No cálculo de processo: [[Abrir]] (a janela do cálculo) e [[Ficha ↗]].",
            "**Calculadoras tributárias**, no alto da tela: [[Simples Nacional]] (DAS do mês, Fator R e as tabelas de 2027) e [[CBS e IBS]] (quanto a empresa paga em 2027, comparação com o PIS e a Cofins e a transição até 2033). O que for digitado **não é gravado no SAGA**: use [[Copiar]] para levar o resumo. São estimativas, confira com a contabilidade."
          ],
          img: "modelos_calculos",
          marcas: ["Todos, Vinculados, Sem ficha e Descartados.", "+ Novo cálculo (sem ficha).", "Cálculo de um processo: selo, código, número, versão e valor a restituir.", "Sem ficha: Abrir, Vincular, Baixar e Descartar.", "Calculadoras tributárias: Simples Nacional e CBS e IBS."],
          dicas: ["[[Apagar]] de vez (nos Descartados) só o administrador.", "CPF não vai no título nem no nome do cálculo sem ficha."]
        },
        { id: "config", titulo: "Configurações do escritório e listas de opções",
          quando: "Quando o administrador precisa mudar uma opção de menu, uma área do direito ou um dado do escritório.",
          passos: [
            "**Configurações > Áreas e tipos de ação** e **Escritório** (só o administrador).",
            "Toda lista de opções (etiquetas, situações, etapas, categorias, fontes de busca, origens, respostas prontas) se cria, renomeia, reordena e remove na própria tela. Remover só desativa: o histórico fica.",
            "**SAGA no Claude**: toda a equipe pode ligar o SAGA no próprio Claude (ver o capítulo de Cartas, buscas, teses, perfis e PDF), com o próprio login (só vê e muda o que já pode; tudo vai para o Registro de atividades). O administrador tira a permissão de alguém no Painel de permissões > SAGA no Claude."
          ]
        },
        { id: "saude", titulo: "Saúde do sistema (só o administrador)",
          quando: "Para saber se os robôs e as automações do SAGA estão funcionando (radar de intimações, CNJ, Meta, relatórios, agentes, cópia de segurança).",
          passos: [
            "Abra **Configurações > Saúde do sistema** (ou clique na faixa dos robôs do Painel geral).",
            "Cada robô tem um cartão: **verde** funcionando, **amarelo** erro passageiro (o SAGA tenta de novo sozinho; mostra a última tentativa e a próxima), **vermelho** parado ou com erro que se repete (avisa o administrador no sino uma vez por dia), **cinza** ainda não rodou.",
            "O cartão diz o que falhou, o motivo (com o código), a última rodada e a próxima.",
            "Embaixo: **Erros recentes** (7 dias, com filtro por robô) e o quadro **Agendadores do banco** (última rodada, próxima e falhas).",
            "O cartão **Uso das agentes (tokens)** fica amarelo quando a coleta do uso está parada há mais de 3 horas ou o uso está perto do limite, e vermelho com a coleta parada há mais de 12 horas, o limite atingido ou erro (veja \"Uso das agentes\" no capítulo Para aprovar)."
          ],
          dicas: ["Erro nunca é escondido: se algo não funciona, aparece com o motivo, para poder consertar."]
        },
        { id: "armazenamento", titulo: "Armazenamento (só o administrador)",
          quando: "Para ver quanto espaço o banco e os arquivos do SAGA já ocupam.",
          passos: [
            "Abra **Configurações > Armazenamento**. Duas barras, como no iPhone: o **banco** (dados, por grupo de tabelas) e os **arquivos** (por tipo e por lugar, com a quantidade), cada uma com o espaço livre até o limite do plano.",
            "[[Atualizar agora]] lê de novo (com a aba aberta, lê sozinho a cada minuto).",
            "Os limites do plano ficam na mesma tela (o escritório está no plano **Pro**: 8 GB de banco e 100 GB de arquivos). Aviso colorido a 70% e 90%; acima de 80%, aviso no sino uma vez por dia."
          ]
        }
      ]
    },
    { id: "fluxogramas", titulo: "Fluxogramas", quem: "Todos (desenhar: administrador e quem tiver a permissão)",
      resumo: "Quadro para desenhar o passo a passo do escritório: abre como mapa mental na horizontal (ou no Desenho livre), guarda as versões, pode ter links para os treinamentos e sai em PNG ou PDF.",
      secoes: [
        { id: "lista", titulo: "Ver e procurar os fluxogramas",
          quando: "Para consultar como um trabalho do escritório é feito, passo a passo.",
          passos: [
            "Abra **Gestão > Fluxogramas**. Cada cartão mostra o desenho em miniatura, o nome, a tese (se houver) e se está **Publicado** ou em **Rascunho**.",
            "Procure pelo nome ou pela descrição (sem precisar de acento) e filtre por situação e por tese. [[Limpar filtros]] volta tudo; a tela lembra os filtros quando você volta a ela.",
            "Clique no cartão para abrir. Ctrl+clique abre numa aba nova.",
            "Todos veem os fluxogramas **publicados**. O rascunho só aparece para quem o criou e para o administrador."
          ],
          img: "fluxogramas_lista",
          dicas: ["No celular o fluxograma abre só para ver (arraste para andar e use dois dedos para aproximar)."]
        },
        { id: "mapa", titulo: "Mapa mental: ler, recolher e montar ramos",
          quando: "É o jeito padrão de ver e montar um fluxograma: o título fica no centro e os passos seguem para a direita.",
          passos: [
            "No alto do quadro escolha **Mapa mental** (padrão) ou **Desenho livre** (as caixas soltas, como antes). A escolha fica guardada; o desenho é o mesmo nos dois.",
            "Clique na bolinha com número no fim de um ramo para **recolher** ou **abrir** aquele ramo. [[Recolher tudo]] e [[Abrir tudo]] valem para o mapa inteiro.",
            "Para montar (quem pode editar): escolha uma caixa e aperte **Tab** para pôr uma caixa ligada a ela, ou **Enter** para pôr uma caixa ao lado, no mesmo ramo. Delete tira a caixa e os passos de dentro sobem para o ramo de cima.",
            "Arraste uma caixa até outra para mudar de ramo. Na seta que sai de uma decisão, escolha **Sim** ou **Não** no painel da direita.",
            "**Link na caixa**: no painel da direita, o campo **Link** aceita uma tela do SAGA (por exemplo, o endereço de um treinamento) ou um endereço https. A caixa ganha um **selo** no canto; clicar no selo abre o link em outra aba."
          ],
          dicas: [
            "Os fluxogramas de **atendimento e objeções** (ANCREF, Sarmento, VMM e agente de IA do WhatsApp) já trazem, em cada caixa, o selo que abre a resposta completa ou o trecho do manual em Treinamentos.",
            "No celular o mapa abre afastado, para caber; arraste para andar e use dois dedos para aproximar. Tocar na bolinha recolhe ou abre o ramo."
          ]
        },
        { id: "editor", titulo: "Desenhar e salvar um fluxograma",
          quando: "Para criar ou mudar um fluxograma (administrador e quem tem a permissão Fluxogramas > Editar).",
          passos: [
            "[[+ Novo fluxograma]]: comece em branco ou a partir de uma cópia de outro.",
            "Na barra de cima: **Caixa**, **Decisão** (losango), **Início/fim** e **Texto**. A forma entra no meio da tela; arraste para o lugar.",
            "Para ligar: passe o mouse na caixa, puxe uma das bolinhas até a outra caixa. A seta acompanha quando as caixas mudam de lugar. Na seta que sai de uma decisão, escolha **Sim** ou **Não** no painel da direita.",
            "Clique numa caixa para escrever o texto e trocar a cor no painel da direita. O canto de baixo muda o tamanho. Shift+clique escolhe várias; Shift+arrastar no fundo marca uma área.",
            "Roda do mouse aproxima e afasta; arrastar o fundo anda pelo quadro; [[Ajustar]] mostra o desenho inteiro.",
            "Atalhos: Ctrl+Z desfaz, Ctrl+Y refaz, Ctrl+C / Ctrl+V copia e cola, Ctrl+D duplica, Delete tira, setas movem (Shift: passos maiores), Ctrl+S salva.",
            "[[Salvar]] guarda uma versão nova; [[Publicar]] deixa o fluxograma à vista de todos. [[Versões]] mostra as anteriores e abre qualquer uma.",
            "[[Exportar]]: **Imagem PNG** baixa o desenho e **PDF** sai no papel do escritório. [[Voltar a rascunho]] tira da vista de todos sem apagar."
          ],
          img: "fluxogramas_editor",
          atencao: [
            "Se outra pessoa salvou o mesmo fluxograma depois que você abriu, o SAGA não deixa sobrescrever: abra de novo e refaça a mudança.",
            "Tirar um fluxograma da lista é só com o administrador, e nada se apaga: ele pode voltar."
          ]
        }
      ]
    }
  ],

  duvidas: [
    ["Fiz uma mudança e não aparece para mim.", "Aperte F5. Se não resolver, Ctrl+Shift+R (recarrega tudo)."],
    ["Não vejo uma tela ou um botão que o colega vê.", "É permissão. Peça ao administrador para liberar no Painel de permissões."],
    ["Errei uma informação.", "Edite. Colaborador não apaga; a edição fica registrada com o antes e o depois. Se precisar mesmo apagar, peça ao administrador."],
    ["Cadastrei o cliente duas vezes.", "Desde 11/11 o SAGA avisa antes de criar (janela \"Essa pessoa já tem ficha?\") e não aceita o mesmo CPF duas vezes. Se mesmo assim ficou repetido, avise o administrador: ele junta ou desativa o repetido."],
    ["Esqueci a senha.", "Na tela de entrada, clique em Esqueci a senha e siga o e-mail."],
    ["O SAGA me tirou do sistema.", "Ficou muito tempo parado ou está fora do horário/local liberado. Entre de novo; se não deixar, fale com o administrador."],
    ["Esqueci de bater o ponto.", "Faça a justificativa no Ponto, no mesmo dia, com o horário certo."],
    ["O cliente ligou e não sei quem é.", "Digite o telefone na busca do alto: o SAGA procura nos telefones, na Localização e nas anotações."],
    ["Chegou intimação de um processo que não está no SAGA.", "Ela fica em Fora do SAGA. Cadastre o processo (ou use Trazer para o SAGA em lote) e ela é ligada sozinha."],
    ["Vou gravar a tela para um treinamento.", "Ligue o modo privacidade (o olho no alto) antes de gravar."]
  ]
};
