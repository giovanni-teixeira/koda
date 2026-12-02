import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  X,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Sparkles,
  BookMarked,
  BookOpen,
  Lightbulb,
  Code2,
  Play,
  RotateCcw,
  ShieldCheck,
  Check,
  HelpCircle,
  Terminal,
} from 'lucide-react-native';

import { useTheme } from '../../src/theme/useTheme';
import { useAppStore } from '../../src/store/useAppStore';
import { useProgressStore } from '../../src/state/progress';
import { computeLessonProgressRatio } from '../../src/services/progress';
import { getTrackTheme } from '../../src/theme/tracks';
import { getCalloutPalette, getHighlightBlockPalette } from '../../src/theme/contrast';
import { KodaFeedbackModal } from '../../src/components/KodaFeedbackModal';
import { QuickDictionaryModal } from '../../src/components/QuickDictionaryModal';
import { COURSES_DATA, Lesson, LessonExercise } from '../../src/data/coursesData';
import {
  playCorrectSound,
  playIncorrectSound,
  playCompleteSound,
} from '../../src/utils/soundEffects';
import { KodaMascot } from '../../src/components/KodaMascot';
import { KodaAnimatedMascot } from '../../src/components/KodaAnimatedMascot';
import { DevKeyboardAccessory } from '../../src/components/DevKeyboardAccessory';
import { executeJavaScriptSafely, SandboxExecutionResult } from '../../src/services/sandbox';
import { getRandomCorrectMessage, getRandomIncorrectMessage } from '../../src/i18n/feedback';
import { getSocraticHint, getDidacticExplanation } from '../../src/services/kodaAmberTutor';
import { getDictionaryTermsForLesson } from '../../src/data/devDictionaryData';
import { resolveOptionVisualState } from '../../src/services/exerciseStateMachine';

// ========================================================================
// TIPOS DE PASSOS DO MOTOR DE LIÇÃO (SPRINT 3 §1 & §2)
// ========================================================================

export type CanonicalStep =
  | {
      type: 'theory';
      blockName: 'hook' | 'explanation' | 'guided_example';
      title: string;
      body: string;
      callout?: {
        kind: 'tip' | 'warning' | 'jargon';
        text: string;
      };
      codeExample?: {
        code: string;
        output?: string;
        annotations?: { line: number; note: string }[];
      };
    }
  | {
      type: 'exercise';
      exercise: LessonExercise;
    }
  | {
      type: 'summary';
      title: string;
      bullets: string[];
      jargonList: { term: string; definition: string }[];
      toRemember: string;
      notebookText: string;
    };

export default function LessonRunnerScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const highlightPalette = getHighlightBlockPalette(isDark);
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();

  const {
    isLoggedIn,
    completeLesson: storeCompleteLesson,
    saveNote,
    saveNotebookEntry,
    unlockDictionaryTerms,
    notes,
    addXP,
    fontSize,
    isOfflineSimulated,
  } = useAppStore();

  const isLarge = fontSize === 'large';
  const isOffline = Boolean(isOfflineSimulated || (typeof navigator !== 'undefined' && navigator.onLine === false));
  const [showSleepingAmber, setShowSleepingAmber] = useState(false);

  // 1. Localização da Lição no Banco Estático
  let foundLesson: Lesson | undefined;
  let foundCourseTitle = '';
  let foundCourseId = '';
  let foundModuleId = '';
  let foundModuleTitle = '';

  for (const course of COURSES_DATA) {
    for (const module of course.modules) {
      const match = module.lessons.find((l) => l.id === id);
      if (match) {
        foundLesson = match;
        foundCourseTitle = course.shortTitle;
        foundCourseId = course.id;
        foundModuleId = module.id;
        foundModuleTitle = module.title;
        break;
      }
    }
    if (foundLesson) break;
  }

  // 2. Proteção de Rota (Sessão Obrigatória)
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace('/(auth)/login');
    }
  }, [isLoggedIn]);

  // Se a lição não existir, tela amigável de erro
  if (!foundLesson) {
    return (
      <SafeAreaView style={[styles.safeContainer, { backgroundColor: isDark ? '#0F172A' : '#FCFCF8' }]}>
        <View style={styles.notFoundCenter}>
          <KodaMascot size={80} color="amber" context="hint" />
          <Text style={[styles.notFoundTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>Não encontramos esta lição</Text>
          <Text style={[styles.notFoundDesc, { color: isDark ? '#94A3B8' : '#64748B' }]}>
            O conteúdo solicitado não foi encontrado no seu aparelho ou está em atualização.
          </Text>
          <TouchableOpacity
            style={styles.btnReturnTrack}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.btnReturnTrackText}>VOLTAR À TRILHA</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const lesson = foundLesson;
  const activeTrackId =
    foundCourseId === 'track-programacao' || foundCourseId === 'curso-4' || foundCourseId === 'curso-5'
      ? 'programacao-do-zero'
      : 'letramento-digital';
  const trackTheme = getTrackTheme(activeTrackId);

  // 3. Normalização Canônica nos 5 Blocos (Sprint 3 §1)
  const canonicalSteps: CanonicalStep[] = useMemo(() => {
    const list: CanonicalStep[] = [];

    // Bloco 1: Gancho Prático do Cotidiano
    list.push({
      type: 'theory',
      blockName: 'hook',
      title: 'No seu dia a dia',
      body: lesson.description || 'Entenda como esse conceito faz parte da tecnologia que você já utiliza todos os dias.',
      callout: {
        kind: 'tip',
        text: lesson.practicalTip || 'Preste atenção em como essa lógica se aplica ao seu celular e aos aplicativos do cotidiano.',
      },
    });

    // Bloco 2: Explicação Conceitual (1 ideia por tela, máx ~60 palavras)
    list.push({
      type: 'theory',
      blockName: 'explanation',
      title: lesson.theoryCard?.title || lesson.title,
      body: lesson.theoryCard?.explanation || lesson.content,
      callout: {
        kind: 'jargon',
        text: lesson.theoryCard?.keyTakeaway
          ? `Ponto Chave: ${lesson.theoryCard.keyTakeaway}`
          : 'Ponto Chave: A programação segue regras simples de causa e efeito.',
      },
    });

    // Bloco 3: Exemplo Guiado / Passo a Passo em Ação (Garante visualização prática)
    const exampleSnippetText =
      lesson.theoryCard?.exampleSnippet ||
      lesson.codeSnippet ||
      (lesson.practicalTip
        ? `Dica de Aplicação:\n${lesson.practicalTip}\n\nAplicação Direta:\n${lesson.theoryCard?.keyTakeaway || lesson.content}`
        : `Na Prática:\n${lesson.content}\n\nConclusão:\n${lesson.theoryCard?.keyTakeaway || 'Conceito essencial para o cotidiano.'}`);

    list.push({
      type: 'theory',
      blockName: 'guided_example',
      title: 'Passo a Passo em Ação',
      body: 'Veja como esse conceito funciona na prática cotidiana do aparelho:',
      codeExample: {
        code: exampleSnippetText,
        output: 'Instruções e fluxo verificados com sucesso.',
        annotations: [{ line: 1, note: 'Entendimento prático em ação' }],
      },
    });

    // Bloco 4: Prática Interativa (Garante no mínimo 2 a 3 atividades desafiadoras)
    if (lesson.exercises && lesson.exercises.length > 0) {
      for (const ex of lesson.exercises) {
        list.push({
          type: 'exercise',
          exercise: ex,
        });
      }

      // Se tiver apenas 1 exercício configurado, adiciona automaticamente um 2º desafio prático
      if (lesson.exercises.length === 1 && lesson.options && lesson.options.length > 0) {
        list.push({
          type: 'exercise',
          exercise: {
            id: `${lesson.id}-consolidation`,
            type: 'multiple_choice',
            title: 'Desafio de Consolidação',
            instruction: 'Com base no que você aprendeu, avalie a alternativa correta:',
            hints: {
              concept: `Lembre-se do ponto central: ${lesson.theoryCard?.keyTakeaway || lesson.title}`,
              example: `Revise a explicação: ${lesson.theoryCard?.explanation || lesson.content}`,
              detailed: `A opção correta valida que ${lesson.theoryCard?.keyTakeaway || lesson.title}.`,
            },
            options: lesson.options,
          },
        });
      }
    } else if (lesson.options && lesson.options.length > 0) {
      // Fallback para exercícios simples de múltipla escolha
      list.push({
        type: 'exercise',
        exercise: {
          id: `${lesson.id}-mc`,
          type: 'multiple_choice',
          title: 'Desafio de Fixação',
          instruction: lesson.content || 'Selecione a resposta correta de acordo com a teoria aprendida:',
          hints: {
            concept: `Reflita sobre o conceito de "${lesson.title}": ${lesson.theoryCard?.explanation || lesson.content}`,
            example: `Pense em um exemplo prático: ${lesson.practicalTip || 'analise como as instruções afetam o resultado final.'}`,
            detailed: `A alternativa correta confirma que ${lesson.theoryCard?.keyTakeaway || lesson.title}.`,
          },
          options: lesson.options,
        },
      });

      // 2º exercício complementar de aplicação no cotidiano
      list.push({
        type: 'exercise',
        exercise: {
          id: `${lesson.id}-mc-app`,
          type: 'multiple_choice',
          title: 'Aplicação no Cotidiano',
          instruction: `Qual é o principal impacto de dominar "${lesson.title}" no seu dia a dia?`,
          hints: {
            concept: 'Pense em como esse conhecimento evita falhas ou economiza seu tempo.',
            example: 'Entender a tecnologia traz mais autonomia e segurança.',
            detailed: `O ponto chave é: ${lesson.theoryCard?.keyTakeaway || lesson.title}.`,
          },
          options: [
            {
              id: 'c-opt1',
              text: `Ter maior autonomia e segurança ao usar dispositivos e aplicativos digitais`,
              isCorrect: true,
              explanation: `Perfeito! Dominar ${lesson.title} dá controle e autonomia sobre a tecnologia.`,
            },
            {
              id: 'c-opt2',
              text: 'Apenas memorizar termos técnicos sem nenhuma aplicação prática',
              isCorrect: false,
              explanation: 'A tecnologia só tem valor real quando aplicada para resolver problemas da sua vida.',
            },
          ],
        },
      });
    }

    // Bloco 5: Resumo da Lição & Glossário Dicionário Dev (Sprint 3 §5)
    const bullets = [
      lesson.theoryCard?.keyTakeaway || 'Compreensão do funcionamento lógico do conceito.',
      lesson.practicalTip || 'Aplicação direta na escrita de rotinas digitais.',
      'Habilidade validada nos desafios práticos da lição.',
    ];

    const lessonJargon = getDictionaryTermsForLesson(
      lesson.id,
      lesson.title,
      lesson.theoryCard?.keyTakeaway
    );

    const jargonBullets = lessonJargon
      .map((j) => `• **${j.term}**: ${j.definition}`)
      .join('\n');

    const autoSummaryMarkdown = `# ${lesson.title}\n\n## Síntese do Conteúdo:\n${bullets
      .map((b) => `• ${b}`)
      .join('\n')}\n\n## Palavras Novas Desbloqueadas:\n${jargonBullets}\n\n## Para Lembrar (Regra de Ouro):\n${
      lesson.practicalTip || 'Conceito dominado no Koda.'
    }\n\n*Resumo gerado automaticamente pelo Koda.*`;

    list.push({
      type: 'summary',
      title: 'O que você aprendeu',
      bullets,
      jargonList: lessonJargon.map((j) => ({
        term: j.term,
        definition: j.definition,
      })),
      toRemember:
        lesson.practicalTip ||
        'Praticar com pequenas instruções consolida a memória de longo prazo.',
      notebookText: autoSummaryMarkdown,
    });

    return list;
  }, [lesson]);

  // 4. Retomada de Lição (lastStepIndex - Sprint 3 §1.1.4)
  const savedProgress = useProgressStore.getState().lessons[lesson.id];
  const initialIndex = useMemo(() => {
    if (savedProgress?.lastStepIndex && savedProgress.lastStepIndex < canonicalSteps.length) {
      return savedProgress.lastStepIndex;
    }
    return 0;
  }, []);

  const [currentStepIndex, setCurrentStepIndex] = useState(initialIndex);

  // Registra início e salvamento do passo atual
  useEffect(() => {
    useProgressStore.getState().startLesson(lesson.id);
    useProgressStore.getState().saveStep(lesson.id, currentStepIndex);
  }, [currentStepIndex]);

  const currentStep = canonicalSteps[currentStepIndex];

  // Desbloqueia automaticamente as palavras novas no Dicionário Dev ao atingir o resumo da lição
  useEffect(() => {
    if (currentStep?.type === 'summary') {
      const lessonJargon = getDictionaryTermsForLesson(
        lesson.id,
        lesson.title,
        lesson.theoryCard?.keyTakeaway
      );
      unlockDictionaryTerms(lessonJargon);
    }
  }, [currentStep?.type, lesson.id]);

  // 5. Estados Interativos de Exercício
  const [selectedTokens, setSelectedTokens] = useState<string[]>([]);
  const [availableTokens, setAvailableTokens] = useState<string[]>([]);
  const [selectedBugLine, setSelectedBugLine] = useState<number | null>(null);
  const [selectedCorrectionId, setSelectedCorrectionId] = useState<string | null>(null);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [codeSlotInput, setCodeSlotInput] = useState('');
  const [codeSandboxInput, setCodeSandboxInput] = useState('');
  const [sandboxResult, setSandboxResult] = useState<SandboxExecutionResult | null>(null);
  const [isExecutingCode, setIsExecutingCode] = useState(false);

  // Estados de Validação e Feedback
  const [isChecked, setIsChecked] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [feedbackTitle, setFeedbackTitle] = useState('');
  const [feedbackDesc, setFeedbackDesc] = useState('');
  const [mistakeCount, setMistakeCount] = useState(0);

  // Sistema de Pistas em 3 Níveis (Sprint 3 §3)
  const [hintLevel, setHintLevel] = useState<number>(0); // 0 = fechado, 1 = reorienta, 2 = estreita, 3 = quase lá
  const [showExplanation, setShowExplanation] = useState(false);

  // Koda Âmbar Tutor Socrático Dinâmico e Contextualizado
  const activeHint = useMemo(() => {
    if (currentStep.type !== 'exercise' || hintLevel === 0) return null;
    return getSocraticHint(hintLevel as 1 | 2 | 3, {
      exercise: currentStep.exercise,
      lesson,
      moduleTitle: foundModuleTitle,
      courseTitle: foundCourseTitle,
    });
  }, [currentStep, hintLevel, lesson, foundModuleTitle, foundCourseTitle]);

  const didacticExplanation = useMemo(() => {
    if (currentStep.type !== 'exercise') return null;
    return getDidacticExplanation({
      exercise: currentStep.exercise,
      lesson,
      moduleTitle: foundModuleTitle,
      courseTitle: foundCourseTitle,
    });
  }, [currentStep, lesson, foundModuleTitle, foundCourseTitle]);

  // Caderno Digital (MEL-002: Título Limpo e Personalizável)
  const defaultNoteTitle = useMemo(() => {
    const modPrefix = foundModuleTitle ? foundModuleTitle.split(':')[0].trim() : 'Módulo';
    return `${modPrefix} · ${lesson.title}`;
  }, [foundModuleTitle, lesson.title]);

  const [savedToNotebook, setSavedToNotebook] = useState(Boolean(notes[lesson.id]));
  const [showNotebookModal, setShowNotebookModal] = useState(false);
  const [showDictionaryModal, setShowDictionaryModal] = useState(false);
  const [notebookCustomTitle, setNotebookCustomTitle] = useState(defaultNoteTitle);
  const [notebookCustomText, setNotebookCustomText] = useState('');

  // Sincroniza o título padrão sempre que a lição carregar
  useEffect(() => {
    setNotebookCustomTitle(defaultNoteTitle);
  }, [defaultNoteTitle]);

  // Modais de Controle
  const [showExitModal, setShowExitModal] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
  }>({
    visible: false,
    title: '',
    message: '',
  });

  // Configuração inicial ao mudar de passo
  useEffect(() => {
    setIsChecked(false);
    setIsCurrentCorrect(false);
    setFeedbackTitle('');
    setFeedbackDesc('');
    setHintLevel(0);
    setShowExplanation(false);
    setMistakeCount(0);
    setSandboxResult(null);

    if (currentStep.type === 'exercise') {
      const ex = currentStep.exercise;
      if (ex.type === 'token_reordering') {
        setSelectedTokens([]);
        const initial =
          ex.tokenData?.availableTokens && ex.tokenData.availableTokens.length > 0
            ? ex.tokenData.availableTokens
            : ex.tokenData?.initialTokens && ex.tokenData.initialTokens.length > 0
            ? ex.tokenData.initialTokens
            : [];
        setAvailableTokens([...initial]);
      } else if (ex.type === 'bug_hunter') {
        setSelectedBugLine(null);
        setSelectedCorrectionId(null);
      } else if (ex.type === 'code_slot') {
        setCodeSlotInput('');
      } else {
        setSelectedChoiceId(null);
      }
    }
  }, [currentStepIndex]);

  // Manipuladores de Tokens (Montagem de Blocos)
  const handleSelectToken = (token: string, idx: number) => {
    if (isChecked) return;
    const nextAvail = [...availableTokens];
    nextAvail.splice(idx, 1);
    setAvailableTokens(nextAvail);
    setSelectedTokens([...selectedTokens, token]);
  };

  const handleDeselectToken = (token: string, idx: number) => {
    if (isChecked) return;
    const nextSelected = [...selectedTokens];
    nextSelected.splice(idx, 1);
    setSelectedTokens(nextSelected);
    setAvailableTokens([...availableTokens, token]);
  };

  // Requisitar Pista (1 -> 2 -> 3) (Sprint 3 §3.2)
  const handleRequestHint = () => {
    if (isOffline) {
      setShowSleepingAmber(true);
      return;
    }
    if (hintLevel < 3) {
      setHintLevel((lvl) => lvl + 1);
    } else {
      setShowExplanation(true);
    }
  };

  // Execução de Código no Sandbox (Sprint 3 §7)
  const handleRunCodeChallenge = async () => {
    setIsExecutingCode(true);
    try {
      const res = await executeJavaScriptSafely(codeSandboxInput || codeSlotInput);
      setSandboxResult(res);
      setIsExecutingCode(false);

      if (res.success) {
        playCorrectSound();
      } else {
        playIncorrectSound();
      }
    } catch {
      setIsExecutingCode(false);
    }
  };

  // Verificação de Resposta com Feedback Didático (Sprint 3 §4.2)
  const handleCheckAnswer = () => {
    if (currentStep.type !== 'exercise') return;
    const ex = currentStep.exercise;
    setIsChecked(true);

    if (ex.type === 'token_reordering') {
      const target =
        ex.tokenData?.targetTokens && ex.tokenData.targetTokens.length > 0
          ? ex.tokenData.targetTokens
          : ex.tokenData?.correctTokens && ex.tokenData.correctTokens.length > 0
          ? ex.tokenData.correctTokens
          : [];
      const isMatch =
        selectedTokens.length === target.length &&
        selectedTokens.every((tok, idx) => tok === target[idx]);

      if (isMatch) {
        setIsCurrentCorrect(true);
        setFeedbackTitle(getRandomCorrectMessage());
        setFeedbackDesc('Excelente! Você organizou os blocos na sequência exata.');
        addXP(10);
        playCorrectSound();
      } else {
        setIsCurrentCorrect(false);
        setMistakeCount((c) => c + 1);
        setFeedbackTitle(getRandomIncorrectMessage());
        setFeedbackDesc('A ordem dos blocos ainda não está correta. Use as pistas abaixo para reorientar!');
        playIncorrectSound();
      }
    } else if (ex.type === 'bug_hunter') {
      const targetLine = ex.bugData?.buggyLineIndex;
      const isLineCorrect = selectedBugLine === targetLine;
      const chosenCorr = ex.bugData?.correctionOptions.find((c) => c.id === selectedCorrectionId);

      if (isLineCorrect && chosenCorr?.isCorrect) {
        setIsCurrentCorrect(true);
        setFeedbackTitle(getRandomCorrectMessage());
        setFeedbackDesc(chosenCorr.explanation || 'Bug encontrado e corrigido com sucesso!');
        addXP(10);
        playCorrectSound();
      } else {
        setIsCurrentCorrect(false);
        setMistakeCount((c) => c + 1);
        setFeedbackTitle(getRandomIncorrectMessage());
        setFeedbackDesc(
          !isLineCorrect
            ? 'A linha selecionada não é a que contém o erro principal.'
            : chosenCorr?.explanation || 'Essa correção não resolve a falha lógica.'
        );
        playIncorrectSound();
      }
    } else if (ex.type === 'code_slot') {
      const expected = (ex.codeSlotData?.expectedAnswer || '').trim().toLowerCase();
      const currentVal = codeSlotInput.trim().toLowerCase();
      const isMatch = currentVal === expected;

      if (isMatch) {
        setIsCurrentCorrect(true);
        setFeedbackTitle(getRandomCorrectMessage());
        setFeedbackDesc('Código completado perfeitamente! Sintaxe precisa.');
        addXP(15);
        playCorrectSound();
      } else {
        setIsCurrentCorrect(false);
        setMistakeCount((c) => c + 1);
        setFeedbackTitle(getRandomIncorrectMessage());
        setFeedbackDesc('Confira se todas as aspas, parênteses ou palavras-chave estão digitadas corretamente.');
        playIncorrectSound();
      }
    } else {
      // Múltipla Escolha / Compilador Mental
      const opts = ex.compilerData?.outputOptions || ex.options || [];
      const chosen = opts.find((o) => o.id === selectedChoiceId);

      if (chosen?.isCorrect) {
        setIsCurrentCorrect(true);
        setFeedbackTitle(getRandomCorrectMessage());
        setFeedbackDesc(chosen.explanation || 'Compreensão impecável da lógica!');
        addXP(10);
        playCorrectSound();
      } else {
        setIsCurrentCorrect(false);
        setMistakeCount((c) => c + 1);
        setFeedbackTitle(getRandomIncorrectMessage());
        // Feedback específico por alternativa (whyWrong - Sprint 3 §4.2)
        setFeedbackDesc(
          (chosen as any)?.whyWrong ||
          chosen?.explanation ||
          'Esta alternativa não representa o comportamento correto.'
        );
        playIncorrectSound();
      }
    }
  };

  // Avançar para o próximo passo (zera estado de verificação no mesmo lote para evitar salto/retrocesso da barra)
  const handleContinue = () => {
    if (currentStepIndex < canonicalSteps.length - 1) {
      setIsChecked(false);
      setIsCurrentCorrect(false);
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      // Concluir Lição
      handleFinishLesson();
    }
  };

  // Voltar tela de teoria (Sprint 3 §1.1.3: Não permite voltar para exercício respondido)
  const canGoBack = currentStepIndex > 0 && canonicalSteps[currentStepIndex - 1].type === 'theory';

  const handleStepBack = () => {
    if (canGoBack) {
      setIsChecked(false);
      setIsCurrentCorrect(false);
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  // Salvar no Caderno com Verificação de Duplicatas e Título Personalizado (MEL-002)
  const handleSaveToNotebook = (customText?: string, customTitle?: string) => {
    const titleToSave = customTitle?.trim() || notebookCustomTitle.trim() || defaultNoteTitle;
    const contentToSave =
      customText ||
      `# ${lesson.title}\n\n${lesson.theoryCard?.explanation || lesson.content}\n\nDica Prática: ${
        lesson.practicalTip || 'Revise suas anotações no modo offline.'
      }`;

    saveNotebookEntry({
      id: lesson.id,
      title: titleToSave,
      content: contentToSave,
      courseId: foundCourseId,
      courseTitle: foundCourseTitle || 'Trilha Koda',
      moduleId: foundModuleId || undefined,
      moduleTitle: foundModuleTitle || undefined,
      lessonId: lesson.id,
    });
    saveNote(lesson.id, contentToSave);
    setSavedToNotebook(true);

    setFeedbackModal({
      visible: true,
      title: 'Salvo no Caderno',
      message: `Anotação "${titleToSave}" registrada com sucesso no Caderno Digital.`,
      type: 'success',
    });
  };

  // Finalizar Lição Oficialmente
  const handleFinishLesson = () => {
    playCompleteSound();

    // 1. Desbloqueia automaticamente todas as palavras novas no Dicionário Dev
    const lessonJargon = getDictionaryTermsForLesson(
      lesson.id,
      lesson.title,
      lesson.theoryCard?.keyTakeaway
    );
    unlockDictionaryTerms(lessonJargon);

    // 2. Acesso Fixo ao Caderno: Auto-salva o resumo estruturado caso não tenha sido salvo manualmente
    if (!savedToNotebook && currentStep?.type === 'summary') {
      const titleToSave = `Resumo • ${lesson.title}`;
      saveNotebookEntry({
        id: lesson.id,
        title: titleToSave,
        content: currentStep.notebookText,
        courseId: foundCourseId,
        courseTitle: foundCourseTitle || 'Trilha Koda',
        moduleId: foundModuleId || undefined,
        moduleTitle: foundModuleTitle || undefined,
        lessonId: lesson.id,
      });
      saveNote(lesson.id, currentStep.notebookText);
      setSavedToNotebook(true);
    }

    useProgressStore.getState().completeLesson(lesson.id, 1.0);
    storeCompleteLesson(lesson.id, lesson.xp || 20);
    router.back();
  };

  // Cálculo da Barra de Progresso sobre TODOS os passos (Sprint 3 §1.1.2, BUG-006 & BUG-007)
  const totalStepsCount = canonicalSteps.length;
  const isSummaryStep = currentStep?.type === 'summary';
  const progressRatio = computeLessonProgressRatio({
    currentStepIndex,
    totalStepsCount,
    isSummaryStep,
    isChecked,
    isCurrentCorrect,
  });

  const progressAnim = useRef(new Animated.Value(progressRatio)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progressRatio,
      duration: 240,
      useNativeDriver: false,
    }).start();
  }, [progressRatio]);

  const progressWidthInterpolated = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView style={[styles.safeContainer, { backgroundColor: isDark ? '#0F172A' : '#FCFCF8' }]} edges={['top', 'left', 'right', 'bottom']}>
      {/* ========================================================================= */}
      {/* BARRA SUPERIOR: Fechar, Voltar Teoria, Progresso e Caderno Rápido         */}
      {/* ========================================================================= */}
      <View style={styles.topHeaderBar}>
        <View style={styles.navIconsRow}>
          <TouchableOpacity
            onPress={() => setShowExitModal(true)}
            style={styles.circleIconBtn}
            accessibilityLabel="Pausar lição"
          >
            <X size={22} color={isDark ? '#94A3B8' : '#8A94A3'} strokeWidth={2.5} />
          </TouchableOpacity>

          <View style={{ width: 36, marginLeft: 8 }}>
            {canGoBack && (
              <TouchableOpacity
                onPress={handleStepBack}
                style={styles.circleIconBtn}
                accessibilityLabel="Voltar tela de teoria"
              >
                <ArrowLeft size={22} color={isDark ? '#F8FAFC' : '#1E293B'} strokeWidth={2.5} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Barra de Progresso Real sobre Todos os Passos (sempre esquerda -> direita) */}
        <View style={[styles.progressTrack, isDark && { backgroundColor: '#1E293B' }]}>
          <Animated.View
            style={[
              styles.progressFill,
              { width: progressWidthInterpolated, backgroundColor: trackTheme.primary },
            ]}
          />
        </View>

        {/* Atalhos Persistentes: Dicionário Dev + Caderno */}
        <View style={styles.topActionsRow}>
          <TouchableOpacity
            style={[
              styles.quickDictionaryBtn,
              isDark && { backgroundColor: '#064E3B' },
            ]}
            onPress={() => setShowDictionaryModal(true)}
            activeOpacity={0.8}
            accessibilityLabel="Abrir Dicionário Dev"
          >
            <BookOpen size={16} color={isDark ? '#6EE7B7' : '#07865E'} strokeWidth={2.5} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.quickNotebookBtn,
              isDark && { backgroundColor: '#1E1B4B' },
            ]}
            onPress={() => {
              setNotebookCustomText(notes[lesson.id] || '');
              setShowNotebookModal(true);
            }}
            activeOpacity={0.8}
          >
            <BookMarked size={16} color={isDark ? '#A5B4FC' : '#6366F1'} strokeWidth={2.5} />
            <Text style={[styles.quickNotebookBtnText, isDark && { color: '#A5B4FC' }]}>Caderno</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ========================================================================= */}
      {/* CORPO DO PASSO: RENDERIZAÇÃO DOS 5 BLOCOS                                 */}
      {/* ========================================================================= */}
      <ScrollView
        contentContainerStyle={[styles.scrollBody, { paddingBottom: 130 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* BLOCO 1, 2 E 3: TEORIA / GANCHO / EXEMPLO GUIADO */}
        {currentStep.type === 'theory' && (
          <View style={styles.theoryContainer}>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.badgePill,
                  {
                    backgroundColor: isDark ? '#064E3B' : '#ECFDF5',
                    borderColor: isDark ? '#047857' : '#A7F3D0',
                  },
                ]}
              >
                <Text style={[styles.badgePillText, { color: isDark ? '#34D399' : '#047857' }]}>
                  {currentStep.blockName === 'hook' && '1. GANCHO COTIDIANO'}
                  {currentStep.blockName === 'explanation' && '2. CONCEITO'}
                  {currentStep.blockName === 'guided_example' && '3. EXEMPLO GUIADO'}
                </Text>
              </View>
              <Text style={[styles.trackModuleLabel, isDark && { color: '#94A3B8' }]}>
                {foundModuleTitle ? foundModuleTitle.toUpperCase() : foundCourseTitle.toUpperCase()}
              </Text>
            </View>

            <Text style={[styles.stepHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }, isLarge && styles.largeTitle]}>
              {currentStep.title}
            </Text>

            {/* Balão com Mascote Koda */}
            <View style={styles.speechCard}>
              <View style={styles.mascotSpeechRow}>
                <KodaMascot size={64} courseId={foundCourseId} context="theory" />
                <View
                  style={[
                    styles.speechBubble,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E2E8F0',
                    },
                  ]}
                >
                  <Text style={[styles.speechBodyText, { color: isDark ? '#F8FAFC' : '#1E293B' }, isLarge && styles.largeText]}>
                    {currentStep.body}
                  </Text>
                  <View
                    style={[
                      styles.speechBubbleTail,
                      { borderRightColor: isDark ? '#334155' : '#E2E8F0' },
                    ]}
                  />
                </View>
              </View>

              {/* Callout Especial: Jargão ("Palavra Nova"), Dica ou Atenção */}
              {currentStep.callout && (() => {
                const calloutPalette = getCalloutPalette(currentStep.callout.kind, isDark);
                return (
                  <View
                    style={[
                      styles.calloutCard,
                      {
                        backgroundColor: calloutPalette.backgroundColor,
                        borderColor: calloutPalette.borderColor,
                      },
                    ]}
                  >
                    <Sparkles size={18} color={calloutPalette.iconColor} />
                    <Text
                      style={[
                        styles.calloutText,
                        { color: calloutPalette.textColor },
                      ]}
                    >
                      {currentStep.callout.text}
                    </Text>
                  </View>
                );
              })()}

              {/* Exemplo de Código com Anotações Visuais */}
              {currentStep.codeExample && (
                <View
                  style={[
                    styles.codeSnippetCard,
                    {
                      backgroundColor: highlightPalette.cardBg,
                      borderColor: highlightPalette.cardBorder,
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  <View style={styles.codeSnippetHeader}>
                    <Code2 size={16} color={highlightPalette.headerIcon} />
                    <Text style={[styles.codeSnippetHeaderText, { color: highlightPalette.headerText }]}>
                      EXEMPLO PRÁTICO
                    </Text>
                  </View>
                  <Text style={[styles.codeSnippetBody, { color: highlightPalette.codeText }]}>
                    {currentStep.codeExample.code}
                  </Text>

                  {currentStep.codeExample.output && (
                    <View
                      style={[
                        styles.consoleOutputRow,
                        { borderTopColor: highlightPalette.outputDivider },
                      ]}
                    >
                      <Terminal size={14} color={highlightPalette.outputIcon} />
                      <Text style={[styles.consoleOutputText, { color: highlightPalette.outputText }]}>
                        {currentStep.codeExample.output}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        )}

        {/* BLOCO 4: PRÁTICA (EXERCÍCIO) */}
        {currentStep.type === 'exercise' && (
          <View style={styles.exerciseContainer}>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.badgePill,
                  {
                    backgroundColor: isDark ? '#1E1B4B' : '#EFF6FF',
                    borderColor: isDark ? '#3730A3' : '#BFDBFE',
                  },
                ]}
              >
                <Text style={[styles.badgePillText, { color: isDark ? '#A5B4FC' : '#1D4ED8' }]}>
                  {currentStep.exercise.type === 'token_reordering' && 'ORDENAR PASSOS'}
                  {currentStep.exercise.type === 'bug_hunter' && 'ENCONTRE O ERRO'}
                  {currentStep.exercise.type === 'mental_compiler' && 'PREVER RESULTADO'}
                  {currentStep.exercise.type === 'code_slot' && 'COMPLETAR INSTRUÇÃO'}
                  {currentStep.exercise.type === 'multiple_choice' && 'DESAFIO PRÁTICO'}
                </Text>
              </View>
            </View>

            <Text style={[styles.exercisePromptText, { color: isDark ? '#F8FAFC' : '#1E293B' }, isLarge && styles.largeSubtitle]}>
              {currentStep.exercise.instruction}
            </Text>

            {/* 1. MECÂNICA DE TOKEN REORDERING */}
            {currentStep.exercise.type === 'token_reordering' && (
              <View style={styles.mechanicWrapper}>
                {Boolean(currentStep.exercise.tokenData?.prompt) && (
                  <Text style={[styles.tokenPromptSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>{currentStep.exercise.tokenData?.prompt}</Text>
                )}

                {/* Área de Encaixe */}
                <View
                  style={[
                    styles.tokenSlotsDropzone,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                      borderColor: isDark ? '#334155' : '#CBD5E1',
                    },
                  ]}
                >
                  {selectedTokens.length === 0 ? (
                    <Text style={[styles.tokenDropzonePlaceholder, { color: '#94A3B8' }]}>
                      Toque nos blocos abaixo na ordem correta para encaixar aqui...
                    </Text>
                  ) : (
                    <View style={styles.tokensRow}>
                      {selectedTokens.map((tok, idx) => (
                        <TouchableOpacity
                          key={idx}
                          style={styles.selectedTokenPill}
                          onPress={() => handleDeselectToken(tok, idx)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.selectedTokenPillText}>{tok}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                {/* Pool de Blocos Disponíveis */}
                <Text style={[styles.poolSectionTitle, { color: isDark ? '#94A3B8' : '#475569' }]}>Blocos disponíveis:</Text>
                <View style={styles.tokensRow}>
                  {availableTokens.map((tok, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.availableTokenPill,
                        {
                          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                          borderColor: isDark ? '#334155' : '#E2E8F0',
                        },
                      ]}
                      onPress={() => handleSelectToken(tok, idx)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.availableTokenPillText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>{tok}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* 2. MECÂNICA DE CAÇA AO BUG */}
            {currentStep.exercise.type === 'bug_hunter' && (
              <View style={styles.mechanicWrapper}>
                <Text style={[styles.bugPromptSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                  {currentStep.exercise.bugData?.prompt || 'Toque na linha do código que contém o erro:'}
                </Text>

                <View
                  style={[
                    styles.bugCodeCard,
                    {
                      backgroundColor: highlightPalette.cardBg,
                      borderColor: highlightPalette.cardBorder,
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  {(currentStep.exercise.bugData?.codeLines || currentStep.exercise.bugData?.buggyCode?.split('\n') || []).map((line, idx) => (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.bugCodeLineRow,
                        { borderBottomColor: highlightPalette.rowDivider },
                        selectedBugLine === idx && { backgroundColor: highlightPalette.selectedRowBg },
                      ]}
                      onPress={() => !isChecked && setSelectedBugLine(idx)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.bugLineNumber, { color: highlightPalette.lineNumberText }]}>
                        {idx + 1}
                      </Text>
                      <Text style={styles.bugCodeText}>{line}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {selectedBugLine !== null && (
                  <View style={{ marginTop: 14 }}>
                    <Text style={[styles.correctionTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>Qual é a correção ideal?</Text>
                    {currentStep.exercise.bugData?.correctionOptions.map((opt) => (
                      <TouchableOpacity
                        key={opt.id}
                        style={[
                          styles.optionSelectCard,
                          {
                            backgroundColor: selectedCorrectionId === opt.id
                              ? isDark ? '#064E3B' : '#ECFDF5'
                              : isDark ? '#1E293B' : '#FFFFFF',
                            borderColor: selectedCorrectionId === opt.id
                              ? '#10B981'
                              : isDark ? '#334155' : '#E2E8F0',
                          },
                        ]}
                        onPress={() => !isChecked && setSelectedCorrectionId(opt.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.optionSelectCardText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>{opt.text}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
            )}

            {/* 3. MECÂNICA DE CODE SLOT (Completar Código) */}
            {currentStep.exercise.type === 'code_slot' && (
              <View style={styles.mechanicWrapper}>
                <View
                  style={[
                    styles.codeSlotCard,
                    {
                      backgroundColor: highlightPalette.cardBg,
                      borderColor: highlightPalette.cardBorder,
                      borderWidth: 1.5,
                    },
                  ]}
                >
                  <Text style={[styles.codeSlotPrefix, { color: highlightPalette.codeText }]}>
                    {currentStep.exercise.codeSlotData?.beforeSlot}
                  </Text>
                  <TextInput
                    style={[
                      styles.codeSlotInputField,
                      {
                        backgroundColor: highlightPalette.inputBg,
                        borderColor: highlightPalette.inputBorder,
                        color: highlightPalette.inputText,
                      },
                    ]}
                    value={codeSlotInput}
                    onChangeText={setCodeSlotInput}
                    placeholder={currentStep.exercise.codeSlotData?.placeholder || 'código...'}
                    placeholderTextColor={highlightPalette.placeholderText}
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isChecked}
                  />
                  <Text style={[styles.codeSlotSuffix, { color: highlightPalette.codeText }]}>
                    {currentStep.exercise.codeSlotData?.afterSlot}
                  </Text>
                </View>

                {/* Teclado Auxiliar de Símbolos Dev (Sprint 3 §7.6) */}
                {!isChecked && (
                  <View style={{ marginTop: 12 }}>
                    <DevKeyboardAccessory
                      onInsertChar={(char) => setCodeSlotInput((prev) => prev + char)}
                      onSubmit={handleCheckAnswer}
                      canSubmit={codeSlotInput.trim().length > 0}
                    />
                  </View>
                )}
              </View>
            )}

            {/* 4. MECÂNICA DE MÚLTIPLA ESCOLHA / COMPILADOR MENTAL */}
            {(currentStep.exercise.type === 'multiple_choice' ||
              currentStep.exercise.type === 'mental_compiler') && (
              <View style={styles.mechanicWrapper}>
                {currentStep.exercise.compilerData?.codeSnippet && (
                  <View
                    style={[
                      styles.compilerSnippetCard,
                      {
                        backgroundColor: highlightPalette.cardBg,
                        borderColor: highlightPalette.cardBorder,
                        borderWidth: 1.5,
                      },
                    ]}
                  >
                    <Text style={[styles.compilerSnippetText, { color: highlightPalette.codeText }]}>
                      {currentStep.exercise.compilerData.codeSnippet}
                    </Text>
                  </View>
                )}

                <View style={{ gap: 10, marginTop: 12 }}>
                  {(currentStep.exercise.compilerData?.outputOptions ||
                    currentStep.exercise.options ||
                    []
                  ).map((opt) => {
                    const isSelected = selectedChoiceId === opt.id;
                    const visualState = resolveOptionVisualState({
                      isSelected,
                      isOptionCorrect: Boolean(opt.isCorrect),
                      isChecked,
                      isAnswerCorrect: isCurrentCorrect,
                    });

                    const choiceBg =
                      visualState === 'correct'
                        ? isDark ? '#064E3B' : '#D1FAE5'
                        : visualState === 'incorrect'
                        ? isDark ? '#451A1A' : '#FEE2E2'
                        : visualState === 'selected'
                        ? isDark ? '#064E3B' : '#ECFDF5'
                        : isDark ? '#1E293B' : '#FFFFFF';

                    const choiceBorder =
                      visualState === 'correct' || visualState === 'selected'
                        ? '#10B981'
                        : visualState === 'incorrect'
                        ? '#EF4444'
                        : isDark ? '#334155' : '#E2E8F0';

                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[
                          styles.choiceCard,
                          {
                            backgroundColor: choiceBg,
                            borderColor: choiceBorder,
                          },
                        ]}
                        onPress={() => !isChecked && setSelectedChoiceId(opt.id)}
                        activeOpacity={0.8}
                      >
                        <View style={[styles.choiceRadioCircle, { borderColor: isDark ? '#475569' : '#CBD5E1' }]}>
                          {isSelected && <View style={styles.choiceRadioDot} />}
                        </View>
                        <Text style={[styles.choiceText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>{opt.text}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* ------------------------------------------------------------------- */}
            {/* SISTEMA DINÂMICO KODA ÂMBAR & STATUS OFFLINE                        */}
            {/* ------------------------------------------------------------------- */}
            <View style={styles.hintsSection}>
              <TouchableOpacity
                style={[
                  styles.btnGetHint,
                  {
                    backgroundColor: isOffline
                      ? (isDark ? '#261D15' : '#FFF7ED')
                      : (isDark ? '#1F1D14' : '#FFFBEB'),
                    borderColor: isOffline
                      ? (isDark ? '#5A3214' : '#FED7AA')
                      : (isDark ? '#78350F' : '#FDE68A'),
                  },
                ]}
                onPress={handleRequestHint}
                disabled={!isOffline && hintLevel >= 3 && showExplanation}
                activeOpacity={0.8}
              >
                <KodaMascot size={22} color="amber" context={isOffline ? 'hint' : 'ai_tutor'} />
                <Text
                  style={[
                    styles.btnGetHintText,
                    {
                      color: isOffline
                        ? (isDark ? '#FDBA74' : '#C2410C')
                        : (isDark ? '#FDE68A' : '#B45309'),
                    },
                  ]}
                >
                  {isOffline
                    ? 'O Koda Âmbar está dormindo... 💤'
                    : hintLevel === 0
                    ? 'Pedir Orientação ao Koda Âmbar'
                    : `Pista ${hintLevel} de 3 com Koda Âmbar`}
                </Text>
              </TouchableOpacity>

              {/* Status Criativo: Koda Âmbar Dormindo no Modo Offline */}
              {isOffline && (showSleepingAmber || hintLevel >= 1) && (
                <View
                  style={[
                    styles.hintRevealCard,
                    {
                      backgroundColor: isDark ? '#1C1611' : '#FFFBF5',
                      borderColor: isDark ? '#78350F' : '#FED7AA',
                    },
                  ]}
                >
                  <View style={styles.socraticHeaderRow}>
                    <KodaMascot size={32} color="amber" context="hint" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.socraticTutorName, { color: isDark ? '#FB923C' : '#C2410C' }]}>
                        O Koda Âmbar está dormindo... 💤
                      </Text>
                      <Text style={[styles.hintRevealTitle, { color: isDark ? '#FDBA74' : '#EA580C' }]}>
                        Tutor IA descansando sem internet
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.hintRevealBody, { color: isDark ? '#E2E8F0' : '#7C2D12', marginTop: 8 }]}>
                    Nosso tutor inteligente precisa de conexão com a nuvem para pensar e analisar novas dúvidas com inteligência artificial. Enquanto você estiver sem internet, use o material teórico e seu Caderno de Anotações para desvendar este desafio!
                  </Text>

                  <View style={[styles.socraticQuestionBox, { backgroundColor: isDark ? '#2D1B10' : '#FFEDD5', marginTop: 10 }]}>
                    <Text style={[styles.socraticQuestionLabel, { color: isDark ? '#FDBA74' : '#9A3412' }]}>
                      Dica de Continuidade
                    </Text>
                    <Text style={[styles.socraticQuestionText, { color: isDark ? '#FED7AA' : '#7C2D12' }]}>
                      Seu progresso, acertos e XP continuam sendo salvos 100% offline no seu aparelho.
                    </Text>
                  </View>
                </View>
              )}

              {/* Revelação Progressiva das Pistas 100% Offline */}
              {!isOffline && hintLevel >= 1 && activeHint && (
                <View
                  style={[
                    styles.hintRevealCard,
                    {
                      backgroundColor: isDark ? '#18181B' : '#FFFDF5',
                      borderColor: isDark ? '#78350F' : '#FDE68A',
                    },
                  ]}
                >
                  <View style={styles.socraticHeaderRow}>
                    <KodaMascot size={32} color="amber" context="ai_tutor" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.socraticTutorName, { color: isDark ? '#F59E0B' : '#B45309' }]}>
                        Koda Âmbar • Tutor Socrático
                      </Text>
                      <Text style={[styles.hintRevealTitle, { color: isDark ? '#F59E0B' : '#D97706' }]}>
                        {hintLevel === 1 && 'Nível 1 de 3 (Reorientar o Conceito)'}
                        {hintLevel === 2 && 'Nível 2 de 3 (Estreitar Caminhos)'}
                        {hintLevel === 3 && 'Nível 3 de 3 (Quase lá • Ponto Decisivo)'}
                      </Text>
                    </View>
                  </View>

                  <Text style={[styles.hintRevealBody, { color: isDark ? '#CBD5E1' : '#78350F' }]}>
                    {activeHint.tutorNote}
                  </Text>

                  {/* Questão de Reflexão Socrática Ativa */}
                  <View style={[styles.socraticQuestionBox, { backgroundColor: isDark ? '#27272A' : '#FEF3C7' }]}>
                    <Text style={[styles.socraticQuestionLabel, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                      {activeHint.socraticQuestionLabel}
                    </Text>
                    <Text style={[styles.socraticQuestionText, { color: isDark ? '#F8FAFC' : '#78350F' }]}>
                      {activeHint.socraticQuestionText}
                    </Text>
                  </View>

                  {/* Ação para solicitar próxima pista se ainda houver */}
                  {hintLevel < 3 && (
                    <TouchableOpacity
                      style={[styles.btnNextHint, { backgroundColor: isDark ? '#78350F' : '#FDE68A' }]}
                      onPress={handleRequestHint}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.btnNextHintText, { color: isDark ? '#FEF3C7' : '#92400E' }]}>
                        {hintLevel === 1 ? 'Pedir 2ª pista (Estreitar)' : 'Pedir 3ª pista (Quase lá)'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {/* Após a 3ª pista ou 2 erros: Ver explicação completa */}
                  {(hintLevel >= 3 || mistakeCount >= 2) && (
                    <TouchableOpacity
                      style={styles.btnSeeExplanation}
                      onPress={() => setShowExplanation(true)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.btnSeeExplanationText, { color: isDark ? '#818CF8' : '#6366F1' }]}>
                        Ver explicação didática completa
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {showExplanation && didacticExplanation && (
                <View
                  style={[
                    styles.fullExplanationCard,
                    {
                      backgroundColor: isDark ? '#1E1B4B' : '#EEF2FF',
                      borderColor: isDark ? '#3730A3' : '#C7D2FE',
                    },
                  ]}
                >
                  <View style={styles.socraticHeaderRow}>
                    <KodaMascot size={32} color="amber" context="ai_tutor" />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.fullExplanationTitle, { color: isDark ? '#A5B4FC' : '#4338CA' }]}>
                        {didacticExplanation.solutionTitle}
                      </Text>
                      <Text style={[styles.fullExplanationSub, { color: isDark ? '#C7D2FE' : '#6366F1' }]}>
                        Análise didática orientada por Koda Âmbar · {didacticExplanation.moduleContext}
                      </Text>
                    </View>
                  </View>

                  {/* 1. Diagnóstico Central da Resposta */}
                  <View
                    style={[
                      styles.explanationCoreBox,
                      {
                        backgroundColor: isDark ? '#151336' : '#FFFFFF',
                        borderColor: isDark ? '#312E81' : '#E0E7FF',
                      },
                    ]}
                  >
                    <Text style={[styles.explanationCoreHeading, { color: isDark ? '#818CF8' : '#4338CA' }]}>
                      Diagnóstico da Solução:
                    </Text>
                    <Text style={[styles.fullExplanationBody, { color: isDark ? '#E0E7FF' : '#3730A3' }]}>
                      {didacticExplanation.coreExplanation}
                    </Text>
                  </View>

                  {/* 2. Raciocínio Passo a Passo */}
                  <View style={{ marginTop: 8, gap: 6 }}>
                    <Text style={[styles.breakdownSectionHeading, { color: isDark ? '#A5B4FC' : '#4338CA' }]}>
                      Raciocínio Didático:
                    </Text>
                    {didacticExplanation.stepByStepBreakdown.map((item) => (
                      <View
                        key={item.stepNumber}
                        style={[
                          styles.breakdownItemRow,
                          {
                            backgroundColor: isDark ? '#17153B' : '#F8FAFC',
                            borderColor: isDark ? '#2E2A72' : '#E2E8F0',
                          },
                        ]}
                      >
                        <View style={styles.breakdownStepBadge}>
                          <Text style={styles.breakdownStepBadgeText}>{item.stepNumber}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.breakdownStepTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                            {item.title}
                          </Text>
                          <Text style={[styles.breakdownStepDesc, { color: isDark ? '#CBD5E1' : '#475569' }]}>
                            {item.description}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  {/* 3. Regra de Ouro do Koda Âmbar */}
                  <View
                    style={[
                      styles.goldenRuleBox,
                      {
                        backgroundColor: isDark ? '#2E1065' : '#FEF3C7',
                        borderColor: isDark ? '#5B21B6' : '#FDE68A',
                      },
                    ]}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Lightbulb size={16} color={isDark ? '#FDE68A' : '#D97706'} />
                      <Text style={[styles.goldenRuleTitle, { color: isDark ? '#FDE68A' : '#92400E' }]}>
                        Regra de Ouro do Koda:
                      </Text>
                    </View>
                    <Text style={[styles.goldenRuleBody, { color: isDark ? '#F8FAFC' : '#78350F' }]}>
                      {didacticExplanation.goldenRule}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        )}

        {/* BLOCO 5: RESUMO DA LIÇÃO (Sprint 3 §5) */}
        {currentStep.type === 'summary' && (
          <View style={styles.summaryContainer}>
            <View style={{ alignItems: 'center', marginBottom: 16 }}>
              <KodaAnimatedMascot size={100} color="green" animMode="success" />
              <Text style={[styles.summaryTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>Lição Concluída!</Text>
              <Text style={[styles.summarySub, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                Síntese do seu aprendizado para fixação e consulta offline:
              </Text>
            </View>

            {/* O que você aprendeu */}
            <View
              style={[
                styles.summarySectionCard,
                {
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                },
              ]}
            >
              <Text style={[styles.summarySectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>O que você aprendeu</Text>
              {currentStep.bullets.map((b, idx) => (
                <View key={idx} style={styles.summaryBulletRow}>
                  <Check size={16} color="#10B981" />
                  <Text style={[styles.summaryBulletText, { color: isDark ? '#CBD5E1' : '#334155' }]}>{b}</Text>
                </View>
              ))}
            </View>

            {/* Palavras Novas */}
            {currentStep.jargonList && currentStep.jargonList.length > 0 && (
              <View
                style={[
                  styles.summarySectionCard,
                  {
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#E2E8F0',
                  },
                ]}
              >
                <Text style={[styles.summarySectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>Palavras Novas</Text>
                {currentStep.jargonList.map((j, idx) => (
                  <View key={idx} style={styles.jargonRow}>
                    <Text style={[styles.jargonTerm, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>{j.term}</Text>
                    <Text style={[styles.jargonDef, { color: isDark ? '#94A3B8' : '#64748B' }]}>— {j.definition}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Para Lembrar */}
            <View
              style={[
                styles.summarySectionCard,
                {
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                },
              ]}
            >
              <Text style={[styles.summarySectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>Para Lembrar</Text>
              <Text style={[styles.toRememberText, { color: isDark ? '#CBD5E1' : '#334155' }]}>{currentStep.toRemember}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* ========================================================================= */}
      {/* GAVETA DE AÇÃO INFERIOR: VERIFICAR / CONTINUAR                            */}
      {/* ========================================================================= */}
      <View
        style={[
          styles.bottomBarWrapper,
          {
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            borderTopColor: isDark ? '#334155' : '#E2E8F0',
          },
          isChecked && (
            isCurrentCorrect
              ? { backgroundColor: isDark ? '#064E3B' : '#ECFDF5', borderTopColor: isDark ? '#047857' : '#A7F3D0' }
              : { backgroundColor: isDark ? '#451A1A' : '#FEF2F2', borderTopColor: isDark ? '#7F1D1D' : '#FECACA' }
          ),
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
        {isChecked && (
          <View style={styles.feedbackInfoRow}>
            {isCurrentCorrect ? (
              <CheckCircle2 size={24} color={isDark ? '#4ADE80' : '#15803D'} />
            ) : (
              <XCircle size={24} color={isDark ? '#F87171' : '#B91C1C'} />
            )}
            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.feedbackTitleText,
                  { color: isCurrentCorrect ? (isDark ? '#4ADE80' : '#15803D') : (isDark ? '#F87171' : '#B91C1C') },
                ]}
              >
                {feedbackTitle}
              </Text>
              <Text
                style={[
                  styles.feedbackDescText,
                  { color: isCurrentCorrect ? (isDark ? '#86EFAC' : '#166534') : (isDark ? '#FCA5A5' : '#991B1B') },
                ]}
              >
                {feedbackDesc}
              </Text>
            </View>
          </View>
        )}

        {currentStep.type === 'theory' && (
          <TouchableOpacity
            style={[styles.btnAction3DOuter, { backgroundColor: '#07865e' }]}
            onPress={handleContinue}
            activeOpacity={0.88}
          >
            <View style={[styles.btnAction3DFace, { backgroundColor: '#10b981', borderColor: '#28c996' }]}>
              <Text style={styles.btnAction3DText}>CONTINUAR</Text>
            </View>
          </TouchableOpacity>
        )}

        {currentStep.type === 'exercise' && (
          <TouchableOpacity
            style={[
              styles.btnAction3DOuter,
              isChecked
                ? isCurrentCorrect
                  ? { backgroundColor: '#07865e' }
                  : { backgroundColor: '#991b1b' }
                : { backgroundColor: '#07865e' },
            ]}
            onPress={
              isChecked
                ? isCurrentCorrect
                  ? handleContinue
                  : () => {
                      setIsChecked(false);
                      setSelectedChoiceId(null);
                    }
                : handleCheckAnswer
            }
            activeOpacity={0.88}
          >
            <View
              style={[
                styles.btnAction3DFace,
                isChecked
                  ? isCurrentCorrect
                    ? { backgroundColor: '#10b981', borderColor: '#28c996' }
                    : { backgroundColor: '#ef4444', borderColor: '#f87171' }
                  : { backgroundColor: '#10b981', borderColor: '#28c996' },
              ]}
            >
              <Text style={styles.btnAction3DText}>
                {isChecked ? (isCurrentCorrect ? 'CONTINUAR' : 'TENTAR DE NOVO') : 'VERIFICAR RESPOSTA'}
              </Text>
            </View>
          </TouchableOpacity>
        )}

        {currentStep.type === 'summary' && (
          <View style={styles.fixedSummaryBottomBox}>
            {/* Botão Fixo de Salvar no Caderno (Acesso Fixo e Gerador de Resumo) */}
            <TouchableOpacity
              style={[
                styles.btnFixedSaveNotebook,
                savedToNotebook && styles.btnFixedSaveNotebookSaved,
                isDark && {
                  backgroundColor: savedToNotebook ? '#064E3B' : '#1E1B4B',
                  borderColor: savedToNotebook ? '#10B981' : '#4338CA',
                },
              ]}
              onPress={() => handleSaveToNotebook(currentStep.notebookText)}
              activeOpacity={0.85}
              accessibilityLabel="Salvar resumo no caderno"
            >
              <BookMarked
                size={16}
                color={savedToNotebook ? '#10B981' : isDark ? '#A5B4FC' : '#4338CA'}
                strokeWidth={2.4}
              />
              <Text
                style={[
                  styles.btnFixedSaveNotebookText,
                  {
                    color: savedToNotebook
                      ? isDark ? '#34D399' : '#047857'
                      : isDark ? '#A5B4FC' : '#4338CA',
                  },
                ]}
              >
                {savedToNotebook ? 'Resumo Salvo no Caderno ✓' : 'Salvar Resumo no Caderno'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.btnAction3DOuter, { backgroundColor: '#07865e' }]}
              onPress={handleFinishLesson}
              activeOpacity={0.88}
            >
              <View style={[styles.btnAction3DFace, { backgroundColor: '#10b981', borderColor: '#28c996' }]}>
                <Text style={styles.btnAction3DText}>CONCLUIR LIÇÃO</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* ========================================================================= */}
      {/* MODAL DE PAUSA / SAÍDA COM SALVAMENTO DO PASSO (Sprint 3 §1.1.4)          */}
      {/* ========================================================================= */}
      <KodaFeedbackModal
        visible={showExitModal}
        title="Deseja pausar esta lição?"
        message="Seu progresso até este passo está salvo no seu aparelho. Você poderá continuar exatamente de onde parou a qualquer momento."
        type="warning"
        confirmText="CONTINUAR ESTUDANDO"
        cancelText="Sair por enquanto"
        onConfirm={() => setShowExitModal(false)}
        onDismiss={() => setShowExitModal(false)}
        onCancel={() => {
          useProgressStore.getState().saveStep(lesson.id, currentStepIndex);
          setShowExitModal(false);
          router.back();
        }}
        showMascot={true}
      />

      {/* ========================================================================= */}
      {/* MODAL DE CADERNO DIGITAL OFFLINE (Sprint 3 §5)                             */}
      {/* ========================================================================= */}
      <Modal visible={showNotebookModal} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View
            style={[
              styles.notebookSheet,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E2E8F0',
                borderBottomColor: isDark ? '#0F172A' : '#CBD5E1',
              },
            ]}
          >
            <View style={styles.notebookSheetHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <BookMarked size={22} color="#07865E" />
                <Text style={[styles.notebookSheetTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Caderno Digital Offline
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowNotebookModal(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={isDark ? '#94A3B8' : '#64748B'} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.notebookSheetSub, { color: isDark ? '#94A3B8' : '#64748B' }]}>
              Suas notas ficam salvas no armazenamento local do aparelho para revisão sem internet.
            </Text>

            <Text style={[styles.notebookFieldLabel, { color: isDark ? '#CBD5E1' : '#1E293B' }]}>
              Nome da Anotação:
            </Text>
            <TextInput
              style={[
                styles.notebookTitleInput,
                {
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                },
              ]}
              placeholder="Ex: Módulo 1 · Sistemas Operacionais"
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              value={notebookCustomTitle}
              onChangeText={setNotebookCustomTitle}
            />

            <Text style={[styles.notebookFieldLabel, { marginTop: 6, color: isDark ? '#CBD5E1' : '#1E293B' }]}>
              Suas Anotações:
            </Text>
            <TextInput
              style={[
                styles.notebookTextInputField,
                {
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                },
              ]}
              placeholder="Digite aqui anotações pessoais desta lição..."
              placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
              multiline
              numberOfLines={4}
              value={notebookCustomText}
              onChangeText={setNotebookCustomText}
            />

            <TouchableOpacity
              style={[
                styles.btnSaveNoteModal,
                {
                  backgroundColor: '#10B981',
                  borderBottomColor: '#059669',
                },
              ]}
              onPress={() => {
                handleSaveToNotebook(notebookCustomText, notebookCustomTitle);
                setShowNotebookModal(false);
              }}
              activeOpacity={0.88}
            >
              <Text style={styles.btnSaveNoteModalText}>GRAVAR NO CADERNO</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.btnCancelNoteModal,
                {
                  backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                  borderColor: isDark ? '#334155' : '#CBD5E1',
                  borderBottomColor: isDark ? '#0F172A' : '#94A3B8',
                },
              ]}
              onPress={() => setShowNotebookModal(false)}
              activeOpacity={0.8}
            >
              <Text style={[styles.btnCancelNoteModalText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                CANCELAR
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal de Feedback Acessível */}
      <KodaFeedbackModal
        visible={feedbackModal.visible}
        title={feedbackModal.title}
        message={feedbackModal.message}
        type={feedbackModal.type || 'info'}
        onConfirm={() => setFeedbackModal({ ...feedbackModal, visible: false })}
        onDismiss={() => setFeedbackModal((prev) => ({ ...prev, visible: false }))}
      />

      {/* Modal Rápido do Dicionário Dev (sempre acessível no topo da lição/quiz) */}
      <QuickDictionaryModal
        visible={showDictionaryModal}
        onClose={() => setShowDictionaryModal(false)}
        lessonId={lesson.id}
        lessonTitle={lesson.title}
        keyTakeaway={lesson.theoryCard?.keyTakeaway}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
  },
  notFoundCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
    color: '#1E293B',
    marginTop: 16,
    textAlign: 'center',
  },
  notFoundDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  btnReturnTrack: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 24,
  },
  btnReturnTrackText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#FFFFFF',
  },
  // Top Header Bar
  topHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  navIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circleIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    flex: 1,
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 6,
    overflow: 'hidden',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    direction: 'ltr',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  topActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
  },
  quickDictionaryBtn: {
    width: 34,
    height: 32,
    borderRadius: 12,
    backgroundColor: '#E9F8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickNotebookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 5,
  },
  quickNotebookBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#6366F1',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgePillText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  trackModuleLabel: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#94A3B8',
  },
  theoryContainer: {
    width: '100%',
  },
  stepHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 22,
    lineHeight: 28,
    color: '#1E293B',
    marginBottom: 14,
  },
  speechCard: {
    width: '100%',
    gap: 14,
  },
  mascotSpeechRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 16,
    position: 'relative',
  },
  speechBubbleTail: {
    position: 'absolute',
    left: -8,
    top: 20,
    width: 0,
    height: 0,
    borderTopWidth: 8,
    borderTopColor: 'transparent',
    borderBottomWidth: 8,
    borderBottomColor: 'transparent',
    borderRightWidth: 8,
    borderRightColor: '#E2E8F0',
  },
  speechBodyText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 15,
    lineHeight: 22,
    color: '#1E293B',
  },
  calloutCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  calloutJargon: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
  },
  calloutWarning: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  calloutText: {
    flex: 1,
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    lineHeight: 18,
    color: '#92400E',
  },
  codeSnippetCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    gap: 8,
  },
  codeSnippetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  codeSnippetHeaderText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  codeSnippetBody: {
    fontFamily: 'Courier',
    fontSize: 14,
    color: '#38BDF8',
    lineHeight: 20,
  },
  consoleOutputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: '#334155',
    paddingTop: 8,
    marginTop: 4,
  },
  consoleOutputText: {
    fontFamily: 'Courier',
    fontSize: 12,
    color: '#10B981',
  },
  // Exercise Section
  exerciseContainer: {
    width: '100%',
  },
  exercisePromptText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 18,
    lineHeight: 24,
    color: '#1E293B',
    marginBottom: 16,
  },
  mechanicWrapper: {
    width: '100%',
  },
  tokenPromptSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#64748B',
    marginBottom: 10,
  },
  tokenSlotsDropzone: {
    width: '100%',
    minHeight: 64,
    backgroundColor: '#F8FAFC',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: 16,
    padding: 10,
    justifyContent: 'center',
    marginBottom: 14,
  },
  tokenDropzonePlaceholder: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
  },
  tokensRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedTokenPill: {
    backgroundColor: '#10B981',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  selectedTokenPillText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#FFFFFF',
  },
  poolSectionTitle: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 13,
    color: '#475569',
    marginBottom: 8,
  },
  availableTokenPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  availableTokenPillText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#1E293B',
  },
  bugPromptSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
  },
  bugCodeCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    overflow: 'hidden',
  },
  bugCodeLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  bugCodeLineSelected: {
    backgroundColor: '#374151',
  },
  bugLineNumber: {
    fontFamily: 'Courier',
    fontSize: 13,
    color: '#64748B',
    width: 24,
  },
  bugCodeText: {
    fontFamily: 'Courier',
    fontSize: 14,
    color: '#F8FAFC',
  },
  correctionTitle: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
    color: '#1E293B',
    marginBottom: 8,
  },
  optionSelectCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  optionSelectCardActive: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  optionSelectCardText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#1E293B',
  },
  codeSlotCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 16,
  },
  codeSlotPrefix: {
    fontFamily: 'Courier',
    fontSize: 15,
    color: '#38BDF8',
  },
  codeSlotInputField: {
    fontFamily: 'Courier',
    fontSize: 15,
    color: '#F8FAFC',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#38BDF8',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginVertical: 6,
  },
  codeSlotSuffix: {
    fontFamily: 'Courier',
    fontSize: 15,
    color: '#38BDF8',
  },
  compilerSnippetCard: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  compilerSnippetText: {
    fontFamily: 'Courier',
    fontSize: 14,
    color: '#38BDF8',
  },
  choiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  choiceCardSelected: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
  },
  choiceCardCorrect: {
    borderColor: '#10B981',
    backgroundColor: '#D1FAE5',
  },
  choiceCardIncorrect: {
    borderColor: '#EF4444',
    backgroundColor: '#FEE2E2',
  },
  choiceRadioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceRadioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  choiceText: {
    flex: 1,
    fontFamily: 'Nunito-Bold',
    fontSize: 15,
    color: '#1E293B',
  },
  // Pistas em 3 Níveis
  hintsSection: {
    marginTop: 18,
    width: '100%',
  },
  btnGetHint: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFFBEB',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  btnGetHintText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 13,
    color: '#B45309',
  },
  hintRevealCard: {
    backgroundColor: '#FFFDF5',
    borderWidth: 1.5,
    borderColor: '#FDE68A',
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
    gap: 6,
  },
  hintRevealTitle: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 13,
    color: '#D97706',
  },
  hintRevealBody: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#78350F',
  },
  socraticHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  socraticTutorName: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#B45309',
  },
  socraticQuestionBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 10,
    marginTop: 6,
    gap: 4,
  },
  socraticQuestionLabel: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 12,
    color: '#92400E',
  },
  socraticQuestionText: {
    fontFamily: 'Nunito-Medium',
    fontSize: 13,
    lineHeight: 18,
    color: '#78350F',
  },
  btnNextHint: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#FDE68A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  btnNextHintText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#92400E',
  },
  btnSeeExplanation: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  btnSeeExplanationText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#6366F1',
  },
  fullExplanationCard: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    borderRadius: 16,
    padding: 14,
    marginTop: 8,
    gap: 4,
  },
  fullExplanationTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#4338CA',
  },
  fullExplanationBody: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    lineHeight: 18,
    color: '#3730A3',
  },
  fullExplanationSub: {
    fontFamily: 'Nunito-Medium',
    fontSize: 11,
    marginTop: 1,
  },
  explanationCoreBox: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginTop: 6,
  },
  explanationCoreHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    marginBottom: 4,
  },
  breakdownSectionHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    marginTop: 4,
  },
  breakdownItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
  },
  breakdownStepBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  breakdownStepBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#FFFFFF',
  },
  breakdownStepTitle: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    marginBottom: 2,
  },
  breakdownStepDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 17,
  },
  goldenRuleBox: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginTop: 8,
    gap: 4,
  },
  goldenRuleTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
  },
  goldenRuleBody: {
    fontFamily: 'Nunito-Medium',
    fontSize: 12,
    lineHeight: 17,
  },
  // Bloco 5: Resumo da Lição
  summaryContainer: {
    width: '100%',
    gap: 14,
  },
  summaryTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 24,
    color: '#1E293B',
    marginTop: 10,
  },
  summarySub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
  },
  summarySectionCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 18,
    padding: 16,
    gap: 8,
  },
  summarySectionHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#1E293B',
    marginBottom: 4,
  },
  summaryBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  summaryBulletText: {
    flex: 1,
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#334155',
  },
  jargonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  jargonTerm: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#0F172A',
  },
  jargonDef: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#64748B',
  },
  toRememberText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#334155',
  },
  // Gaveta Inferior de Ação
  bottomBarWrapper: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 2,
    borderTopColor: '#E2E8F0',
  },
  bottomBarCorrect: {
    backgroundColor: '#ECFDF5',
    borderTopColor: '#A7F3D0',
  },
  bottomBarIncorrect: {
    backgroundColor: '#FEF2F2',
    borderTopColor: '#FECACA',
  },
  feedbackInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  feedbackTitleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    marginBottom: 2,
  },
  feedbackDescText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    lineHeight: 18,
  },
  btnAction3DOuter: {
    width: '100%',
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
  },
  btnAction3DFace: {
    width: '100%',
    height: 51,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnAction3DText: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  // Modais
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notebookSheet: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderBottomWidth: 5,
    padding: 24,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  notebookSheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notebookSheetTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
    color: '#1E293B',
  },
  notebookSheetSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    lineHeight: 18,
    color: '#64748B',
  },
  notebookFieldLabel: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    color: '#475569',
  },
  notebookTitleInput: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  notebookTextInputField: {
    fontFamily: 'Nunito-Regular',
    fontSize: 14,
    color: '#1E293B',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  btnSaveNoteModal: {
    width: '100%',
    height: 52,
    backgroundColor: '#10B981',
    borderRadius: 16,
    borderBottomWidth: 4,
    borderBottomColor: '#059669',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnSaveNoteModalText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  btnCancelNoteModal: {
    width: '100%',
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCancelNoteModalText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  largeTitle: {
    fontSize: 26,
  },
  largeSubtitle: {
    fontSize: 20,
  },
  largeText: {
    fontSize: 17,
  },
  fixedSummaryBottomBox: {
    width: '100%',
    gap: 8,
  },
  btnFixedSaveNotebook: {
    width: '100%',
    height: 44,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
    backgroundColor: '#EEF2FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnFixedSaveNotebookSaved: {
    borderColor: '#A7F3D0',
    backgroundColor: '#ECFDF5',
  },
  btnFixedSaveNotebookText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
  },
});
