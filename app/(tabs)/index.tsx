import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Download,
  Trash2,
  Check,
  Star,
  BookOpen,
  X,
  Sparkles,
  ShieldCheck,
  Trophy,
  Lock,
  Zap,
  ChevronDown,
  Play,
  Repeat2,
  Flag,
  Award,
  Target,
  Flame,
  Code2,
  Pause,
  RotateCcw,
  ChevronRight,
} from 'lucide-react-native';

import { useAppStore } from '../../src/store/useAppStore';
import { useProgressStore } from '../../src/state/progress';
import { computeLessonStatus, calculateModuleProgress } from '../../src/services/progress';
import { getTrackTheme } from '../../src/theme/tracks';
import { COURSES_DATA, Course, Lesson, Module, CAREER_PATHS, CareerPath, getTrackWithContinuousLevels } from '../../src/data/coursesData';
import { KodaMascot } from '../../src/components/KodaMascot';
import { useTheme } from '../../src/theme/useTheme';
import { TechIcon, getTechNameFromTitle } from '../../src/components/TechIcon';
import { KodaFeedbackModal } from '../../src/components/KodaFeedbackModal';
import { OnboardingModal } from '../../src/components/OnboardingModal';

export default function LearnScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();

  const {
    user,
    xp,
    streak,
    activeCareerPathId,
    setActiveCareerPath,
    setActiveCourse,
    careerPathLevels,
    downloadedModules,
    downloadModule,
    removeModuleDownload,
    completedLessons,
  } = useAppStore();

  const { lessons, hasSeenOnboarding, setHasSeenOnboarding } = useProgressStore();

  // Garante que se não houver usuário logado e houver lições residuais deslogadas, resete o store
  useEffect(() => {
    if (!user && Object.keys(lessons).length > 0) {
      useProgressStore.getState().resetAll();
    }
  }, [user]);

  const [downloadingModuleId, setDownloadingModuleId] = useState<string | null>(null);
  const [courseModalVisible, setCourseModalVisible] = useState(false);
  const [guideModalModule, setGuideModalModule] = useState<Module | null>(null);
  const [selectedModuleIdx, setSelectedModuleIdx] = useState(0);

  const [feedbackModal, setFeedbackModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const activeCareer =
    CAREER_PATHS.find((p) => p.id === (activeCareerPathId || 'letramento-digital')) || CAREER_PATHS[0];

  const activeCourse =
    COURSES_DATA.find((c) => c.id === activeCareer.primaryCourseId) || COURSES_DATA[0];

  const currentPathLevel = (careerPathLevels && careerPathLevels[activeCareer.id]) || 1;
  const continuousActiveCourse = getTrackWithContinuousLevels(activeCourse, currentPathLevel);

  // Auto-posiciona no módulo que contém a lição ativa pendente
  useEffect(() => {
    const activeModIdx = continuousActiveCourse.modules.findIndex((m) =>
      m.lessons.some((l) => lessons[l.id]?.status !== 'completed')
    );
    if (activeModIdx >= 0) {
      setSelectedModuleIdx(activeModIdx);
    }
  }, [activeCareerPathId, continuousActiveCourse.modules]);

  const currentModule =
    continuousActiveCourse.modules[selectedModuleIdx] || continuousActiveCourse.modules[0];

  const handlePressLesson = (lesson: Lesson, isLocked: boolean) => {
    if (isLocked) {
      setFeedbackModal({
        visible: true,
        title: 'Lição Bloqueada 🔒',
        message: 'Complete as lições anteriores para desbloquear este nó e avançar no seu aprendizado!',
        type: 'info',
        confirmText: 'VOU CONCLUIR',
        onConfirm: () => setFeedbackModal((prev) => ({ ...prev, visible: false })),
      });
      return;
    }

    router.push({
      pathname: '/lesson/[id]',
      params: { id: lesson.id },
    });
  };

  const isDownloadedCurrentModule = Boolean(
    downloadedModules && downloadedModules[currentModule.id]
  );

  const isModuleLocked = (modIdx: number) => {
    if (modIdx === 0) return false;
    const prevMod = continuousActiveCourse.modules[modIdx - 1];
    if (!prevMod) return false;
    return !prevMod.lessons.every(
      (l) => lessons[l.id]?.status === 'completed' || completedLessons?.includes(l.id)
    );
  };

  const handleToggleDownloadModule = async (moduleId: string, moduleTitle: string, moduleOrder: number) => {
    const isDownloaded = Boolean(downloadedModules && downloadedModules[moduleId]);
    const isFutureLockedModule = isModuleLocked(moduleOrder - 1);

    if (isDownloaded) {
      setFeedbackModal({
        visible: true,
        title: 'Módulo Salvo Offline 📦',
        message: `O Módulo ${moduleOrder} ("${moduleTitle}") está salvo no seu aparelho para uso sem internet. Deseja remover os arquivos deste módulo para liberar espaço?`,
        type: 'info',
        confirmText: 'REMOVER MÓDULO',
        cancelText: 'MANTER SALVO',
        onConfirm: async () => {
          setFeedbackModal((prev) => ({ ...prev, visible: false }));
          setDownloadingModuleId(moduleId);
          await removeModuleDownload(moduleId);
          setDownloadingModuleId(null);
        },
        onCancel: () => {
          setFeedbackModal((prev) => ({ ...prev, visible: false }));
        },
      });
    } else {
      try {
        setDownloadingModuleId(moduleId);
        await downloadModule(moduleId);
        setFeedbackModal({
          visible: true,
          title: 'Módulo Salvo Offline! 🎉',
          message: isFutureLockedModule
            ? `O Módulo ${moduleOrder} ("${moduleTitle}") foi pré-baixado no seu aparelho! Ele continua bloqueado na trilha até você concluir os módulos anteriores, mas estará pronto para jogar offline assim que for liberado.`
            : `O Módulo ${moduleOrder} ("${moduleTitle}") foi baixado com sucesso! Todas as lições e exercícios dele estão prontos para você estudar sem conexão com a internet.`,
          type: 'success',
          confirmText: 'EXCELENTE',
          onConfirm: () => setFeedbackModal((prev) => ({ ...prev, visible: false })),
        });
      } catch {
        setFeedbackModal({
          visible: true,
          title: 'Falha no Download',
          message: 'Não foi possível baixar o módulo no momento. Tente novamente.',
          type: 'error',
          confirmText: 'OK',
          onConfirm: () => setFeedbackModal((prev) => ({ ...prev, visible: false })),
        });
      } finally {
        setDownloadingModuleId(null);
      }
    }
  };

  const isProgramacao = activeCareer.id === 'programacao-do-zero';

  return (
    <SafeAreaView
      style={[styles.safeContainer, { backgroundColor: isDark ? '#0F172A' : '#FCFCF8' }]}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================================= */}
        {/* 1. CAPA KODA OFICIAL (FIGMA 111:451)                                      */}
        {/* ========================================================================= */}
        <View style={[styles.capaKodaContainer, { backgroundColor: '#07865E' }]}>
          {/* Barra Superior de Identidade Koda: XP, Logo e Streak */}
          <View style={styles.topStatusRow}>
            {/* Pill XP */}
            <View style={styles.xpPill}>
              <Target size={15} color="#07865E" strokeWidth={2.5} />
              <Text style={styles.xpPillText}>{(xp || 0).toLocaleString('pt-BR')} XP</Text>
            </View>

            {/* Logo Central Koda */}
            <Text style={styles.logoKodaText}>koda</Text>

            {/* Pill Ofensiva (Streak) */}
            <View style={styles.streakPill}>
              <Flame size={15} color="#A96521" fill="#A96521" />
              <Text style={styles.streakPillText}>
                {streak || 0} {streak === 1 ? 'dia' : 'dias'}
              </Text>
            </View>
          </View>

          {/* Seção de Boas-Vindas */}
          <View style={styles.welcomeBox}>
            <Text style={styles.welcomeTitle}>Bora evoluir, Koder?</Text>
            <Text style={styles.welcomeSubtitle}>
              {isProgramacao
                ? 'Uma linha de código. Um passo a mais.'
                : 'Tecnologia no seu ritmo. Um passo a mais.'}
            </Text>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 2. JORNADA DE DESENVOLVIMENTO (FIGMA 111:472)                             */}
        {/* ========================================================================= */}
        <View style={styles.bodyContainer}>
          {/* Cabeçalho da Trilha */}
          <View style={styles.trackHeaderBox}>
            <View style={styles.trackHeaderTitleRow}>
              <Text style={[styles.sectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                {isProgramacao ? 'Sua jornada dev' : 'Sua jornada digital'}
              </Text>
            </View>

            {/* Seletor de Trilha (Pill Verde Claro - Figma 111:476) */}
            <TouchableOpacity
              style={[
                styles.trackSelectorPill,
                { backgroundColor: isDark ? '#1E293B' : '#E9F8EF' },
              ]}
              onPress={() => setCourseModalVisible(true)}
              activeOpacity={0.85}
            >
              <Text style={[styles.trackSelectorText, isDark && { color: '#34D399' }]} numberOfLines={1}>
                {activeCareer.title}
              </Text>
              <ChevronDown size={14} color={isDark ? '#34D399' : '#066448'} strokeWidth={2.8} />
            </TouchableOpacity>

            {/* Indicador do Capítulo / Módulo e Ações Por Módulo */}
            <View style={styles.chapterRow}>
              <View style={styles.chapterTitleWrap}>
                <Text
                  style={[styles.chapterMonoText, isDark && { color: '#34D399' }]}
                  numberOfLines={1}
                >
                  {String(selectedModuleIdx + 1).padStart(2, '0')} / {currentModule.title.replace(/^Módulo\s*\d+:\s*/i, '')}
                </Text>
              </View>

              <View style={styles.moduleActionRow}>
                {/* Botão Guia do Módulo */}
                <TouchableOpacity
                  onPress={() => setGuideModalModule(currentModule)}
                  activeOpacity={0.7}
                  style={[
                    styles.guideBtnRow,
                    isDark && { backgroundColor: '#1E293B', borderColor: '#334155' },
                  ]}
                  accessibilityLabel="Guia de revisão do módulo"
                >
                  <BookOpen size={12} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                  <Text style={[styles.guideBtnText, isDark && { color: '#34D399' }]}>Guia</Text>
                </TouchableOpacity>

                {/* Botão de Download Específico Por Módulo (liberado inclusive para pré-download de módulos futuros) */}
                <TouchableOpacity
                  style={[
                    styles.downloadModuleBtn,
                    isDark && { backgroundColor: '#1E293B', borderColor: '#334155' },
                    isDownloadedCurrentModule && {
                      backgroundColor: isDark ? '#064E3B' : '#ECFDF5',
                      borderColor: '#10B981',
                    },
                  ]}
                  onPress={() =>
                    handleToggleDownloadModule(
                      currentModule.id,
                      currentModule.title.replace(/^Módulo\s*\d+:\s*/i, ''),
                      selectedModuleIdx + 1
                    )
                  }
                  activeOpacity={0.8}
                  accessibilityLabel={
                    isDownloadedCurrentModule
                      ? `Módulo ${selectedModuleIdx + 1} salvo offline. Toque para gerenciar`
                      : `Baixar Módulo ${selectedModuleIdx + 1} para estudar offline`
                  }
                >
                  {downloadingModuleId === currentModule.id ? (
                    <ActivityIndicator size="small" color="#07865E" />
                  ) : isDownloadedCurrentModule ? (
                    <Check size={12} color="#10B981" strokeWidth={3} />
                  ) : (
                    <Download size={12} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.5} />
                  )}
                  <Text
                    style={[
                      styles.downloadModuleBtnText,
                      isDark && { color: '#CBD5E1' },
                      isDownloadedCurrentModule && { color: isDark ? '#34D399' : '#047857' },
                    ]}
                  >
                    {isDownloadedCurrentModule
                      ? `Mód. ${selectedModuleIdx + 1} Salvo`
                      : `Baixar Mód. ${selectedModuleIdx + 1}`}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Carrossel de Módulos (Se houver múltiplos) */}
            {continuousActiveCourse.modules.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.moduleScrollRow}
              >
                {continuousActiveCourse.modules.map((mod, mIdx) => {
                  const isSel = mIdx === selectedModuleIdx;
                  const isCompleted = mod.lessons.every((l) => lessons[l.id]?.status === 'completed');
                  const isModSaved = Boolean(
                    downloadedModules && downloadedModules[mod.id]
                  );
                  const isModLocked = isModuleLocked(mIdx);

                  return (
                    <TouchableOpacity
                      key={mod.id}
                      style={[
                        styles.moduleChip,
                        {
                          backgroundColor: isSel
                            ? '#07865E'
                            : isDark
                            ? '#1E293B'
                            : '#F1F5F9',
                          borderColor: isSel
                            ? '#066448'
                            : isDark
                            ? '#334155'
                            : '#E2E8F0',
                        },
                      ]}
                      onPress={() => setSelectedModuleIdx(mIdx)}
                      activeOpacity={0.8}
                    >
                      {isCompleted ? (
                        <Check
                          size={12}
                          color={isSel ? '#FFFFFF' : '#10B981'}
                          strokeWidth={3}
                          style={{ marginRight: 4 }}
                        />
                      ) : isModSaved ? (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 4, gap: 2 }}>
                          <Download
                            size={11}
                            color={isSel ? '#A7F3D0' : '#10B981'}
                            strokeWidth={2.8}
                          />
                          {isModLocked && (
                            <Lock
                              size={9}
                              color={isSel ? '#FFFFFF' : '#94A3B8'}
                              strokeWidth={2.4}
                            />
                          )}
                        </View>
                      ) : isModLocked ? (
                        <Lock
                          size={10}
                          color={isSel ? '#FFFFFF' : '#94A3B8'}
                          strokeWidth={2.4}
                          style={{ marginRight: 4 }}
                        />
                      ) : null}
                      <Text
                        style={[
                          styles.moduleChipText,
                          { color: isSel ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569' },
                          isSel && { fontWeight: '900' },
                        ]}
                      >
                        Módulo {mIdx + 1}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
          </View>

          {/* ========================================================================= */}
          {/* 3. TRILHA DE MISSÕES VERTICAL (FIGMA 111:482)                              */}
          {/* ========================================================================= */}
          <View style={styles.missionsTimelineContainer}>
            {/* Linha vertical conectora de fundo */}
            <View style={[styles.timelineVerticalLine, isDark && { backgroundColor: '#334155' }]} />

            {/* Renderização Sequencial das Lições do Módulo */}
            {currentModule.lessons.map((lesson, lIdx) => {
              const lessonStatus = computeLessonStatus(
                lesson.id,
                selectedModuleIdx,
                lIdx,
                continuousActiveCourse.modules,
                lessons
              );

              const userHasCompleted = Boolean(completedLessons && completedLessons.includes(lesson.id));
              const isCompleted = lessonStatus === 'completed' && userHasCompleted;
              const isLocked = !isCompleted && (lessonStatus === 'locked' || (!userHasCompleted && lIdx > 0 && !completedLessons?.includes(currentModule.lessons[lIdx - 1]?.id)));
              const isCurrent = !isCompleted && !isLocked;

              // 1. LIÇÃO CONCLUÍDA (Figma 111:485)
              if (isCompleted) {
                return (
                  <TouchableOpacity
                    key={lesson.id}
                    style={styles.completedStepRow}
                    onPress={() => handlePressLesson(lesson, false)}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[
                        styles.completedNodeBox,
                        isDark && {
                          backgroundColor: '#132E27',
                          borderColor: '#1F4D41',
                        },
                      ]}
                    >
                      <Check size={22} color={isDark ? '#34D399' : '#07865E'} strokeWidth={3} />
                    </View>
                    <View style={styles.completedTextBox}>
                      <Text
                        style={[styles.completedLessonTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                        numberOfLines={1}
                      >
                        {lesson.title}
                      </Text>
                      <Text style={[styles.completedLessonSub, isDark && { color: '#34D399' }]}>Concluída · Toque para revisar</Text>
                    </View>
                  </TouchableOpacity>
                );
              }

              // 2. LIÇÃO ATIVA EXPANDIDA (Figma 111:491 - "VOCÊ ESTÁ AQUI" OU "EM ANDAMENTO")
              if (isCurrent) {
                const lessonProgress = lessons[lesson.id];
                const isLessonPaused = !isCompleted && lessonProgress?.status === 'in_progress';
                const savedStepNumber = (lessonProgress?.lastStepIndex ?? 0) + 1;
                const hasStartedSteps = (lessonProgress?.lastStepIndex ?? 0) > 0;

                const codeSnippetText =
                  lesson.codeSnippet ||
                  (isProgramacao
                    ? `if vontade_de_aprender:\n  evoluir()`
                    : `📱 ${lesson.title}\n   > ${lesson.practicalTip || 'Prática no aparelho'}`);

                return (
                  <View key={lesson.id} style={styles.activeMissionRow}>
                    {/* Nó Ativo com Chaves ou Ícone de Pausa */}
                    <View style={styles.activeNodeCol}>
                      <View
                        style={[
                          styles.activeNodeBox,
                          isLessonPaused && {
                            backgroundColor: isDark ? '#451A03' : '#EA580C',
                            borderColor: isDark ? '#7C2D12' : '#C2410C',
                          },
                        ]}
                      >
                        {isLessonPaused ? (
                          <Pause size={18} color="#FFFFFF" fill="#FFFFFF" />
                        ) : (
                          <Text style={styles.activeNodeBraces}>{`{ }`}</Text>
                        )}
                      </View>
                    </View>

                    {/* Cartão Expandido de Retomar Aprendizado */}
                    <View
                      style={[
                        styles.activeCardBox,
                        {
                          backgroundColor: isDark
                            ? isLessonPaused
                              ? '#271708'
                              : '#132E27'
                            : isLessonPaused
                            ? '#FFF7ED'
                            : '#E9F8EF',
                          borderColor: isDark
                            ? isLessonPaused
                              ? '#7C2D12'
                              : '#1F4D41'
                            : isLessonPaused
                            ? '#FED7AA'
                            : '#BCEBD2',
                        },
                      ]}
                    >
                      {/* Topo do Card: Badge + Recompensa */}
                      <View style={styles.activeCardTopRow}>
                        {isLessonPaused ? (
                          <View
                            style={[
                              styles.pausedBadgeBox,
                              isDark && { backgroundColor: '#451A03', borderColor: '#7C2D12' },
                            ]}
                          >
                            <Pause size={10} color={isDark ? '#FB923C' : '#EA580C'} fill={isDark ? '#FB923C' : '#EA580C'} />
                            <Text
                              style={[
                                styles.pausedBadgeText,
                                isDark && { color: '#FB923C' },
                              ]}
                            >
                              {hasStartedSteps ? 'EM ANDAMENTO · PAUSADA' : 'EM ANDAMENTO'}
                            </Text>
                          </View>
                        ) : (
                          <Text style={[styles.youAreHereBadge, isDark && { color: '#34D399' }]}>
                            VOCÊ ESTÁ AQUI
                          </Text>
                        )}
                        <View style={styles.rewardXPBox}>
                          <Zap
                            size={12}
                            color={isDark ? '#FBBF24' : '#A96521'}
                            fill={isDark ? '#FBBF24' : '#A96521'}
                          />
                          <Text style={[styles.rewardXPText, isDark && { color: '#FDE68A' }]}>
                            +{lesson.xp || 25} XP
                          </Text>
                        </View>
                      </View>

                      {/* Título e Descrição da Lição */}
                      <View style={styles.activeLessonInfoBox}>
                        <Text
                          style={[styles.activeLessonTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                        >
                          {lesson.title}
                        </Text>
                        <Text
                          style={[styles.activeLessonDesc, { color: isDark ? '#94A3B8' : '#667386' }]}
                          numberOfLines={2}
                        >
                          {lesson.description || lesson.content}
                        </Text>
                      </View>

                      {/* Prévia de Código / Conceito */}
                      <View style={styles.codeSnippetDarkBox}>
                        <Text style={styles.codeSnippetMonoText}>{codeSnippetText}</Text>
                      </View>

                      {/* Botão 3D de Ação Primária: Continuar / Retomar Missão */}
                      <TouchableOpacity
                        style={[
                          styles.btnResumeMission,
                          isLessonPaused && {
                            backgroundColor: '#EA580C',
                            borderColor: '#C2410C',
                          },
                        ]}
                        onPress={() => handlePressLesson(lesson, false)}
                        activeOpacity={0.88}
                      >
                        {isLessonPaused ? (
                          <RotateCcw size={16} color="#FFFFFF" strokeWidth={2.5} />
                        ) : (
                          <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
                        )}
                        <Text style={styles.btnResumeMissionText}>
                          {isLessonPaused
                            ? hasStartedSteps
                              ? `Retomar do Passo ${savedStepNumber}`
                              : 'Continuar lição (Passo 1)'
                            : 'Continuar missão'}
                        </Text>
                      </TouchableOpacity>

                      {/* Rodapé da Lição: Duração e Posição */}
                      <Text
                        style={[
                          styles.activeLessonMetaText,
                          isDark && !isLessonPaused && { color: '#A7F3D0' },
                          isLessonPaused && {
                            color: isDark ? '#FB923C' : '#EA580C',
                            fontFamily: 'Nunito-Bold',
                          },
                        ]}
                      >
                        {isLessonPaused
                          ? hasStartedSteps
                            ? `Pausada no passo ${savedStepNumber} de ${currentModule.lessons.length} · Toque para continuar de onde parou`
                            : `Iniciada · Toque para continuar de onde parou`
                          : `Lição ${lIdx + 1} de ${currentModule.lessons.length} · faltam ${lesson.duration || '5 min'}`}
                      </Text>
                    </View>
                  </View>
                );
              }

              // 3. LIÇÃO FUTURA BLOQUEADA (Figma 111:510)
              const isFinalLesson = lIdx === currentModule.lessons.length - 1;

              return (
                <TouchableOpacity
                  key={lesson.id}
                  style={styles.lockedStepRow}
                  onPress={() => handlePressLesson(lesson, true)}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.lockedNodeBox,
                      isDark && {
                        backgroundColor: '#1E293B',
                        borderColor: '#334155',
                      },
                      isFinalLesson && (
                        isDark
                          ? { backgroundColor: '#2E1065', borderColor: '#4C1D95' }
                          : styles.finalNodeBox
                      ),
                    ]}
                  >
                    {isFinalLesson ? (
                      <Flag size={20} color="#7160CF" strokeWidth={2.4} />
                    ) : (
                      <Repeat2 size={20} color={isDark ? '#64748B' : '#94A3B8'} strokeWidth={2.4} />
                    )}
                  </View>

                  <View style={styles.lockedTextBox}>
                    <Text
                      style={[
                        styles.lockedLessonTitle,
                        { color: isDark ? '#94A3B8' : '#667386' },
                      ]}
                      numberOfLines={1}
                    >
                      {isFinalLesson ? `Desafio: ${lesson.title}` : lesson.title}
                    </Text>
                  </View>

                  <Lock size={15} color={isDark ? '#64748B' : '#94A3B8'} strokeWidth={2.4} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ========================================================================= */}
          {/* 4. BANNER CONQUISTAS DO KODA (LINK PARA GALERIA DO RANKING)               */}
          {/* ========================================================================= */}
          <TouchableOpacity
            style={[
              styles.unitAchievementCard,
              { backgroundColor: isDark ? '#2E1065' : '#F0EEFF' },
            ]}
            onPress={() =>
              router.push({
                pathname: '/(tabs)/leaderboard',
                params: { tab: 'achievements' },
              })
            }
            activeOpacity={0.85}
          >
            <View style={[styles.emblemBox, isDark && { backgroundColor: '#4C1D95' }]}>
              <Award size={26} color={isDark ? '#DDD6FE' : '#7160CF'} strokeWidth={2.4} />
            </View>

            <View style={styles.achievementTextBox}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={[styles.achievementTitle, isDark && { color: '#EDE9FE' }]}>
                  Galeria de Conquistas 🎖️
                </Text>
                <ChevronRight size={16} color={isDark ? '#DDD6FE' : '#7160CF'} strokeWidth={2.4} />
              </View>
              <Text
                style={[
                  styles.achievementDesc,
                  { color: isDark ? '#DDD6FE' : '#667386' },
                ]}
              >
                Acompanhe suas medalhas, progresso e bônus de XP desbloqueados na aba de Ranking!
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL 1: SELETOR DE TRILHA & DOWNLOADS OFFLINE                            */}
      {/* ========================================================================= */}
      <Modal
        visible={courseModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCourseModalVisible(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.modalOverlay }]}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.modalSheet,
                borderColor: colors.modalBorder,
              },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: colors.cardBorder }]}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={[styles.modalHeaderTitle, { color: colors.text }]} numberOfLines={1}>
                  Selecionar Trilha 🧭
                </Text>
                <Text style={[styles.modalHeaderSubtitle, { color: colors.textSecondary }]}>
                  Trilhas de Carreira & Fundamentos • 100% Offline
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.modalCloseBtn,
                  { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                ]}
                onPress={() => setCourseModalVisible(false)}
              >
                <X size={20} color={isDark ? '#94A3B8' : '#777777'} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ paddingHorizontal: 16, paddingTop: 14 }} showsVerticalScrollIndicator={false}>
              {CAREER_PATHS.map((path) => {
                const isSelected = path.id === activeCareer.id;
                const pathCourse = COURSES_DATA.find((c) => c.id === path.primaryCourseId);
                const downloadedCount = pathCourse
                  ? pathCourse.modules.filter((m) => downloadedModules && downloadedModules[m.id]).length
                  : 0;

                return (
                  <TouchableOpacity
                    key={path.id}
                    style={[
                      styles.careerCard,
                      {
                        backgroundColor: isDark ? colors.surface : '#F1F5F9',
                        borderColor: isSelected ? '#10B981' : colors.cardBorder,
                      },
                      isSelected && styles.careerCardSelected,
                    ]}
                    onPress={() => {
                      setActiveCareerPath(path.id);
                      setActiveCourse(path.primaryCourseId);
                      setCourseModalVisible(false);
                    }}
                    activeOpacity={0.85}
                  >
                    <View style={styles.careerCardHeader}>
                      <Text style={[styles.careerTitle, { color: colors.text }]}>{path.title}</Text>
                      {isSelected && (
                        <View style={styles.activePathBadge}>
                          <Text style={styles.activePathBadgeText}>EM ANDAMENTO</Text>
                        </View>
                      )}
                    </View>

                    <Text style={[styles.careerDesc, { color: colors.textSecondary }]}>
                      {path.description}
                    </Text>

                    <View style={styles.careerFooterRow}>
                      <Text style={[styles.careerMetaText, { color: colors.textMuted }]}>
                        {pathCourse?.modules.length || 0} módulos disponíveis
                      </Text>
                      {downloadedCount > 0 && (
                        <View style={[styles.downloadPillMini, isDark && { backgroundColor: '#064E3B' }]}>
                          <Check size={12} color={isDark ? '#34D399' : '#10B981'} strokeWidth={3} />
                          <Text style={[styles.downloadPillMiniText, isDark && { color: '#6EE7B7' }]}>
                            {downloadedCount === (pathCourse?.modules.length || 0)
                              ? 'Offline'
                              : `${downloadedCount} Mód. Offline`}
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 2: GUIA DIDÁTICO DO MÓDULO                                           */}
      {/* ========================================================================= */}
      <Modal
        visible={Boolean(guideModalModule)}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setGuideModalModule(null)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.modalOverlay }]}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.modalSheet,
                borderColor: colors.modalBorder,
              },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: colors.cardBorder }]}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={[styles.modalHeaderTitle, { color: colors.text }]} numberOfLines={1}>
                  {guideModalModule?.title}
                </Text>
                <Text style={[styles.modalHeaderSubtitle, { color: colors.textSecondary }]}>
                  Caderno de Revisão Rápida • 100% Offline
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.modalCloseBtn,
                  { backgroundColor: colors.surface, borderColor: colors.cardBorder },
                ]}
                onPress={() => setGuideModalModule(null)}
              >
                <X size={20} color={isDark ? '#94A3B8' : '#777777'} strokeWidth={2.5} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ paddingHorizontal: 16, paddingTop: 14 }} showsVerticalScrollIndicator={false}>
              <Text style={[styles.guideModuleDesc, { color: colors.textSecondary }]}>
                {guideModalModule?.description}
              </Text>

              {guideModalModule?.lessons.map((l, idx) => (
                <View
                  key={l.id}
                  style={[
                    styles.guideLessonCard,
                    {
                      backgroundColor: isDark ? colors.surface : '#F8FAFC',
                      borderColor: colors.cardBorder,
                    },
                  ]}
                >
                  <Text style={[styles.guideLessonTitle, { color: colors.text }]}>
                    {idx + 1}. {l.title}
                  </Text>
                  <Text style={[styles.guideLessonContent, { color: colors.textSecondary }]}>
                    {l.theoryCard?.explanation || l.content}
                  </Text>
                  {l.practicalTip && (
                    <View style={[styles.guideTipBox, isDark && { backgroundColor: '#431407' }]}>
                      <Text style={[styles.guideTipText, isDark && { color: '#FDBA74' }]}>
                        💡 {l.practicalTip}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de Alerta / Feedback Padronizado Koda */}
      <KodaFeedbackModal
        visible={feedbackModal.visible}
        title={feedbackModal.title}
        message={feedbackModal.message}
        type={feedbackModal.type || 'info'}
        confirmText={feedbackModal.confirmText}
        cancelText={feedbackModal.cancelText}
        onConfirm={feedbackModal.onConfirm}
        onCancel={feedbackModal.onCancel}
        onDismiss={() => setFeedbackModal((prev) => ({ ...prev, visible: false }))}
        showMascot={true}
      />

      {/* Onboarding Diagnóstico */}
      <OnboardingModal
        visible={!hasSeenOnboarding}
        onFinish={() => setHasSeenOnboarding(true)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 36,
  },

  /* 1. Capa Koda */
  capaKodaContainer: {
    paddingTop: 16,
    paddingBottom: 22,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    gap: 16,
  },
  topStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  xpPill: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
  },
  xpPillText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#07865E',
  },
  logoKodaText: {
    fontFamily: 'Nunito-Black',
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  streakPill: {
    backgroundColor: '#FFF4E4',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 100,
  },
  streakPillText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#A96521',
  },
  welcomeBox: {
    gap: 2,
  },
  welcomeTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 25,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#D4F8E7',
  },

  /* 2. Jornada Body */
  bodyContainer: {
    paddingHorizontal: 20,
    paddingTop: 18,
    gap: 16,
  },
  trackHeaderBox: {
    gap: 10,
  },
  trackHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 21,
  },

  trackSelectorPill: {
    height: 42,
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackSelectorText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
    color: '#066448',
    flex: 1,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chapterTitleWrap: {
    flex: 1,
    marginRight: 4,
  },
  moduleActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chapterMonoText: {
    fontFamily: 'Roboto-Mono',
    fontSize: 11,
    color: '#07865E',
    fontWeight: '600',
  },
  guideBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  guideBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#07865E',
  },
  downloadModuleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  downloadModuleBtnText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#64748B',
  },
  moduleScrollRow: {
    gap: 8,
    paddingVertical: 2,
  },
  moduleChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleChipText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
  },

  /* 3. Timeline de Missões */
  missionsTimelineContainer: {
    position: 'relative',
    gap: 12,
    paddingVertical: 6,
  },
  timelineVerticalLine: {
    position: 'absolute',
    left: 23,
    top: 24,
    bottom: 24,
    width: 3,
    backgroundColor: '#E1E7E5',
    borderRadius: 100,
  },

  /* Nó Concluído */
  completedStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  completedNodeBox: {
    width: 48,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#E9F8EF',
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: '#BCEBD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedTextBox: {
    flex: 1,
  },
  completedLessonTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
  },
  completedLessonSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#07865E',
    marginTop: 1,
  },

  /* Nó Ativo Expandido (VOCÊ ESTÁ AQUI) */
  activeMissionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginVertical: 4,
  },
  activeNodeCol: {
    width: 48,
    paddingTop: 16,
  },
  activeNodeBox: {
    width: 48,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#07865E',
    borderBottomWidth: 4,
    borderColor: '#066448',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeNodeBraces: {
    fontFamily: 'Roboto-Mono',
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  activeCardBox: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    gap: 10,
  },
  activeCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  youAreHereBadge: {
    fontFamily: 'Nunito-Black',
    fontSize: 10,
    color: '#07865E',
    letterSpacing: 0.7,
  },
  pausedBadgeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFEDD5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  pausedBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 10,
    color: '#C2410C',
    letterSpacing: 0.6,
  },
  rewardXPBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  rewardXPText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#A96521',
  },
  activeLessonInfoBox: {
    gap: 3,
  },
  activeLessonTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 21,
    letterSpacing: -0.4,
  },
  activeLessonDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 17,
  },
  codeSnippetDarkBox: {
    backgroundColor: '#172C28',
    borderRadius: 12,
    padding: 11,
  },
  codeSnippetMonoText: {
    fontFamily: 'Roboto-Mono',
    fontSize: 11,
    color: '#D4F8E7',
    lineHeight: 18,
  },
  btnResumeMission: {
    height: 46,
    borderRadius: 16,
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderColor: '#066448',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnResumeMissionText: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#FFFFFF',
  },
  activeLessonMetaText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 10,
    color: '#066448',
    textAlign: 'center',
  },

  /* Nó Futuro Bloqueado */
  lockedStepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  lockedNodeBox: {
    width: 48,
    height: 50,
    borderRadius: 16,
    backgroundColor: '#F3F5F3',
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: '#E1E7E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalNodeBox: {
    backgroundColor: '#F0EEFF',
    borderColor: '#DED8F5',
  },
  lockedTextBox: {
    flex: 1,
  },
  lockedLessonTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
  },

  /* 4. Conquista da Unidade Banner */
  unitAchievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    padding: 12,
    marginTop: 4,
  },
  emblemBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementTextBox: {
    flex: 1,
    gap: 2,
  },
  achievementTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#7160CF',
  },
  achievementDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    lineHeight: 16,
  },

  /* Modais */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '85%',
    paddingBottom: 28,
    borderWidth: 1.5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    borderBottomWidth: 1.5,
  },
  modalHeaderTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
  },
  modalHeaderSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  careerCard: {
    borderRadius: 18,
    borderWidth: 2,
    padding: 16,
    marginBottom: 12,
    gap: 6,
  },
  careerCardSelected: {
    borderWidth: 2.5,
  },
  careerCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  careerTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    flex: 1,
  },
  activePathBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  activePathBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 9,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  careerDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 17,
  },
  careerFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  careerMetaText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
  },
  downloadPillMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  downloadPillMiniText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
    color: '#047857',
  },
  guideModuleDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },
  guideLessonCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 6,
  },
  guideLessonTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
  },
  guideLessonContent: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 18,
  },
  guideTipBox: {
    backgroundColor: '#FFF4E4',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  guideTipText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#9B5A20',
  },
});
