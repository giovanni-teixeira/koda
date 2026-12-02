import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Platform,
  Modal,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Terminal,
  BookCheck,
  Code2,
  Cloud,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  FileCode2,
  Maximize2,
  RotateCcw,
  Play,
  Lightbulb,
  CheckCircle,
  Plus,
  BookOpen,
  Trash2,
  Edit3,
  X,
  Check,
  Save,
  FolderOpen,
  PlusCircle,
  Search,
  Sparkles,
  Send,
  Square,
  Filter,
} from 'lucide-react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useAppStore, NoteEntry } from '../../src/store/useAppStore';
import { useTheme } from '../../src/theme/useTheme';
import { COURSES_DATA } from '../../src/data/coursesData';
import { DictionaryTerm } from '../../src/data/devDictionaryData';
import { IDE_ONBOARDING_SNIPPETS, IdeSnippet } from '../../src/data/ideSnippetsData';
import { syncUserScriptsToCloud } from '../../src/services/dbService';
import { executeIdeCode } from '../../src/services/ideRuntime';
import {
  IDE_LANGUAGE_OPTIONS,
  IdeWorkspaceLanguage,
  buildStarterCodeForScript,
  formatScriptFilename,
} from '../../src/services/ideWorkspace';
import {
  ALL_COURSES_FILTER_LABEL,
  FREE_NOTEBOOK_ID,
  FREE_NOTEBOOK_TITLE,
  compileNotebooks,
  getNotebookFilterOptions,
  getNotebookSummaryStats,
  resolveCourseFilterDisplayLabel,
  resolveNoteCategory,
} from '../../src/services/notebookOrganization';
import {
  playCorrectSound,
  playIncorrectSound,
} from '../../src/utils/soundEffects';

type PlaygroundTab = 'ide' | 'notebook' | 'dictionary';

export default function PlaygroundScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const {
    notebookEntries,
    saveNotebookEntry,
    deleteNotebookEntry,
    activeCourseId,
    savedPlaygroundProjects,
    savePlaygroundProject,
    deletePlaygroundProject,
    recordIdeExecution,
    unlockedDictionaryTerms,
    user,
  } = useAppStore();

  const params = useLocalSearchParams<{
    lessonTitle?: string;
    prompt?: string;
    starterCode?: string;
    lang?: string;
  }>();

  const [activeTab, setActiveTab] = useState<PlaygroundTab>('ide');

  // ==========================================
  // DICTIONARY STATE (DICIONÁRIO DEV & GLOSSÁRIO)
  // ==========================================
  const [dictionarySearchQuery, setDictionarySearchQuery] = useState('');
  const [selectedDictionaryCategory, setSelectedDictionaryCategory] = useState<string>('all');

  const dictionaryCategories = [
    { id: 'all', label: 'Todos' },
    { id: 'Hardware & Sistemas', label: 'Hardware' },
    { id: 'Redes & Internet', label: 'Redes' },
    { id: 'Segurança Digital', label: 'Segurança' },
    { id: 'Programação', label: 'Programação' },
    { id: 'Computação em Nuvem', label: 'Nuvem' },
    { id: 'Inteligência Artificial', label: 'IA' },
  ];

  const filteredDictionaryTerms = useMemo(() => {
    const list = unlockedDictionaryTerms || [];
    return list.filter((t) => {
      const matchesCategory =
        selectedDictionaryCategory === 'all' || t.category === selectedDictionaryCategory;
      const q = dictionarySearchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        t.term.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q) ||
        (t.lessonTitle && t.lessonTitle.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [unlockedDictionaryTerms, selectedDictionaryCategory, dictionarySearchQuery]);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Hardware & Sistemas':
        return {
          bg: isDark ? '#1E293B' : '#E0F2FE',
          text: isDark ? '#38BDF8' : '#0369A1',
          border: isDark ? '#0284C7' : '#BAE6FD',
        };
      case 'Redes & Internet':
        return {
          bg: isDark ? '#132E35' : '#E0F7FA',
          text: isDark ? '#2DD4BF' : '#0F766E',
          border: isDark ? '#0D9488' : '#99F6E4',
        };
      case 'Segurança Digital':
        return {
          bg: isDark ? '#064E3B' : '#ECFDF5',
          text: isDark ? '#34D399' : '#047857',
          border: isDark ? '#059669' : '#A7F3D0',
        };
      case 'Programação':
        return {
          bg: isDark ? '#2E1065' : '#F3E8FF',
          text: isDark ? '#C084FC' : '#7E22CE',
          border: isDark ? '#9333EA' : '#E9D5FF',
        };
      case 'Computação em Nuvem':
        return {
          bg: isDark ? '#3B1A04' : '#FFEDD5',
          text: isDark ? '#FB923C' : '#C2410C',
          border: isDark ? '#EA580C' : '#FED7AA',
        };
      case 'Inteligência Artificial':
        return {
          bg: isDark ? '#312E12' : '#FEF9C3',
          text: isDark ? '#FACC15' : '#A16207',
          border: isDark ? '#CA8A04' : '#FDE047',
        };
      default:
        return {
          bg: isDark ? '#1E293B' : '#F1F5F9',
          text: isDark ? '#CBD5E1' : '#475569',
          border: isDark ? '#334155' : '#CBD5E1',
        };
    }
  };

  // ==========================================
  // KODA IDE STATE & GERENCIAMENTO DE SCRIPTS
  // ==========================================
  const initialScript = savedPlaygroundProjects[0];
  const [currentProjectId, setCurrentProjectId] = useState<string>(
    initialScript?.id || 'proj-default'
  );
  const [projectName, setProjectName] = useState(
    initialScript?.title || 'Meu primeiro programa'
  );
  const [language, setLanguage] = useState<'python' | 'javascript'>(
    initialScript?.lang || 'python'
  );
  const defaultInitialCode =
    initialScript?.code && initialScript.code.trim().length > 0
      ? initialScript.code
      : (initialScript?.lang === 'javascript'
          ? IDE_ONBOARDING_SNIPPETS[0].jsCode
          : IDE_ONBOARDING_SNIPPETS[0].pythonCode);

  const [code, setCode] = useState(defaultInitialCode);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([
    'Koda IDE v2.0 • Console interativo pronto.',
    'Pressione "Executar código" para rodar.',
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSaved, setIsSaved] = useState(true);
  const [saveFeedbackMsg, setSaveFeedbackMsg] = useState<string | null>(null);
  const [pendingPrompt, setPendingPrompt] = useState<{
    message: string;
    defaultValue?: string;
  } | null>(null);
  const [consoleInputValue, setConsoleInputValue] = useState('');

  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const consoleTextInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const inputResolverRef = useRef<((value: string | null) => void) | null>(null);
  const isExecutionCancelledRef = useRef(false);

  useEffect(() => {
    return () => {
      isExecutionCancelledRef.current = true;
      inputResolverRef.current?.(null);
      inputResolverRef.current = null;
    };
  }, []);

  // Aplica snippet educativo no editor para evitar síndrome da tela em branco
  const handleApplySnippet = (snippet: IdeSnippet) => {
    const snippetCode = language === 'javascript' ? snippet.jsCode : snippet.pythonCode;
    setCode(snippetCode);
    setIsSaved(false);
    setConsoleOutput([
      `Koda IDE • Exemplo "${snippet.title}" (${language === 'javascript' ? 'JavaScript' : 'Python'}) inserido.`,
      'Pressione "Executar código" abaixo para testar.',
    ]);
  };

  // Modal de gerenciamento de múltiplos scripts e seletor de linguagem
  const [isProjectsModalVisible, setIsProjectsModalVisible] = useState(false);
  const [isLanguageModalVisible, setIsLanguageModalVisible] = useState(false);
  const [isCreatingNewScript, setIsCreatingNewScript] = useState(false);
  const [newScriptTitle, setNewScriptTitle] = useState('');
  const [newScriptLang, setNewScriptLang] = useState<'python' | 'javascript'>('python');

  // Contexto dinâmico caso o usuário venha redirecionado de uma lição/desafio
  useEffect(() => {
    if (params.starterCode) {
      setCode(params.starterCode);
      if (params.lang === 'javascript' || params.lang === 'python') {
        setLanguage(params.lang);
      }
      if (params.lessonTitle) {
        setProjectName(`Desafio: ${params.lessonTitle}`);
      }
      setIsSaved(false);
      setConsoleOutput([
        `Koda IDE • Código do desafio carregado: "${params.lessonTitle || 'Exercício'}"`,
        'Edite e execute no console para testar a solução.',
      ]);
    }
  }, [params.starterCode, params.lang, params.lessonTitle]);

  // Salvar script no aparelho e na nuvem
  const handleSaveCurrentScript = () => {
    const finalTitle = projectName.trim() || (language === 'python' ? 'script.py' : 'script.js');
    savePlaygroundProject({
      id: currentProjectId,
      title: finalTitle,
      lang: language,
      code,
    });

    // Sincronização em nuvem caso haja conexão
    const userId = user?.email || (user as any)?.id;
    if (userId) {
      const allProjects = useAppStore.getState().savedPlaygroundProjects;
      syncUserScriptsToCloud(userId, allProjects).catch(() => {});
    }

    setIsSaved(true);
    setSaveFeedbackMsg('✓ Script salvo no aparelho com sucesso!');
    setTimeout(() => {
      setSaveFeedbackMsg(null);
    }, 3200);
  };

  // Persiste alterações do script ativo antes de alternar de arquivo/aba
  const persistCurrentDraft = () => {
    const finalTitle = projectName.trim() || (language === 'python' ? 'script.py' : 'script.js');
    savePlaygroundProject({
      id: currentProjectId,
      title: finalTitle,
      lang: language,
      code,
    });
  };

  // Alternar linguagem via modal de seleção da Koda IDE
  const handleSelectLanguage = (targetLang: IdeWorkspaceLanguage) => {
    setLanguage(targetLang);
    setIsSaved(false);
    setIsLanguageModalVisible(false);
    setConsoleOutput([
      `Koda IDE • Linguagem alterada para ${targetLang === 'python' ? 'Python 3' : 'JavaScript'}.`,
      'Edite ou clique em "Executar código" para rodar.',
    ]);
  };

  // Selecionar outro script da lista (preservando rascunho atual)
  const handleSelectScript = (proj: {
    id: string;
    title: string;
    lang: 'javascript' | 'python';
    code: string;
  }) => {
    if (proj.id !== currentProjectId) {
      persistCurrentDraft();
    }
    setCurrentProjectId(proj.id);
    setProjectName(proj.title);
    setLanguage(proj.lang);
    setCode(proj.code);
    setIsSaved(true);
    setConsoleOutput([
      `Koda IDE • Script "${proj.title}" carregado.`,
      'Pressione "Executar código" para rodar.',
    ]);
    setIsProjectsModalVisible(false);
  };

  // Criar novo script isolado mantendo os anteriores intactos
  const handleCreateNewScript = () => {
    persistCurrentDraft();
    const finalTitle = newScriptTitle.trim() || `Script #${savedPlaygroundProjects.length + 1}`;
    const newId = `proj-${Date.now()}`;
    const initialBoilerplate = buildStarterCodeForScript(finalTitle, newScriptLang);

    savePlaygroundProject({
      id: newId,
      title: finalTitle,
      lang: newScriptLang,
      code: initialBoilerplate,
    });

    setCurrentProjectId(newId);
    setProjectName(finalTitle);
    setLanguage(newScriptLang);
    setCode(initialBoilerplate);
    setIsSaved(true);
    setNewScriptTitle('');
    setIsCreatingNewScript(false);
    setIsProjectsModalVisible(false);
    setConsoleOutput([
      `Koda IDE • Novo script "${finalTitle}" criado.`,
      'Pressione "Executar código" para rodar.',
    ]);
  };

  // Excluir script
  const handleDeleteScript = (id: string, title: string) => {
    Alert.alert(
      'Excluir Script',
      `Deseja realmente excluir o script "${title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            deletePlaygroundProject(id);
            if (currentProjectId === id) {
              const remaining = savedPlaygroundProjects.filter((p) => p.id !== id);
              if (remaining.length > 0) {
                handleSelectScript(remaining[0]);
              } else {
                const freshId = `proj-${Date.now()}`;
                const freshTitle = 'Meu primeiro programa';
                savePlaygroundProject({
                  id: freshId,
                  title: freshTitle,
                  lang: 'python',
                  code: '',
                });
                setCurrentProjectId(freshId);
                setProjectName(freshTitle);
                setLanguage('python');
                setCode('');
                setIsSaved(true);
              }
            }
          },
        },
      ]
    );
  };

  // Line count for line numbers
  const lineCount = useMemo(() => {
    const lines = code.split('\n').length;
    return Math.max(lines, 6);
  }, [code]);

  const handleCancelExecution = () => {
    isExecutionCancelledRef.current = true;
    const resolver = inputResolverRef.current;
    inputResolverRef.current = null;
    setPendingPrompt(null);
    setConsoleInputValue('');
    resolver?.(null);
  };

  const handleSubmitConsoleInput = () => {
    if (!pendingPrompt || !inputResolverRef.current) return;
    const submittedValue = consoleInputValue;
    const resolver = inputResolverRef.current;
    inputResolverRef.current = null;
    setPendingPrompt(null);
    setConsoleInputValue('');
    setConsoleOutput((prev) => [
      ...prev,
      `› ${submittedValue.length > 0 ? submittedValue : '(vazio)'}`,
    ]);
    resolver(submittedValue);
  };

  // Code runner offline com suporte a entrada interativa (input / prompt)
  const handleRunCode = async () => {
    // Cancela execução anterior pendente, se houver
    if (inputResolverRef.current) {
      inputResolverRef.current(null);
      inputResolverRef.current = null;
    }

    isExecutionCancelledRef.current = false;
    setPendingPrompt(null);
    setConsoleInputValue('');
    setIsRunning(true);
    setConsoleOutput([
      `>> Executando código (${language === 'python' ? 'Python 3' : 'JavaScript'})...`,
    ]);

    await new Promise((resolve) => setTimeout(resolve, 60));

    try {
      const result = await executeIdeCode(language, code, {
        onLog: (line) => {
          setConsoleOutput((prev) => [...prev, line]);
        },
        onRequestInput: (promptText, defaultValue) => {
          return new Promise<string | null>((resolve) => {
            if (isExecutionCancelledRef.current) {
              resolve(null);
              return;
            }
            const label =
              promptText.trim().length > 0
                ? promptText.trim()
                : 'Aguardando entrada do usuário...';
            setConsoleOutput((prev) => [...prev, `? ${label}`]);
            setConsoleInputValue(defaultValue ?? '');
            setPendingPrompt({ message: promptText.trim(), defaultValue });
            inputResolverRef.current = resolve;

            setTimeout(() => {
              scrollViewRef.current?.scrollToEnd({ animated: true });
              consoleTextInputRef.current?.focus();
            }, 80);
          });
        },
        isCancelled: () => isExecutionCancelledRef.current,
      });

      setPendingPrompt(null);
      inputResolverRef.current = null;

      if (result.cancelled) {
        setConsoleOutput((prev) => [...prev, '⏹ Execução interrompida pelo usuário.']);
        return;
      }

      if (result.success) {
        if (result.logs.length === 0) {
          setConsoleOutput((prev) => [
            ...prev,
            '(Código executado com sucesso sem saída para o console)',
          ]);
        }
        setConsoleOutput((prev) => [
          ...prev,
          `✓ Executado com sucesso (${language === 'python' ? 'Python 3' : 'JavaScript'})`,
        ]);
        recordIdeExecution(language, code);
        playCorrectSound();
      } else {
        playIncorrectSound();
        setConsoleOutput((prev) => [
          ...prev,
          '❌ Erro de execução:',
          result.errorMessage || 'Erro de sintaxe no código.',
        ]);
      }
    } catch (err: any) {
      playIncorrectSound();
      setConsoleOutput((prev) => [
        ...prev,
        '❌ Erro de execução:',
        err?.message || 'Erro de sintaxe no código.',
      ]);
    } finally {
      setPendingPrompt(null);
      inputResolverRef.current = null;
      setIsRunning(false);
    }
  };

  const handleClearCode = () => {
    handleCancelExecution();
    setCode('');
    setConsoleOutput(['Console limpo.']);
  };

  const insertSnippet = (snippet: string) => {
    setCode((prev) => (prev ? `${prev}\n${snippet}` : snippet));
    setIsSaved(false);
  };

  // ==========================================
  // NOTEBOOK STATE (CADERNO OFFLINE)
  // ==========================================
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [isCourseFilterModalVisible, setIsCourseFilterModalVisible] = useState(false);
  const [noteSearchQuery, setNoteSearchQuery] = useState('');
  const [collapsedNotebooks, setCollapsedNotebooks] = useState<Record<string, boolean>>({});
  const [isNoteModalVisible, setIsNoteModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteEntry | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteCourseId, setNoteCourseId] = useState(activeCourseId || FREE_NOTEBOOK_ID);

  const notebookDestinationOptions = useMemo(() => {
    return [
      { id: FREE_NOTEBOOK_ID, title: FREE_NOTEBOOK_TITLE },
      ...COURSES_DATA.map((c) => ({ id: c.id, title: c.shortTitle || c.title })),
    ];
  }, []);

  const notebookFilterChips = useMemo(
    () => getNotebookFilterOptions(notebookEntries, COURSES_DATA),
    [notebookEntries]
  );

  const activeCourseFilterLabel = useMemo(
    () => resolveCourseFilterDisplayLabel(selectedCourseFilter, notebookFilterChips),
    [selectedCourseFilter, notebookFilterChips]
  );

  const notebookSummary = useMemo(
    () => getNotebookSummaryStats(notebookEntries, COURSES_DATA),
    [notebookEntries]
  );

  const compiledNotebooks = useMemo(
    () =>
      compileNotebooks(notebookEntries, {
        filterId: selectedCourseFilter,
        searchQuery: noteSearchQuery,
        courses: COURSES_DATA,
      }),
    [notebookEntries, selectedCourseFilter, noteSearchQuery]
  );

  const filteredNotesCount = useMemo(
    () => compiledNotebooks.reduce((sum, nb) => sum + nb.totalNotes, 0),
    [compiledNotebooks]
  );

  const toggleNotebookCollapse = (notebookId: string) => {
    setCollapsedNotebooks((prev) => ({
      ...prev,
      [notebookId]: !prev[notebookId],
    }));
  };

  const handleOpenNewNote = (presetNotebookId?: string) => {
    const defaultTarget =
      presetNotebookId ||
      (selectedCourseFilter !== 'all'
        ? selectedCourseFilter
        : activeCourseId || FREE_NOTEBOOK_ID);
    setEditingNote(null);
    setNoteTitle('');
    setNoteContent('');
    setNoteCourseId(defaultTarget);
    setIsNoteModalVisible(true);
  };

  const handleEditNote = (note: NoteEntry) => {
    const resolved = resolveNoteCategory(note, COURSES_DATA);
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteCourseId(resolved.notebookId);
    setIsNoteModalVisible(true);
  };

  const handleDeleteNote = (id: string) => {
    deleteNotebookEntry(id);
  };

  const handleSaveNote = () => {
    if (!noteTitle.trim()) {
      Alert.alert('Título obrigatório', 'Dê um nome para a sua anotação.');
      return;
    }

    const isFree = noteCourseId === FREE_NOTEBOOK_ID;
    const courseObj = !isFree ? COURSES_DATA.find((c) => c.id === noteCourseId) : undefined;
    const courseTitle = isFree
      ? FREE_NOTEBOOK_TITLE
      : courseObj?.shortTitle || courseObj?.title || editingNote?.courseTitle || FREE_NOTEBOOK_TITLE;

    saveNotebookEntry({
      id: editingNote ? editingNote.id : `note-${Date.now()}`,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      courseId: noteCourseId,
      courseTitle,
      moduleId: isFree ? undefined : editingNote?.moduleId,
      moduleTitle: isFree ? undefined : editingNote?.moduleTitle,
      updatedAt: 'Hoje, ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      synced: true,
    });

    setIsNoteModalVisible(false);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? '#121A17' : '#FCFCF8' },
      ]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* Capa Koda (#07865E) */}
        <View style={styles.capaContainer}>
          <View style={styles.capaBackground} />

          <View style={styles.capaContent}>
            {/* Barra da página */}
            <View style={styles.headerBar}>
              <TouchableOpacity
                style={styles.backButton}
                activeOpacity={0.7}
                onPress={() => {
                  router.push('/(tabs)');
                }}
              >
                <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>

              <View style={styles.headerTitleWrap}>
                <Text style={styles.headerTitle}>
                  {activeTab === 'ide'
                    ? 'Koda IDE'
                    : activeTab === 'notebook'
                    ? 'Meu Caderno'
                    : 'Dicionário Dev'}
                </Text>
                <Text style={styles.headerSubtitle}>
                  {activeTab === 'ide'
                    ? 'Seu espaço para testar e criar.'
                    : activeTab === 'notebook'
                    ? 'Seus resumos e anotações sempre com você.'
                    : 'Glossário com termos técnicos destravados.'}
                </Text>
              </View>
            </View>

            {/* SELETOR SUAVE E MODERNO: [ 💻 Koda IDE ]  [ 📓 Caderno ]  [ 📖 Dicionário ] */}
            <View style={styles.segmentedTabWrap}>
              <TouchableOpacity
                style={[
                  styles.segmentedTabBtn,
                  activeTab === 'ide' && styles.segmentedTabBtnActive,
                ]}
                onPress={() => {
                  setActiveTab('ide');
                }}
                activeOpacity={0.8}
              >
                <Terminal
                  size={15}
                  color={activeTab === 'ide' ? '#07865E' : '#FFFFFF'}
                  strokeWidth={2.4}
                />
                <Text
                  style={[
                    styles.segmentedTabText,
                    activeTab === 'ide' && styles.segmentedTabTextActive,
                  ]}
                  numberOfLines={1}
                >
                  Koda IDE
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentedTabBtn,
                  activeTab === 'notebook' && styles.segmentedTabBtnActive,
                ]}
                onPress={() => {
                  setActiveTab('notebook');
                }}
                activeOpacity={0.8}
              >
                <BookCheck
                  size={15}
                  color={activeTab === 'notebook' ? '#07865E' : '#FFFFFF'}
                  strokeWidth={2.4}
                />
                <Text
                  style={[
                    styles.segmentedTabText,
                    activeTab === 'notebook' && styles.segmentedTabTextActive,
                  ]}
                  numberOfLines={1}
                >
                  Caderno
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentedTabBtn,
                  activeTab === 'dictionary' && styles.segmentedTabBtnActive,
                ]}
                onPress={() => {
                  setActiveTab('dictionary');
                }}
                activeOpacity={0.8}
              >
                <BookOpen
                  size={15}
                  color={activeTab === 'dictionary' ? '#07865E' : '#FFFFFF'}
                  strokeWidth={2.4}
                />
                <Text
                  style={[
                    styles.segmentedTabText,
                    activeTab === 'dictionary' && styles.segmentedTabTextActive,
                  ]}
                  numberOfLines={1}
                >
                  Dicionário
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* ABA 1: KODA IDE (FIGMA 89:1468)                                           */}
        {/* ========================================================================= */}
        {activeTab === 'ide' && (
          <View style={styles.tabContent}>
            {/* Banner Contextual: Exibido caso o usuário chegue redirecionado de uma Lição ou Desafio */}
            {params.lessonTitle && (
              <View
                style={[
                  styles.contextualBanner,
                  isDark && { backgroundColor: '#172554', borderColor: '#1D4ED8' },
                ]}
              >
                <View style={styles.contextualBannerHeader}>
                  <Lightbulb size={20} color={isDark ? '#60A5FA' : '#07865E'} strokeWidth={2.4} />
                  <Text style={[styles.contextualBannerTitle, isDark && { color: '#DBEAFE' }]}>
                    {params.lessonTitle}
                  </Text>
                </View>
                <Text style={[styles.contextualBannerText, isDark && { color: '#93C5FD' }]}>
                  {params.prompt ||
                    'Escreva e execute seu algoritmo no editor abaixo para testar a solução desta lição.'}
                </Text>
                <TouchableOpacity
                  style={styles.contextualBackBtn}
                  onPress={() => router.back()}
                  activeOpacity={0.8}
                >
                  <ArrowLeft size={16} color={isDark ? '#60A5FA' : '#07865E'} strokeWidth={2.4} />
                  <Text style={[styles.contextualBackBtnText, isDark && { color: '#60A5FA' }]}>
                    Voltar para a lição
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Notificação Toast de Script Salvo */}
            {saveFeedbackMsg && (
              <View
                style={[
                  styles.saveToastBanner,
                  isDark && { backgroundColor: '#064E3B', borderColor: '#059669' },
                ]}
              >
                <CheckCircle size={16} color={isDark ? '#34D399' : '#065F46'} strokeWidth={2.4} />
                <Text style={[styles.saveToastText, isDark && { color: '#A7F3D0' }]}>
                  {saveFeedbackMsg}
                </Text>
              </View>
            )}

            {/* Card de Configurações do Projeto (Figma 89:1478) */}
            <View
              style={[
                styles.projectCard,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
            >
              <View style={styles.projectHeaderRow}>
                <View style={[styles.projectIconBox, isDark && { backgroundColor: '#064E3B' }]}>
                  <Code2 size={22} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                </View>

                <View style={styles.projectInfoCol}>
                  <TextInput
                    style={[
                      styles.projectNameInput,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                    value={projectName}
                    onChangeText={(val) => {
                      setProjectName(val);
                      setIsSaved(false);
                    }}
                    placeholder="Nome do projeto"
                    placeholderTextColor="#94A3B8"
                  />
                  <View style={styles.savedStatusRow}>
                    <Cloud
                      size={12}
                      color={isSaved ? (isDark ? '#34D399' : '#07865E') : isDark ? '#FBBF24' : '#D97706'}
                      strokeWidth={2.4}
                    />
                    <Text
                      style={[
                        styles.savedStatusText,
                        isDark && isSaved && { color: '#94A3B8' },
                        !isSaved && { color: isDark ? '#FBBF24' : '#B45309' },
                      ]}
                    >
                      {isSaved ? 'Salvo no aparelho' : 'Alterações não salvas'}
                    </Text>
                  </View>
                </View>

                {/* Botão Meus Scripts */}
                <TouchableOpacity
                  onPress={() => setIsProjectsModalVisible(true)}
                  style={[
                    styles.scriptsFolderBtn,
                    isDark && { backgroundColor: '#064E3B', borderColor: '#059669' },
                  ]}
                  activeOpacity={0.8}
                >
                  <FolderOpen size={16} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                  <Text style={[styles.scriptsFolderBtnText, isDark && { color: '#6EE7B7' }]}>
                    Scripts ({savedPlaygroundProjects.length})
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.projectDivider} />

              <View style={styles.projectBottomRow}>
                {/* Selecionar Linguagem (abre modal de seleção) */}
                <TouchableOpacity
                  style={[
                    styles.langPickerBtn,
                    { backgroundColor: isDark ? '#263B34' : '#F3F5F3' },
                  ]}
                  onPress={() => setIsLanguageModalVisible(true)}
                  activeOpacity={0.8}
                  accessibilityLabel="Selecionar linguagem de programação"
                >
                  <Text
                    style={[
                      styles.langPickerText,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                  >
                    {language === 'python' ? 'Python 3' : 'JavaScript'}
                  </Text>
                  <ChevronDown size={14} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.2} />
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => {
                      setNewScriptLang(language);
                      setIsCreatingNewScript(true);
                      setIsProjectsModalVisible(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.clearScreenText, isDark && { color: '#34D399' }]}>
                      + Novo script
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleClearCode}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.clearScreenText, { color: isDark ? '#94A3B8' : '#667386' }]}>
                      Limpar
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Snippets Iniciais de Onboarding (Evita a Síndrome da Tela em Branco) */}
            <View style={styles.snippetsContainer}>
              <View style={styles.snippetsHeaderRow}>
                <Sparkles size={15} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                <Text style={[styles.snippetsHeaderTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Exemplos iniciais para começar:
                </Text>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.snippetsScrollRow}
              >
                {IDE_ONBOARDING_SNIPPETS.map((snippet) => (
                  <TouchableOpacity
                    key={snippet.id}
                    style={[
                      styles.snippetCard,
                      {
                        backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                        borderColor: isDark ? '#284239' : '#E1E7E5',
                      },
                    ]}
                    onPress={() => handleApplySnippet(snippet)}
                    activeOpacity={0.8}
                  >
                    <View style={styles.snippetTopRow}>
                      <View style={[styles.snippetBadge, { backgroundColor: snippet.badgeBg }]}>
                        <Text style={[styles.snippetBadgeText, { color: snippet.badgeColor }]}>
                          {snippet.badge}
                        </Text>
                      </View>
                      <Text style={[styles.snippetInsertLink, isDark && { color: '#34D399' }]}>
                        Inserir +
                      </Text>
                    </View>
                    <Text style={[styles.snippetTitle, { color: isDark ? '#F8FAFC' : '#0F172A' }]}>
                      {snippet.title}
                    </Text>
                    <Text
                      style={[styles.snippetDesc, { color: isDark ? '#94A3B8' : '#64748B' }]}
                      numberOfLines={2}
                    >
                      {snippet.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Barra de Abas de Arquivos da Koda IDE (Múltiplos Scripts Simultâneos) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.ideFileTabsRow}
            >
              {savedPlaygroundProjects.map((proj) => {
                const isActiveTab = proj.id === currentProjectId;
                const displayFilename = isActiveTab
                  ? formatScriptFilename(projectName, language)
                  : formatScriptFilename(proj.title, proj.lang);
                return (
                  <TouchableOpacity
                    key={proj.id}
                    style={[
                      styles.ideFileTab,
                      {
                        backgroundColor: isActiveTab
                          ? isDark
                            ? '#064E3B'
                            : '#07865E'
                          : isDark
                          ? '#1B2924'
                          : '#FFFFFF',
                        borderColor: isActiveTab
                          ? '#07865E'
                          : isDark
                          ? '#284239'
                          : '#E1E7E5',
                      },
                    ]}
                    onPress={() => handleSelectScript(proj)}
                    activeOpacity={0.8}
                  >
                    <FileCode2
                      size={13}
                      color={isActiveTab ? '#FFFFFF' : isDark ? '#94A3B8' : '#64748B'}
                      strokeWidth={2.2}
                    />
                    <Text
                      style={[
                        styles.ideFileTabText,
                        { color: isActiveTab ? '#FFFFFF' : isDark ? '#CBD5E1' : '#334155' },
                      ]}
                      numberOfLines={1}
                    >
                      {displayFilename}
                      {isActiveTab && !isSaved ? ' •' : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                style={[
                  styles.ideAddFileTab,
                  {
                    backgroundColor: isDark ? '#1B2924' : '#E9F8EF',
                    borderColor: isDark ? '#284239' : '#BCEBD2',
                  },
                ]}
                onPress={() => {
                  setNewScriptLang(language);
                  setIsCreatingNewScript(true);
                  setIsProjectsModalVisible(true);
                }}
                activeOpacity={0.8}
                accessibilityLabel="Criar novo arquivo na Koda IDE"
              >
                <Plus size={14} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.6} />
                <Text style={[styles.ideAddFileTabText, isDark && { color: '#6EE7B7' }]}>
                  Novo
                </Text>
              </TouchableOpacity>
            </ScrollView>

            {/* Editor de Código Escuro (Figma 89:1494) */}
            <View style={styles.codeEditorContainer}>
              {/* Barra do Arquivo */}
              <View style={styles.editorTopBar}>
                <View style={styles.activeFileBadge}>
                  <FileCode2 size={15} color="#FFFFFF" strokeWidth={2.2} />
                  <Text style={styles.activeFileName}>
                    {formatScriptFilename(projectName, language)}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => {
                    setCode('');
                  }}
                  activeOpacity={0.7}
                >
                  <RotateCcw size={15} color="#88A69A" strokeWidth={2.2} />
                </TouchableOpacity>
              </View>

              {/* Área do Código com Numeração de Linhas */}
              <View style={styles.editorBody}>
                {/* Coluna de Linhas */}
                <View style={styles.lineNumberCol}>
                  {Array.from({ length: lineCount }).map((_, i) => (
                    <Text key={i} style={styles.lineNumberText}>
                      {i + 1}
                    </Text>
                  ))}
                </View>

                {/* Input de Código Livre */}
                <TextInput
                  style={styles.codeInput}
                  value={code}
                  onChangeText={(val) => {
                    setCode(val);
                    setIsSaved(false);
                  }}
                  placeholder={
                    language === 'python'
                      ? '# Comece a criar do zero aqui!\nprint("Olá mundo!")'
                      : '// Comece a criar do zero aqui!\nconsole.log("Olá mundo!");'
                  }
                  placeholderTextColor="#4C6E63"
                  multiline
                  autoCapitalize="none"
                  autoCorrect={false}
                  textAlignVertical="top"
                />
              </View>
            </View>

            {/* Barra de atalhos rápidos de sintaxe */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.syntaxChipsRow}
            >
              {(language === 'python'
                ? ['print("")', 'input("")', 'int(input())', 'def fn():', 'for i in range():', 'if :', 'else:', '[]', '{}', '==']
                : ['console.log()', 'prompt("")', 'Number(prompt())', 'const ', 'let ', 'function() {}', 'if () {}', 'return ', '=>', '[]']
              ).map((chip, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.syntaxChip,
                    { backgroundColor: isDark ? '#1B2924' : '#E9F8EF' },
                  ]}
                  onPress={() => insertSnippet(chip)}
                >
                  <Text style={[styles.syntaxChipText, isDark && { color: '#6EE7B7' }]}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Linha de Ações: Executar Código (primário à esquerda) e Salvar Alterações (secundário à direita) */}
            <View style={styles.actionButtonsRow}>
              <TouchableOpacity
                style={[
                  styles.runButton,
                  isRunning && { opacity: 0.7 },
                ]}
                onPress={handleRunCode}
                disabled={isRunning}
                activeOpacity={0.85}
              >
                <Play size={18} color="#FFFFFF" strokeWidth={2.6} fill="#FFFFFF" />
                <Text style={styles.runButtonText}>
                  {isRunning ? 'Executando...' : 'Executar código'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  {
                    backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                    borderColor: isDark ? '#2E4C41' : '#CBD5E1',
                  },
                  isSaved && [
                    styles.saveButtonSaved,
                    isDark && { backgroundColor: '#132E27', borderColor: '#059669' },
                  ],
                ]}
                onPress={handleSaveCurrentScript}
                activeOpacity={0.85}
              >
                <Save
                  size={17}
                  color={isSaved ? (isDark ? '#34D399' : '#07865E') : (isDark ? '#E2E8F0' : '#334155')}
                  strokeWidth={2.3}
                />
                <Text
                  style={[
                    styles.saveButtonText,
                    { color: isDark ? '#E2E8F0' : '#334155' },
                    isSaved && [styles.saveButtonTextSaved, isDark && { color: '#6EE7B7' }],
                  ]}
                >
                  {isSaved ? 'Salvo' : 'Salvar'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Console de Saída Terminal Interativo (Figma 89:1520) */}
            <View style={styles.terminalContainer}>
              <View style={styles.terminalHeader}>
                <View style={styles.terminalTitleWrap}>
                  <Terminal size={14} color="#88A69A" strokeWidth={2.4} />
                  <Text style={styles.terminalTitle}>
                    {pendingPrompt ? 'Console interativo • Aguardando entrada' : 'Console de saída'}
                  </Text>
                </View>
                {isRunning ? (
                  <TouchableOpacity
                    style={styles.stopTerminalBtn}
                    onPress={handleCancelExecution}
                    activeOpacity={0.75}
                  >
                    <Square size={11} color="#F87171" fill="#F87171" strokeWidth={2.2} />
                    <Text style={styles.stopTerminalText}>Parar</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => setConsoleOutput(['Console pronto.'])}
                  >
                    <Text style={styles.clearTerminalText}>Limpar</Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.terminalBody}>
                {consoleOutput.map((line, idx) => (
                  <Text
                    key={idx}
                    style={[
                      styles.terminalLine,
                      line.startsWith('❌') && { color: '#F87171' },
                      line.startsWith('✓') && { color: '#4ADE80' },
                      line.startsWith('?') && { color: '#FBBF24' },
                      line.startsWith('›') && { color: '#6EE7B7' },
                      line.startsWith('⏹') && { color: '#FBBF24' },
                    ]}
                  >
                    {line}
                  </Text>
                ))}
              </View>

              {pendingPrompt && (
                <View style={styles.terminalInputBox}>
                  <Text style={styles.terminalPromptHint} numberOfLines={2}>
                    {pendingPrompt.message.length > 0
                      ? `Entrada solicitada: ${pendingPrompt.message}`
                      : 'Digite um valor para continuar a execução:'}
                  </Text>
                  <View style={styles.terminalInputRow}>
                    <TextInput
                      ref={consoleTextInputRef}
                      style={styles.terminalPromptInput}
                      value={consoleInputValue}
                      onChangeText={setConsoleInputValue}
                      placeholder="Digite o valor e pressione Enviar..."
                      placeholderTextColor="#648379"
                      onSubmitEditing={handleSubmitConsoleInput}
                      returnKeyType="send"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoFocus
                    />
                    <TouchableOpacity
                      style={styles.terminalSendBtn}
                      onPress={handleSubmitConsoleInput}
                      activeOpacity={0.85}
                    >
                      <Send size={14} color="#FFFFFF" strokeWidth={2.4} />
                      <Text style={styles.terminalSendBtnText}>Enviar</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>

            {/* Dica do Koda */}
            <View
              style={[
                styles.tipCard,
                { backgroundColor: isDark ? 'rgba(7, 134, 94, 0.15)' : '#E9F8EF' },
              ]}
            >
              <Lightbulb size={20} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
              <View style={styles.tipTextCol}>
                <Text style={[styles.tipTitle, isDark && { color: '#6EE7B7' }]}>Dica do Koda</Text>
                <Text style={[styles.tipDesc, isDark && { color: '#A7F3D0' }]}>
                  {language === 'python'
                    ? 'Use input("Digite algo: ") para pedir valores ao usuário durante a execução — ideal para calculadoras e menus interativos!'
                    : 'Use prompt("Digite algo:") para pedir valores ao usuário durante a execução — ideal para calculadoras e testes interativos!'}
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* ========================================================================= */}
        {/* ABA 2: MEU CADERNO (ORGANIZADO POR CURSOS, MÓDULOS E CADERNO LIVRE)       */}
        {/* ========================================================================= */}
        {activeTab === 'notebook' && (
          <View style={styles.tabContent}>
            {/* Disponibilidade Offline (Figma 92:244) */}
            <View
              style={[
                styles.offlineNoticeCard,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
            >
              <View style={styles.offlineNoticeHeader}>
                <View style={[styles.offlineIconBox, isDark && { backgroundColor: '#064E3B' }]}>
                  <BookCheck size={24} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                </View>
                <View style={styles.offlineNoticeTextCol}>
                  <Text
                    style={[
                      styles.offlineNoticeTitle,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                  >
                    Disponível offline
                  </Text>
                  <Text style={[styles.offlineNoticeCount, isDark && { color: '#94A3B8' }]}>
                    {notebookSummary.totalNotes} anotações · {notebookSummary.courseNotebooksCount} cadernos de curso · {notebookSummary.freeNotesCount} livre
                  </Text>
                </View>
                <CheckCircle size={20} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
              </View>
              <Text style={[styles.offlineNoticeDesc, isDark && { color: '#94A3B8' }]}>
                Resumos organizados automaticamente por curso e módulo, mais um Caderno Livre.
              </Text>
            </View>

            {/* Card: Criar Anotação (Por Curso ou Caderno Livre) */}
            <View
              style={[
                styles.createNoteCard,
                {
                  backgroundColor: isDark ? 'rgba(7, 134, 94, 0.18)' : '#E9F8EF',
                  borderColor: isDark ? '#284239' : '#BCEBD2',
                },
              ]}
            >
              <Text
                style={[
                  styles.createNoteTitle,
                  { color: isDark ? '#FFFFFF' : '#1E293B' },
                ]}
              >
                Organize seus estudos e ideias.
              </Text>
              <Text style={[styles.createNoteSubtitle, isDark && { color: '#A7F3D0' }]}>
                Vincule ao curso que está estudando ou use o Caderno Livre.
              </Text>

              <View style={styles.createNoteButtonsRow}>
                <TouchableOpacity
                  style={[styles.newNoteButton, { flex: 1 }]}
                  onPress={() => handleOpenNewNote()}
                  activeOpacity={0.85}
                >
                  <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
                  <Text style={styles.newNoteButtonText}>Nova anotação</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.freeNoteQuickBtn,
                    isDark && { backgroundColor: '#1B2924', borderColor: '#059669' },
                  ]}
                  onPress={() => handleOpenNewNote(FREE_NOTEBOOK_ID)}
                  activeOpacity={0.85}
                >
                  <Edit3 size={15} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                  <Text style={[styles.freeNoteQuickBtnText, isDark && { color: '#6EE7B7' }]}>
                    Caderno Livre
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Seção Minhas Anotações */}
            <View style={styles.notesSectionHeader}>
              <Text
                style={[
                  styles.notesSectionTitle,
                  { color: isDark ? '#FFFFFF' : '#1E293B' },
                ]}
              >
                Meus cadernos
              </Text>
              <Text style={[styles.notesSectionCount, isDark && { color: '#94A3B8' }]}>
                {filteredNotesCount} anotações em {compiledNotebooks.length} {compiledNotebooks.length === 1 ? 'caderno' : 'cadernos'}
              </Text>
            </View>

            {/* Busca rápida nas anotações */}
            <View
              style={[
                styles.notebookSearchBox,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
            >
              <Search size={16} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.2} />
              <TextInput
                style={[
                  styles.notebookSearchInput,
                  { color: isDark ? '#F8FAFC' : '#1E293B' },
                ]}
                value={noteSearchQuery}
                onChangeText={setNoteSearchQuery}
                placeholder="Buscar anotação por título, módulo ou conteúdo..."
                placeholderTextColor="#94A3B8"
              />
              {noteSearchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setNoteSearchQuery('')} hitSlop={8}>
                  <X size={16} color="#94A3B8" strokeWidth={2.2} />
                </TouchableOpacity>
              )}
            </View>

            {/* Seletor Dropdown de Curso / Caderno ("Todos os cursos") */}
            <TouchableOpacity
              style={[
                styles.courseFilterDropdownBtn,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
              onPress={() => setIsCourseFilterModalVisible(true)}
              activeOpacity={0.8}
              accessibilityLabel="Filtrar anotações por curso"
            >
              <View style={styles.courseFilterDropdownLeft}>
                <Filter size={16} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.2} />
                <Text
                  style={[
                    styles.courseFilterDropdownText,
                    { color: isDark ? '#F8FAFC' : '#07865E' },
                  ]}
                  numberOfLines={1}
                >
                  {activeCourseFilterLabel}
                </Text>
              </View>
              <ChevronDown size={18} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.2} />
            </TouchableOpacity>

            {/* Chips de Filtro por Caderno (Todos, Caderno Livre e Cursos) */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.notebookFilterChipsRow}
            >
              {notebookFilterChips.map((chip) => {
                const isActive = selectedCourseFilter === chip.id;
                return (
                  <TouchableOpacity
                    key={chip.id}
                    style={[
                      styles.notebookFilterChip,
                      {
                        backgroundColor: isActive
                          ? '#07865E'
                          : isDark
                          ? '#1B2924'
                          : '#FFFFFF',
                        borderColor: isActive
                          ? '#07865E'
                          : isDark
                          ? '#284239'
                          : '#E1E7E5',
                      },
                    ]}
                    onPress={() => setSelectedCourseFilter(chip.id)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.notebookFilterChipText,
                        { color: isActive ? '#FFFFFF' : isDark ? '#CBD5E1' : '#334155' },
                      ]}
                    >
                      {chip.title} ({chip.count})
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Lista Compilada por Caderno -> Módulos */}
            {compiledNotebooks.length === 0 ? (
              <View style={styles.emptyNotesWrap}>
                <BookOpen size={36} color="#94A3B8" strokeWidth={1.8} />
                <Text
                  style={[
                    styles.emptyNotesText,
                    { color: isDark ? '#94A3B8' : '#667386', textAlign: 'center' },
                  ]}
                >
                  {selectedCourseFilter === FREE_NOTEBOOK_ID
                    ? 'Seu Caderno Livre ainda está vazio. Crie uma anotação livre acima!'
                    : 'Nenhuma anotação encontrada neste caderno.'}
                </Text>
              </View>
            ) : (
              compiledNotebooks.map((notebook) => {
                const isCollapsed = Boolean(collapsedNotebooks[notebook.notebookId]);
                return (
                  <View key={notebook.notebookId} style={styles.notebookGroupWrap}>
                    {/* Cabeçalho Compilado do Caderno */}
                    <TouchableOpacity
                      style={[
                        styles.notebookFolderHeader,
                        {
                          backgroundColor: notebook.isFreeNotebook
                            ? isDark
                              ? '#2B2111'
                              : '#FEF9EC'
                            : isDark
                            ? '#162923'
                            : '#ECFDF5',
                          borderColor: notebook.isFreeNotebook
                            ? isDark
                              ? '#854D0E'
                              : '#FDE68A'
                            : isDark
                            ? '#065F46'
                            : '#A7F3D0',
                        },
                      ]}
                      onPress={() => toggleNotebookCollapse(notebook.notebookId)}
                      activeOpacity={0.8}
                    >
                      <View style={styles.notebookFolderTitleWrap}>
                        {notebook.isFreeNotebook ? (
                          <Edit3
                            size={17}
                            color={isDark ? '#FBBF24' : '#B45309'}
                            strokeWidth={2.4}
                          />
                        ) : (
                          <BookOpen
                            size={17}
                            color={isDark ? '#34D399' : '#07865E'}
                            strokeWidth={2.4}
                          />
                        )}
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[
                              styles.notebookFolderTitle,
                              {
                                color: notebook.isFreeNotebook
                                  ? isDark
                                    ? '#FDE68A'
                                    : '#92400E'
                                  : isDark
                                  ? '#D1FAE5'
                                  : '#065F46',
                              },
                            ]}
                          >
                            {notebook.isFreeNotebook
                              ? FREE_NOTEBOOK_TITLE
                              : `Caderno • ${notebook.title}`}
                          </Text>
                          <Text
                            style={[
                              styles.notebookFolderSubtitle,
                              { color: isDark ? '#94A3B8' : '#64748B' },
                            ]}
                          >
                            {notebook.totalNotes}{' '}
                            {notebook.totalNotes === 1 ? 'anotação' : 'anotações'}
                            {!notebook.isFreeNotebook &&
                              ` · ${notebook.modules.length} ${
                                notebook.modules.length === 1 ? 'módulo' : 'módulos'
                              }`}
                          </Text>
                        </View>
                      </View>
                      {isCollapsed ? (
                        <ChevronDown size={18} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.4} />
                      ) : (
                        <ChevronUp size={18} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.4} />
                      )}
                    </TouchableOpacity>

                    {/* Conteúdo do Caderno separado por Módulo */}
                    {!isCollapsed &&
                      notebook.modules.map((modGroup) => (
                        <View key={modGroup.moduleKey} style={styles.notebookModuleSection}>
                          {!notebook.isFreeNotebook && (
                            <View style={styles.notebookModuleHeaderRow}>
                              <View
                                style={[
                                  styles.notebookModuleDot,
                                  { backgroundColor: isDark ? '#34D399' : '#07865E' },
                                ]}
                              />
                              <Text
                                style={[
                                  styles.notebookModuleTitleText,
                                  { color: isDark ? '#A7F3D0' : '#065F46' },
                                ]}
                                numberOfLines={1}
                              >
                                {modGroup.moduleTitle}
                              </Text>
                              <Text
                                style={[
                                  styles.notebookModuleCountText,
                                  { color: isDark ? '#94A3B8' : '#64748B' },
                                ]}
                              >
                                {modGroup.notes.length}
                              </Text>
                            </View>
                          )}

                          {modGroup.notes.map((note) => (
                            <View
                              key={note.id}
                              style={[
                                styles.noteCard,
                                {
                                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                                  borderColor: isDark ? '#284239' : '#E1E7E5',
                                },
                              ]}
                            >
                              {/* Top: Origem e Ações */}
                              <View style={styles.noteTopRow}>
                                <View
                                  style={[
                                    styles.noteCourseBadge,
                                    notebook.isFreeNotebook && {
                                      backgroundColor: isDark ? '#3B2A0C' : '#FEF3C7',
                                    },
                                    !notebook.isFreeNotebook && isDark && { backgroundColor: '#064E3B' },
                                  ]}
                                >
                                  {notebook.isFreeNotebook ? (
                                    <Edit3
                                      size={12}
                                      color={isDark ? '#FBBF24' : '#B45309'}
                                      strokeWidth={2.4}
                                    />
                                  ) : (
                                    <BookOpen
                                      size={12}
                                      color={isDark ? '#34D399' : '#07865E'}
                                      strokeWidth={2.4}
                                    />
                                  )}
                                  <Text
                                    style={[
                                      styles.noteCourseText,
                                      notebook.isFreeNotebook
                                        ? { color: isDark ? '#FDE68A' : '#B45309' }
                                        : isDark && { color: '#6EE7B7' },
                                    ]}
                                  >
                                    {notebook.isFreeNotebook ? FREE_NOTEBOOK_TITLE : notebook.title}
                                  </Text>
                                </View>

                                <View style={styles.noteActionsRow}>
                                  <TouchableOpacity
                                    onPress={() => handleEditNote(note)}
                                    style={styles.noteActionBtn}
                                  >
                                    <Edit3 size={15} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.2} />
                                  </TouchableOpacity>
                                  <TouchableOpacity
                                    onPress={() => handleDeleteNote(note.id)}
                                    style={styles.noteActionBtn}
                                  >
                                    <Trash2 size={15} color="#EF4444" strokeWidth={2.2} />
                                  </TouchableOpacity>
                                </View>
                              </View>

                              {/* Título e Conteúdo */}
                              <Text
                                style={[
                                  styles.noteTitleText,
                                  { color: isDark ? '#FFFFFF' : '#1E293B' },
                                ]}
                              >
                                {note.title}
                              </Text>
                              <Text
                                style={[
                                  styles.noteContentText,
                                  { color: isDark ? '#CBD5E1' : '#667386' },
                                ]}
                              >
                                {note.content}
                              </Text>

                              {/* Rodapé: Data e Status Offline */}
                              <View style={styles.noteFooterRow}>
                                <Text style={[styles.noteDateText, isDark && { color: '#94A3B8' }]}>
                                  {note.updatedAt}
                                </Text>
                                <View style={styles.savedOfflineBadge}>
                                  <CheckCircle size={12} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                                  <Text style={[styles.savedOfflineText, isDark && { color: '#34D399' }]}>
                                    Salva offline
                                  </Text>
                                </View>
                              </View>
                            </View>
                          ))}
                        </View>
                      ))}
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* ========================================================================= */}
        {/* ABA 3: DICIONÁRIO DEV (GLOSSÁRIO TECNOLÓGICO)                            */}
        {/* ========================================================================= */}
        {activeTab === 'dictionary' && (
          <View style={styles.tabContent}>
            {/* Card de Boas-Vindas e Contador do Dicionário */}
            <View
              style={[
                styles.offlineNoticeCard,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
            >
              <View style={styles.offlineNoticeHeader}>
                <View style={[styles.offlineIconBox, isDark && { backgroundColor: '#064E3B' }]}>
                  <BookOpen size={24} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                </View>
                <View style={styles.offlineNoticeTextCol}>
                  <Text
                    style={[
                      styles.offlineNoticeTitle,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                  >
                    Dicionário Dev
                  </Text>
                  <Text style={[styles.offlineNoticeCount, isDark && { color: '#94A3B8' }]}>
                    {unlockedDictionaryTerms?.length || 0} palavras novas desbloqueadas
                  </Text>
                </View>
                <View style={[styles.dictionaryTrophyBadge, isDark && { backgroundColor: '#422006' }]}>
                  <Sparkles size={16} color={isDark ? '#FBBF24' : '#D97706'} />
                </View>
              </View>
              <Text style={[styles.offlineNoticeDesc, isDark && { color: '#94A3B8' }]}>
                Glossário automático de termos técnicos destravados ao final de cada lição.
              </Text>
            </View>

            {/* Barra de Busca de Termos */}
            <View
              style={[
                styles.dictionarySearchBox,
                {
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E2E8F0',
                },
              ]}
            >
              <Search size={18} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.2} />
              <TextInput
                style={[
                  styles.dictionarySearchInput,
                  { color: isDark ? '#F8FAFC' : '#1E293B' },
                ]}
                placeholder="Buscar termo ou conceito técnico..."
                placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                value={dictionarySearchQuery}
                onChangeText={setDictionarySearchQuery}
                returnKeyType="search"
              />
              {dictionarySearchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setDictionarySearchQuery('')}
                  style={styles.dictionaryClearBtn}
                >
                  <X size={16} color={isDark ? '#94A3B8' : '#64748B'} />
                </TouchableOpacity>
              )}
            </View>

            {/* Filtros em Chips Horizontais */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dictionaryChipsRow}
            >
              {dictionaryCategories.map((cat) => {
                const isSelected = selectedDictionaryCategory === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.dictionaryCategoryChip,
                      {
                        backgroundColor: isSelected
                          ? '#07865E'
                          : isDark
                          ? '#1E293B'
                          : '#F1F5F9',
                        borderColor: isSelected
                          ? '#066448'
                          : isDark
                          ? '#334155'
                          : '#E2E8F0',
                      },
                    ]}
                    onPress={() => setSelectedDictionaryCategory(cat.id)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.dictionaryCategoryChipText,
                        { color: isSelected ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569' },
                        isSelected && { fontWeight: '900' },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Lista de Termos do Dicionário */}
            {filteredDictionaryTerms.length === 0 ? (
              <View
                style={[
                  styles.emptyDictionaryBox,
                  {
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#E2E8F0',
                  },
                ]}
              >
                <BookOpen size={48} color={isDark ? '#64748B' : '#94A3B8'} strokeWidth={1.5} />
                <Text
                  style={[
                    styles.emptyDictionaryTitle,
                    { color: isDark ? '#F8FAFC' : '#1E293B' },
                  ]}
                >
                  {dictionarySearchQuery
                    ? 'Nenhum termo encontrado'
                    : 'Glossário em Construção'}
                </Text>
                <Text
                  style={[
                    styles.emptyDictionaryText,
                    { color: isDark ? '#94A3B8' : '#64748B' },
                  ]}
                >
                  {dictionarySearchQuery
                    ? `Não localizamos termos correspondentes a "${dictionarySearchQuery}". Tente outra palavra-chave.`
                    : 'Conclua as lições das trilhas para desbloquear palavras novas e enriquecer seu Dicionário Dev.'}
                </Text>
                {!dictionarySearchQuery && (
                  <TouchableOpacity
                    style={styles.btnExploreLessons}
                    onPress={() => router.push('/(tabs)')}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.btnExploreLessonsText}>EXPLORAR TRILHAS</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              filteredDictionaryTerms.map((t) => {
                const categoryStyle = getCategoryColor(t.category);
                return (
                  <View
                    key={t.id}
                    style={[
                      styles.dictionaryCard,
                      {
                        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                        borderColor: isDark ? '#334155' : '#E2E8F0',
                      },
                    ]}
                  >
                    {/* Topo do Card: Termo e Categoria */}
                    <View style={styles.dictionaryCardHeader}>
                      <Text
                        style={[
                          styles.dictionaryTermText,
                          { color: isDark ? '#F8FAFC' : '#0F172A' },
                        ]}
                      >
                        {t.term}
                      </Text>
                      <View
                        style={[
                          styles.dictionaryCategoryBadge,
                          {
                            backgroundColor: categoryStyle.bg,
                            borderColor: categoryStyle.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.dictionaryCategoryBadgeText,
                            { color: categoryStyle.text },
                          ]}
                        >
                          {t.category}
                        </Text>
                      </View>
                    </View>

                    {/* Definição Didática e Técnica */}
                    <Text
                      style={[
                        styles.dictionaryDefinitionText,
                        { color: isDark ? '#CBD5E1' : '#334155' },
                      ]}
                    >
                      {t.definition}
                    </Text>

                    {/* Rodapé: Lição de Origem e Selo de Desbloqueio */}
                    <View
                      style={[
                        styles.dictionaryCardFooter,
                        { borderTopColor: isDark ? '#334155' : '#F1F5F9' },
                      ]}
                    >
                      <View style={styles.dictionaryOriginBox}>
                        <Code2 size={13} color={isDark ? '#94A3B8' : '#64748B'} />
                        <Text
                          style={[
                            styles.dictionaryOriginText,
                            { color: isDark ? '#94A3B8' : '#64748B' },
                          ]}
                          numberOfLines={1}
                        >
                          {t.lessonTitle || 'Lição Koda'}
                        </Text>
                      </View>
                      <View style={styles.dictionaryUnlockedPill}>
                        <CheckCircle size={12} color="#10B981" strokeWidth={2.4} />
                        <Text style={styles.dictionaryUnlockedDateText}>
                          {t.unlockedAt || 'Dominado'}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ========================================================================= */}
      {/* MODAL: CRIAR / EDITAR ANOTAÇÃO                                            */}
      {/* ========================================================================= */}
      <Modal
        visible={isNoteModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsNoteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setIsNoteModalVisible(false)}
            accessible={false}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? '#1A2722' : '#FFFFFF' },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text
                style={[
                  styles.modalTitle,
                  { color: isDark ? '#FFFFFF' : '#1E293B' },
                ]}
              >
                {editingNote ? 'Editar anotação' : 'Nova anotação'}
              </Text>
              <TouchableOpacity
                onPress={() => setIsNoteModalVisible(false)}
                activeOpacity={0.7}
              >
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>

            <Text
              style={[
                styles.modalLabel,
                { color: isDark ? '#CBD5E1' : '#1E293B' },
              ]}
            >
              Título do conceito
            </Text>
            <TextInput
              style={[
                styles.modalInput,
                {
                  backgroundColor: isDark ? '#233831' : '#F3F5F3',
                  color: isDark ? '#FFFFFF' : '#1E293B',
                },
              ]}
              value={noteTitle}
              onChangeText={setNoteTitle}
              placeholder="Ex: Listas e repetição for"
              placeholderTextColor="#94A3B8"
            />

            <Text
              style={[
                styles.modalLabel,
                { color: isDark ? '#CBD5E1' : '#1E293B' },
              ]}
            >
              Caderno / Categoria
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.modalCourseScroll}
            >
              {notebookDestinationOptions.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  style={[
                    styles.modalCourseChip,
                    isDark && { backgroundColor: '#233831', borderColor: '#334155' },
                    noteCourseId === c.id && [
                      styles.modalCourseChipActive,
                      isDark && { backgroundColor: '#064E3B', borderColor: '#10B981' },
                    ],
                  ]}
                  onPress={() => setNoteCourseId(c.id)}
                >
                  <Text
                    style={[
                      styles.modalCourseChipText,
                      isDark && { color: '#CBD5E1' },
                      noteCourseId === c.id && [
                        styles.modalCourseChipTextActive,
                        isDark && { color: '#6EE7B7' },
                      ],
                    ]}
                  >
                    {c.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text
              style={[
                styles.modalLabel,
                { color: isDark ? '#CBD5E1' : '#1E293B' },
              ]}
            >
              Anotações e código
            </Text>
            <TextInput
              style={[
                styles.modalTextarea,
                {
                  backgroundColor: isDark ? '#233831' : '#F3F5F3',
                  color: isDark ? '#FFFFFF' : '#1E293B',
                },
              ]}
              value={noteContent}
              onChangeText={setNoteContent}
              placeholder="Escreva seus aprendizados aqui..."
              placeholderTextColor="#94A3B8"
              multiline
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSaveNote}
              activeOpacity={0.85}
            >
              <Check size={18} color="#FFFFFF" strokeWidth={2.6} />
              <Text style={styles.modalSaveBtnText}>SALVAR ANOTAÇÃO</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalCancelBtn,
                {
                  backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                  borderColor: isDark ? '#334155' : '#CBD5E1',
                  borderBottomColor: isDark ? '#0F172A' : '#94A3B8',
                },
              ]}
              onPress={() => setIsNoteModalVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={[styles.modalCancelBtnText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                CANCELAR
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: GERENCIADOR DE SCRIPTS DA KODA IDE (MÚLTIPLOS CÓDIGOS)             */}
      {/* ========================================================================= */}
      <Modal
        visible={isProjectsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setIsProjectsModalVisible(false);
          setIsCreatingNewScript(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              setIsProjectsModalVisible(false);
              setIsCreatingNewScript(false);
            }}
            accessible={false}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? '#1A2722' : '#FFFFFF', maxHeight: '82%' },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <FolderOpen size={22} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                <Text
                  style={[
                    styles.modalTitle,
                    { color: isDark ? '#FFFFFF' : '#1E293B' },
                  ]}
                >
                  Meus Scripts ({savedPlaygroundProjects.length})
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => {
                  setIsProjectsModalVisible(false);
                  setIsCreatingNewScript(false);
                }}
                activeOpacity={0.7}
              >
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>

            {isCreatingNewScript ? (
              <View style={{ gap: 12, paddingVertical: 6 }}>
                <Text
                  style={[
                    styles.modalLabel,
                    { color: isDark ? '#CBD5E1' : '#1E293B', marginBottom: 2 },
                  ]}
                >
                  Nome do novo script:
                </Text>
                <TextInput
                  style={[
                    styles.modalInput,
                    {
                      backgroundColor: isDark ? '#233831' : '#F3F5F3',
                      color: isDark ? '#FFFFFF' : '#1E293B',
                    },
                  ]}
                  value={newScriptTitle}
                  onChangeText={setNewScriptTitle}
                  placeholder="Ex: Minha Calculadora"
                  placeholderTextColor="#94A3B8"
                  autoFocus
                />

                <Text
                  style={[
                    styles.modalLabel,
                    { color: isDark ? '#CBD5E1' : '#1E293B', marginTop: 4 },
                  ]}
                >
                  Linguagem de programação:
                </Text>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <TouchableOpacity
                    style={[
                      styles.langSelectPill,
                      {
                        backgroundColor: isDark ? '#233831' : '#F3F5F3',
                        borderColor: isDark ? '#334155' : '#E2E8F0',
                      },
                      newScriptLang === 'python' && [
                        styles.langSelectPillActive,
                        isDark && { backgroundColor: '#064E3B', borderColor: '#10B981' },
                      ],
                    ]}
                    onPress={() => setNewScriptLang('python')}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.langSelectPillText,
                        isDark && { color: '#CBD5E1' },
                        newScriptLang === 'python' && [
                          styles.langSelectPillTextActive,
                          isDark && { color: '#6EE7B7' },
                        ],
                      ]}
                    >
                      🐍 Python 3
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.langSelectPill,
                      {
                        backgroundColor: isDark ? '#233831' : '#F3F5F3',
                        borderColor: isDark ? '#334155' : '#E2E8F0',
                      },
                      newScriptLang === 'javascript' && [
                        styles.langSelectPillActive,
                        isDark && { backgroundColor: '#064E3B', borderColor: '#10B981' },
                      ],
                    ]}
                    onPress={() => setNewScriptLang('javascript')}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.langSelectPillText,
                        isDark && { color: '#CBD5E1' },
                        newScriptLang === 'javascript' && [
                          styles.langSelectPillTextActive,
                          isDark && { color: '#6EE7B7' },
                        ],
                      ]}
                    >
                      ⚡ JavaScript
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={[styles.modalSaveBtn, { marginTop: 14 }]}
                  onPress={handleCreateNewScript}
                  activeOpacity={0.85}
                >
                  <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
                  <Text style={styles.modalSaveBtnText}>CRIAR E ABRIR</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modalCancelBtn,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                      borderColor: isDark ? '#334155' : '#CBD5E1',
                      borderBottomColor: isDark ? '#0F172A' : '#94A3B8',
                    },
                  ]}
                  onPress={() => setIsCreatingNewScript(false)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.modalCancelBtnText,
                      { color: isDark ? '#94A3B8' : '#64748B' },
                    ]}
                  >
                    VOLTAR À LISTA
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.newScriptModalBtn}
                  onPress={() => setIsCreatingNewScript(true)}
                  activeOpacity={0.85}
                >
                  <PlusCircle size={18} color="#FFFFFF" strokeWidth={2.4} />
                  <Text style={styles.newScriptModalBtnText}>
                    + CRIAR NOVO SCRIPT
                  </Text>
                </TouchableOpacity>

                <ScrollView
                  style={{ maxHeight: 320 }}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8, paddingBottom: 10 }}
                >
                  {savedPlaygroundProjects.map((proj) => {
                    const isCurrent = proj.id === currentProjectId;
                    return (
                      <View
                        key={proj.id}
                        style={[
                          styles.scriptListItem,
                          {
                            backgroundColor: isDark ? '#233831' : '#F8FAFC',
                            borderColor: isCurrent
                              ? '#07865E'
                              : isDark
                              ? '#2E4C41'
                              : '#E2E8F0',
                            borderWidth: isCurrent ? 2 : 1,
                          },
                        ]}
                      >
                        <TouchableOpacity
                          style={{ flex: 1 }}
                          onPress={() => handleSelectScript(proj)}
                          activeOpacity={0.7}
                        >
                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <FileCode2
                              size={16}
                              color={isCurrent ? '#07865E' : '#64748B'}
                              strokeWidth={2.4}
                            />
                            <Text
                              style={[
                                styles.scriptItemTitle,
                                {
                                  color: isDark ? '#FFFFFF' : '#1E293B',
                                  fontFamily: isCurrent
                                    ? 'Nunito-Black'
                                    : 'Nunito-Bold',
                                },
                              ]}
                            >
                              {proj.title}
                            </Text>
                          </View>

                          <View
                            style={{
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 8,
                              marginTop: 4,
                            }}
                          >
                            <View
                              style={[
                                styles.scriptLangBadge,
                                {
                                  backgroundColor:
                                    proj.lang === 'python'
                                      ? isDark
                                        ? '#422006'
                                        : '#FEF3C7'
                                      : isDark
                                      ? '#1E3A8A'
                                      : '#DBEAFE',
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.scriptLangBadgeText,
                                  {
                                    color:
                                      proj.lang === 'python'
                                        ? isDark
                                          ? '#FDE68A'
                                          : '#B45309'
                                        : isDark
                                        ? '#93C5FD'
                                        : '#1D4ED8',
                                  },
                                ]}
                              >
                                {proj.lang === 'python' ? 'Python' : 'JavaScript'}
                              </Text>
                            </View>
                            <Text style={[styles.scriptItemDate, isDark && { color: '#94A3B8' }]}>
                              {proj.updatedAt || 'Salvo offline'}
                            </Text>
                          </View>
                        </TouchableOpacity>

                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          {isCurrent ? (
                            <View style={styles.activePillBadge}>
                              <Text style={styles.activePillBadgeText}>ABERTO</Text>
                            </View>
                          ) : (
                            <TouchableOpacity
                              style={[styles.openScriptBtn, isDark && { backgroundColor: '#064E3B' }]}
                              onPress={() => handleSelectScript(proj)}
                              activeOpacity={0.8}
                            >
                              <Text style={[styles.openScriptBtnText, isDark && { color: '#6EE7B7' }]}>
                                ABRIR
                              </Text>
                            </TouchableOpacity>
                          )}

                          <TouchableOpacity
                            onPress={() => handleDeleteScript(proj.id, proj.title)}
                            activeOpacity={0.7}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Trash2 size={16} color="#EF4444" strokeWidth={2.2} />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: SELETOR DE LINGUAGEM DA KODA IDE ("Python 3" / "JavaScript")       */}
      {/* ========================================================================= */}
      <Modal
        visible={isLanguageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsLanguageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setIsLanguageModalVisible(false)}
            accessible={false}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? '#1A2722' : '#FFFFFF' },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Code2 size={20} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                <Text
                  style={[
                    styles.modalTitle,
                    { color: isDark ? '#FFFFFF' : '#1E293B' },
                  ]}
                >
                  Escolher linguagem
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsLanguageModalVisible(false)}
                activeOpacity={0.7}
                accessibilityLabel="Fechar seletor de linguagem"
              >
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10 }}>
              {IDE_LANGUAGE_OPTIONS.map((opt) => {
                const isSelected = language === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    style={[
                      styles.langOptionModalCard,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? '#064E3B'
                            : '#E9F8EF'
                          : isDark
                          ? '#233831'
                          : '#F8FAFC',
                        borderColor: isSelected
                          ? '#10B981'
                          : isDark
                          ? '#2E4C41'
                          : '#E2E8F0',
                      },
                    ]}
                    onPress={() => handleSelectLanguage(opt.id)}
                    activeOpacity={0.82}
                  >
                    <View
                      style={[
                        styles.langOptionBadge,
                        {
                          backgroundColor: isSelected
                            ? '#07865E'
                            : isDark
                            ? '#1A2722'
                            : '#E2E8F0',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.langOptionBadgeText,
                          {
                            color: isSelected
                              ? '#FFFFFF'
                              : isDark
                              ? '#CBD5E1'
                              : '#334155',
                          },
                        ]}
                      >
                        {opt.badgeText}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.langOptionTitle,
                          {
                            color: isSelected
                              ? isDark
                                ? '#6EE7B7'
                                : '#07865E'
                              : isDark
                              ? '#F8FAFC'
                              : '#1E293B',
                          },
                        ]}
                      >
                        {opt.label} ({opt.extension})
                      </Text>
                      <Text
                        style={[
                          styles.langOptionDesc,
                          { color: isDark ? '#94A3B8' : '#64748B' },
                        ]}
                      >
                        {opt.description}
                      </Text>
                    </View>
                    {isSelected && (
                      <Check size={18} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.8} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL: FILTRO DE CURSOS DO MEU CADERNO ("Todos os cursos")                */}
      {/* ========================================================================= */}
      <Modal
        visible={isCourseFilterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCourseFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setIsCourseFilterModalVisible(false)}
            accessible={false}
          />
          <View
            style={[
              styles.modalCard,
              { backgroundColor: isDark ? '#1A2722' : '#FFFFFF', maxHeight: '78%' },
            ]}
          >
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Filter size={20} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                <Text
                  style={[
                    styles.modalTitle,
                    { color: isDark ? '#FFFFFF' : '#1E293B' },
                  ]}
                >
                  Filtrar por curso
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsCourseFilterModalVisible(false)}
                activeOpacity={0.7}
                accessibilityLabel="Fechar filtro de cursos"
              >
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingBottom: 6 }}
            >
              {notebookFilterChips.map((option) => {
                const isSelected = selectedCourseFilter === option.id;
                const displayTitle =
                  option.id === 'all' ? ALL_COURSES_FILTER_LABEL : option.title;
                return (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.courseFilterOptionRow,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? '#064E3B'
                            : '#E9F8EF'
                          : isDark
                          ? '#233831'
                          : '#F8FAFC',
                        borderColor: isSelected
                          ? '#10B981'
                          : isDark
                          ? '#2E4C41'
                          : '#E2E8F0',
                      },
                    ]}
                    onPress={() => {
                      setSelectedCourseFilter(option.id);
                      setIsCourseFilterModalVisible(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text
                        style={[
                          styles.courseFilterOptionTitle,
                          {
                            color: isSelected
                              ? isDark
                                ? '#6EE7B7'
                                : '#07865E'
                              : isDark
                              ? '#F8FAFC'
                              : '#1E293B',
                          },
                        ]}
                      >
                        {displayTitle}
                      </Text>
                      <Text
                        style={[
                          styles.courseFilterOptionCount,
                          { color: isDark ? '#94A3B8' : '#64748B' },
                        ]}
                      >
                        ({option.count})
                      </Text>
                    </View>
                    {isSelected && (
                      <Check size={18} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.8} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  capaContainer: {
    position: 'relative',
    paddingBottom: 16,
  },
  capaBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 174,
    backgroundColor: '#07865E',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  capaContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  backButton: {
    width: 42,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 27,
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  headerSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#D4F8E7',
    marginTop: 1,
  },
  segmentedTabWrap: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
    borderRadius: 16,
    padding: 4,
    gap: 6,
  },
  segmentedTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 12,
    gap: 6,
  },
  segmentedTabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentedTabText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    color: '#FFFFFF',
  },
  segmentedTabTextActive: {
    fontFamily: 'Nunito-Black',
    color: '#07865E',
  },
  tabContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 14,
  },
  // Koda IDE Styles
  projectCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
  },
  projectHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  projectIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#E9F8EF',
    borderBottomWidth: 3,
    borderColor: '#BCEBD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  projectInfoCol: {
    flex: 1,
  },
  projectNameInput: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    padding: 0,
  },
  savedStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  savedStatusText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  moreIconBtn: {
    padding: 6,
  },
  projectDivider: {
    height: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    marginVertical: 12,
  },
  projectBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 8,
  },
  langPickerText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
  },
  ideFileTabsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  ideFileTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: 185,
  },
  ideFileTabText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 12,
  },
  ideAddFileTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  ideAddFileTabText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#07865E',
  },
  langOptionModalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  langOptionBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langOptionBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
  },
  langOptionTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
  },
  langOptionDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  clearScreenText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#07865E',
  },
  codeEditorContainer: {
    backgroundColor: '#172C28',
    borderRadius: 22,
    overflow: 'hidden',
  },
  editorTopBar: {
    height: 42,
    backgroundColor: '#213B34',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  activeFileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activeFileName: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    color: '#FFFFFF',
  },
  editorBody: {
    flexDirection: 'row',
    padding: 12,
    minHeight: 160,
  },
  lineNumberCol: {
    width: 24,
    marginRight: 10,
    alignItems: 'flex-end',
  },
  lineNumberText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 22,
    color: '#88A69A',
  },
  codeInput: {
    flex: 1,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    lineHeight: 22,
    color: '#E4F3EA',
    padding: 0,
  },
  syntaxChipsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  syntaxChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  syntaxChipText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    color: '#07865E',
  },
  runButton: {
    flex: 1.35,
    height: 46,
    paddingHorizontal: 14,
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderColor: '#147653',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  runButtonText: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#FFFFFF',
  },
  terminalContainer: {
    backgroundColor: '#142421',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#213B34',
    overflow: 'hidden',
  },
  terminalHeader: {
    height: 36,
    backgroundColor: '#1A2E2A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  terminalTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  terminalTitle: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#88A69A',
  },
  clearTerminalText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#88A69A',
  },
  terminalBody: {
    padding: 12,
    gap: 4,
    minHeight: 70,
  },
  terminalLine: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11,
    lineHeight: 18,
    color: '#CBD5E1',
  },
  stopTerminalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: 'rgba(248, 113, 113, 0.14)',
  },
  stopTerminalText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#F87171',
  },
  terminalInputBox: {
    borderTopWidth: 1,
    borderTopColor: '#213B34',
    backgroundColor: '#0F1C19',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  terminalPromptHint: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#FBBF24',
  },
  terminalInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  terminalPromptInput: {
    flex: 1,
    height: 38,
    backgroundColor: '#172C28',
    borderWidth: 1,
    borderColor: '#2D5248',
    borderRadius: 10,
    paddingHorizontal: 10,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: '#F8FAFC',
  },
  terminalSendBtn: {
    height: 38,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#07865E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  terminalSendBtnText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#FFFFFF',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    gap: 12,
  },
  tipTextCol: {
    flex: 1,
    gap: 2,
  },
  tipTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#07865E',
  },
  tipDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#147653',
    lineHeight: 16,
  },
  // Notebook Styles
  offlineNoticeCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 8,
  },
  offlineNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  offlineIconBox: {
    width: 44,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#E9F8EF',
    borderBottomWidth: 3,
    borderColor: '#BCEBD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  offlineNoticeTextCol: {
    flex: 1,
  },
  offlineNoticeTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 17,
  },
  offlineNoticeCount: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
  },
  offlineNoticeDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
  },
  createNoteCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 10,
  },
  createNoteTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 17,
  },
  createNoteSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#147653',
  },
  newNoteButton: {
    height: 46,
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderColor: '#147653',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  newNoteButtonText: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#FFFFFF',
  },
  notesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  notesSectionTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
  },
  notesSectionCount: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 11,
    color: '#667386',
  },
  noteCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 8,
  },
  noteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  noteCourseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9F8EF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  noteCourseText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#147653',
  },
  noteActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noteActionBtn: {
    padding: 4,
  },
  noteTitleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 17,
  },
  noteContentText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 18,
  },
  noteFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  noteDateText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 10,
    color: '#667386',
  },
  savedOfflineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  savedOfflineText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 10,
    color: '#147653',
  },
  emptyNotesWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
    gap: 10,
  },
  emptyNotesText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
  },
  createNoteButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  freeNoteQuickBtn: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: '#07865E',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  freeNoteQuickBtnText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#07865E',
  },
  notebookSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  notebookSearchInput: {
    flex: 1,
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    paddingVertical: 0,
  },
  courseFilterDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  courseFilterDropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  courseFilterDropdownText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
    flex: 1,
  },
  courseFilterOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  courseFilterOptionTitle: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
  },
  courseFilterOptionCount: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
  },
  notebookFilterChipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  notebookFilterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  notebookFilterChipText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 12,
  },
  notebookGroupWrap: {
    gap: 10,
    marginTop: 4,
  },
  notebookFolderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  notebookFolderTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  notebookFolderTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
  },
  notebookFolderSubtitle: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
  },
  notebookModuleSection: {
    gap: 8,
    paddingLeft: 4,
  },
  notebookModuleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
    paddingTop: 4,
  },
  notebookModuleDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  notebookModuleTitleText: {
    flex: 1,
    fontFamily: 'Nunito-Black',
    fontSize: 12,
  },
  notebookModuleCountText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 11,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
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
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
  },
  modalLabel: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
  },
  modalInput: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
  },
  modalCourseScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  modalCourseChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F3F5F3',
  },
  modalCourseChipActive: {
    backgroundColor: '#07865E',
  },
  modalCourseChipText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#667386',
  },
  modalCourseChipTextActive: {
    color: '#FFFFFF',
  },
  modalTextarea: {
    height: 100,
    borderRadius: 12,
    padding: 12,
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
  },
  modalSaveBtn: {
    width: '100%',
    height: 52,
    backgroundColor: '#10B981',
    borderBottomWidth: 4,
    borderBottomColor: '#059669',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  modalSaveBtnText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  modalCancelBtn: {
    width: '100%',
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  // Estilos da Gestão de Múltiplos Scripts e Botão Salvar
  contextualBanner: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    padding: 14,
    gap: 8,
    marginBottom: 4,
  },
  contextualBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contextualBannerTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#1D4ED8',
  },
  contextualBannerText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#3B82F6',
    lineHeight: 18,
  },
  contextualBackBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 6,
    marginTop: 4,
  },
  contextualBackBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#1D4ED8',
  },
  saveToastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    borderColor: '#10B981',
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 8,
  },
  saveToastText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#065F46',
  },
  scriptsFolderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9F8EF',
    borderWidth: 1,
    borderColor: '#BCEBD2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  scriptsFolderBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#07865E',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  saveButton: {
    flex: 1,
    height: 46,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: '#CBD5E1',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveButtonSaved: {
    backgroundColor: '#E9F8EF',
    borderColor: '#BCEBD2',
  },
  saveButtonText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
    color: '#334155',
  },
  saveButtonTextSaved: {
    color: '#07865E',
  },
  newScriptModalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderColor: '#147653',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
    marginBottom: 12,
  },
  newScriptModalBtnText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#FFFFFF',
  },
  scriptListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    justifyContent: 'space-between',
  },
  scriptItemTitle: {
    fontSize: 14,
  },
  scriptItemDate: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#94A3B8',
  },
  scriptLangBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  scriptLangBadgeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
  },
  activePillBadge: {
    backgroundColor: '#07865E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activePillBadgeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
    color: '#FFFFFF',
  },
  openScriptBtn: {
    backgroundColor: '#E9F8EF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  openScriptBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
    color: '#07865E',
  },
  langSelectPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  langSelectPillActive: {
    borderColor: '#07865E',
    borderWidth: 2,
    backgroundColor: '#E9F8EF',
  },
  langSelectPillText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    color: '#64748B',
  },
  langSelectPillTextActive: {
    fontFamily: 'Nunito-Black',
    color: '#07865E',
  },
  // --- Estilos da Aba Dicionário Dev ---
  dictionaryTrophyBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dictionarySearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  dictionarySearchInput: {
    flex: 1,
    fontFamily: 'Nunito-Medium',
    fontSize: 14,
    paddingVertical: 0,
  },
  dictionaryClearBtn: {
    padding: 4,
  },
  dictionaryChipsRow: {
    paddingHorizontal: 16,
    gap: 8,
    paddingBottom: 12,
  },
  dictionaryCategoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  dictionaryCategoryChipText: {
    fontFamily: 'Nunito-SemiBold',
    fontSize: 12,
  },
  emptyDictionaryBox: {
    marginHorizontal: 16,
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  emptyDictionaryTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    marginTop: 12,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyDictionaryText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  btnExploreLessons: {
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderBottomColor: '#055A3F',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  btnExploreLessonsText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  dictionaryCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dictionaryCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  dictionaryTermText: {
    flex: 1,
    fontFamily: 'Nunito-Black',
    fontSize: 16,
  },
  dictionaryCategoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  dictionaryCategoryBadgeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
  },
  dictionaryDefinitionText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13.5,
    lineHeight: 19,
    marginBottom: 12,
  },
  dictionaryCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
  },
  dictionaryOriginBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    marginRight: 8,
  },
  dictionaryOriginText: {
    fontFamily: 'Nunito-Medium',
    fontSize: 11,
  },
  dictionaryUnlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dictionaryUnlockedDateText: {
    fontFamily: 'Nunito-SemiBold',
    fontSize: 11,
    color: '#10B981',
  },
  // --- Estilos de Snippets Iniciais (Onboarding Koda IDE) ---
  snippetsContainer: {
    marginHorizontal: 16,
    marginBottom: 12,
    gap: 8,
  },
  snippetsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  snippetsHeaderTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 12.5,
  },
  snippetsScrollRow: {
    gap: 10,
    paddingRight: 16,
  },
  snippetCard: {
    width: 170,
    borderRadius: 14,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 10,
    gap: 4,
  },
  snippetTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  snippetBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  snippetBadgeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
  },
  snippetInsertLink: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#07865E',
  },
  snippetTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
  },
  snippetDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    lineHeight: 15,
  },
});
