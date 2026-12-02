/**
 * Koda Mobile - Textos Centralizados da Interface (Português do Brasil)
 * Regra: Zero strings em inglês na interface visível ao usuário.
 */

export const STRINGS = {
  appName: 'Koda',
  appTagline: 'Aprenda tecnologia e programação do zero',

  // Navegação Principal (Tabs)
  tabs: {
    tracks: 'Trilhas',
    notebook: 'Caderno',
    lab: 'Laboratório',
    profile: 'Perfil',
    practice: 'Prática Livre',
    leaderboard: 'Ranking',
  },

  // Trilhas e Cursos
  tracks: {
    title: 'Trilhas de Aprendizado',
    subtitle: 'Aprenda tecnologia do zero absoluto, 100% offline',
    activeTrack: 'TRILHA ATIVA',
    startHere: 'COMECE POR AQUI',
    levelZero: 'Do zero',
    estimatedTime: '5 a 10 min por lição',
    completed: 'Concluído',
    progress: 'Progresso',
    module: 'Módulo',
    lesson: 'Lição',
    lessons: 'lições',
    letramentoTitle: 'Letramento Digital',
    letramentoDesc: 'Computadores, internet, segurança e funcionamento do mundo digital.',
    programacaoTitle: 'Programação do Zero',
    programacaoDesc: 'Aprenda a pensar como programador e crie seus primeiros códigos.',
  },

  // Estados e Ações de Exercício (Sprint 2 §3)
  exercise: {
    check: 'Verificar',
    continue: 'Continuar',
    tryAgain: 'Tentar novamente',
    gotIt: 'Entendi',
    selectOption: 'Selecione uma resposta para verificar',
    correctTitle: 'Excelente! Você acertou.',
    incorrectTitle: 'Ainda não está certo.',
    theoryContinue: 'Continuar',
    hintButton: 'Me dê uma pista',
    hintTitle: 'Pista Didática',
    saveToNotebook: 'Salvar no Caderno',
    savedToNotebook: 'Salvo no Caderno!',
    completedLessonTitle: 'Lição Concluída!',
    completedLessonSubtitle: 'Você dominou este conceito e ganhou',
  },

  // Caderno de Anotações
  notebook: {
    title: 'Caderno de Anotações',
    emptyTitle: 'Seu caderno está vazio',
    emptySubtitle: 'As anotações e resumos das lições concluídas aparecerão aqui para revisão offline.',
    newNote: 'Nova Anotação',
    save: 'Salvar Anotação',
    delete: 'Excluir',
    search: 'Buscar anotações...',
  },

  // Laboratório de Código
  lab: {
    title: 'Laboratório de Código',
    subtitle: 'Escreva e execute JavaScript direto no seu aparelho',
    runCode: 'Executar Código',
    running: 'Executando...',
    clear: 'Limpar',
    reset: 'Restaurar',
    outputTitle: 'Saída do Código (Console):',
    emptyOutput: 'Toque em "Executar Código" para ver o resultado aqui.',
    editorPlaceholder: '// Digite seu código JavaScript aqui\nconsole.log("Olá, Koda!");',
    offlineNotice: 'Execução 100% segura e offline no próprio dispositivo.',
  },

  // Perfil e Configurações
  profile: {
    title: 'Perfil do Estudante',
    streak: 'Sequência',
    streakDays: 'dias seguidos',
    xp: 'XP',
    xpLabel: 'Pontos de Experiência',
    offlineBadge: '100% Offline',
    appInfoTitle: 'Sobre o Koda & Diagnóstico',
    appVersion: 'Versão do App',
    contentVersion: 'Versão do Conteúdo',
    reportProblem: 'Relatar Problema / Exportar Log',
    logout: 'Sair da Conta',
    logoutConfirmTitle: 'Sair da Conta',
    logoutConfirmMsg: 'Deseja realmente sair? Seus dados permanecerão salvos localmente no seu aparelho.',
  },

  // Onboarding para Novos Usuários (Sprint 2 §6.5)
  onboarding: {
    skip: 'Pular',
    next: 'Avançar',
    start: 'Começar Agora',
    steps: [
      {
        title: '100% Gratuito',
        description: 'Aprenda tecnologia e programação do zero absoluto, sem custos, taxas ou assinaturas escondidas.',
      },
      {
        title: 'Sem Internet',
        description: 'Tudo funciona 100% offline. Você pode estudar e programar até em Modo Avião sem gastar seus dados.',
      },
      {
        title: 'Lições Rápidas',
        description: 'Aulas interativas de 5 a 10 minutos, pensadas para você aprender um conceito por vez no seu ritmo.',
      },
    ],
  },

  // Mensagens e Diálogos de Sistema
  system: {
    errorBoundaryTitle: 'Algo inesperado aconteceu',
    errorBoundarySubtitle: 'Não se preocupe, seus dados estão seguros. Vamos voltar à tela inicial.',
    errorBoundaryButton: 'VOLTAR AO INÍCIO',
    lessonNotFoundTitle: 'Não conseguimos abrir esta lição',
    lessonNotFoundSubtitle: 'O conteúdo solicitado não foi encontrado no seu aparelho ou está em atualização.',
    backToTrack: 'VOLTAR À TRILHA',
  },
} as const;
