# GymBody 2 — v68 (candidata)

- Base 66.0; chave localStorage mantida. A coleção desafiosGrupo é opcional e incluída na exportação JSON existente.
- Ficha do cliente: abrir por Início ou Clientes; confirmar seleção no plano, sessão e avaliação. Ginásio/casa identifica a modalidade no campo tipo; equipamento escolhido manualmente ou através do gerador existente.
- Voz: sessão livre, cliente selecionado, exercício existente; ditar ou escrever no formato indicado, rever e aplicar, guardar sessão. Testar nomes desconhecidos, valores inválidos, cancelamento e permissão do microfone. Reconhecimento nativo depende do navegador; alternativa teclado iOS.
- Desafios: criar 800 Agachamentos + 400 Búlgaros; dois participantes; registar 40 agachamentos e confirmar 760 em falta; registar contribuições de ambos; anular registo e confirmar recálculo; ultrapassar objetivo e confirmar zero em falta; fechar/reabrir; recarregar e verificar persistência; exportar e importar JSON.
- Testar regressão dos PDFs ilustrados, planos, agenda, histórico, pagamentos e backup. Não publicar sem validação do iPhone e dos testes de regressão.

## v68.1
- Cada contribuição gera histórico individual automaticamente, por exercício e cliente; uma sessão por desafio e participante. Reabrir, fechar, importar e recarregar não duplica. Anular no desafio corrige histórico e relatórios. Contribuições sem carga ou séries não inventam volume ou recordes. Exercício existente por nome exato ou singular/plural simples; caso não exista, cria-se na biblioteca (grupo Outro). Testar também falha de armazenamento e importação de desafio antigo.

## v68.2
- Seletor de grupo muscular e exercício a partir da biblioteca local, catálogo base e Atlas online opcional. Seleção por identificador, não por texto livre. Nome opcional (gerado pela data). Data, participantes, exercício e objetivo validados com mensagem específica. Linhas extra intocadas ignoradas; duplicados bloqueados. Testar no iPhone com modo escuro e sem internet.

- v68.2: botão Registar por voz destacado no Início, ficha pessoal e Sessões. O atalho seleciona cliente e abre a sessão livre; mantém sessão livre do mesmo cliente sem apagar séries. Testar revisão e gravação, alternância de cliente e acesso ao microfone iOS.

## v68.3 — notas rápidas
- Substitui reconhecimento de voz e parser por notas de texto livre por cliente. Ditado nativo do teclado iOS, sem interpretação obrigatória. Guardar várias notas, editar, eliminar individualmente ou todas. Registo oficial abre sessão manual com nota visível, só contabiliza após guardar; apagar nota não elimina sessão. Testar cópia/importação e isolamento dos clientes. Testar ditado do teclado num iPhone real.

## v68.4 — aniversários
- Verifica dia/mês de nascimento na data local ao abrir/retomar. Vários aniversários no mesmo popup, mensagem editável com primeiro nome e PT das Definições, contacto editável com +351 para números locais de nove dígitos, aceita +/00 e 34/351 completos. Abre WhatsApp com mensagem preparada; não envia automaticamente. Confirmação manual suprime apenas o aniversariante desse dia; Mais tarde mantém aviso no Início. Sem PT ou número válido não abre WhatsApp. 29/02 só na data exata. Testes automatizados não enviam mensagens reais. Validar abertura do WhatsApp no iPhone.

- v68.4: recupera edição dos dados pessoais na ficha (número, nome, nascimento, contacto, email, inscrição, notas administrativas). Mantém ID e campos adicionais, impede duplicação do número, confirma cancelamento, permite acrescentar dados em falta. Teste de aniversário após editar data e reabrir a app; confirmação de preservação de históricos, avaliações, notas, planos e pagamentos.

## v68.5 — relatórios profissionais
- Resumo mensal por exercício, soma de repetições de todas as séries, comparação com período anterior, cargas máxima/média/última, volume, tempo e contributos de grupo. Fonte: séries realizadas e registos manuais independentes, sem duplicação. Filtros de datas e exercício; mês em curso assinalado incompleto. Cargas decimais com vírgula e sincronização ao guardar. PDF vetorial comum de treino, evolução corporal (todos os indicadores existentes) e assiduidade; mantém logótipo, PT, paginação e planos ilustrados. Testes automatizados de valores, PDF, isolamento e regressões; inspeção visual no iPhone ainda necessária.
