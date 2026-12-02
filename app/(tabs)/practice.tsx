import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Target,
  Flame,
  Timer,
  Zap,
  Check,
  Sparkles,
  RefreshCw,
  Lock,
  BookOpen,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { getLocalDateKey, useAppStore } from '../../src/store/useAppStore';
import { useTheme } from '../../src/theme/useTheme';
import { QuickDictionaryModal } from '../../src/components/QuickDictionaryModal';
import {
  fetchPracticeQuestionsFromCloud,
  PracticeQuestion,
  SEED_PRACTICE_QUESTIONS,
} from '../../src/services/dbService';
import {
  playCorrectSound,
  playIncorrectSound,
} from '../../src/utils/soundEffects';
import { resolveOptionVisualState } from '../../src/services/exerciseStateMachine';

export default function PracticeScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const {
    streak,
    dailyPracticeXP,
    dailyPracticeDate,
    dailyAnsweredQuestionIds,
    recordPracticeAnswer,
  } = useAppStore();

  const [questionsPool, setQuestionsPool] = useState<PracticeQuestion[]>(SEED_PRACTICE_QUESTIONS);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [lastEarnedXP, setLastEarnedXP] = useState<number>(0);
  const [feedbackReason, setFeedbackReason] = useState<string | null>(null);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [showDictionaryModal, setShowDictionaryModal] = useState(false);

  // Carrega questões do banco de dados na inicialização
  useEffect(() => {
    let mounted = true;
    async function loadQuestions() {
      setLoadingQuestions(true);
      const remote = await fetchPracticeQuestionsFromCloud();
      if (mounted && remote && remote.length > 0) {
        setQuestionsPool(remote);
      }
      if (mounted) setLoadingQuestions(false);
    }
    loadQuestions();
    return () => {
      mounted = false;
    };
  }, []);

  const todayStr = getLocalDateKey();
  const isToday = dailyPracticeDate === todayStr;
  const currentDailyXP = isToday ? dailyPracticeXP : 0;
  const maxDailyPracticeXP = 200;
  const isDailyLimitReached = currentDailyXP >= maxDailyPracticeXP;
  const remainingXP = Math.max(maxDailyPracticeXP - currentDailyXP, 0);
  const progressRatio = Math.min(currentDailyXP / maxDailyPracticeXP, 1);

  // Seleciona a questão ativa de forma estável, impedindo saltos e pré-respostas ao pontuar
  const question: PracticeQuestion = useMemo(() => {
    if (activeQuestionId) {
      const found = questionsPool.find((q) => q.id === activeQuestionId);
      if (found) return found;
    }
    const firstUnanswered = questionsPool.find(
      (q) => !isToday || !dailyAnsweredQuestionIds.includes(q.id)
    );
    return firstUnanswered || questionsPool[0];
  }, [activeQuestionId, questionsPool, isToday, dailyAnsweredQuestionIds]);

  // Garante que o ID ativo inicial esteja sincronizado
  useEffect(() => {
    if (!activeQuestionId && question?.id) {
      setActiveQuestionId(question.id);
    }
  }, [activeQuestionId, question]);

  const isCurrentQuestionAnsweredToday =
    isToday && dailyAnsweredQuestionIds.includes(question?.id);

  const handleSelectOption = (id: string) => {
    if (checkedState !== 'idle' || (isDailyLimitReached && !isReviewMode)) return;
    setSelectedOptionId(id);
  };

  const handleCheckAnswer = () => {
    if (!selectedOptionId || checkedState !== 'idle' || !question) return;

    const chosen = question.options.find((o) => o.id === selectedOptionId);
    if (chosen?.isCorrect) {
      playCorrectSound();
      setCheckedState('correct');
      const result = recordPracticeAnswer(question.id, question.xpReward);
      setLastEarnedXP(result.earnedXP);
      setFeedbackReason(result.reason || 'ok');
    } else {
      playIncorrectSound();
      setCheckedState('incorrect');
      setLastEarnedXP(0);
      setFeedbackReason(null);
    }
  };

  const handleNextQuestion = () => {
    // 1. Reseta IMEDIATAMENTE a seleção e estado de conferência
    setSelectedOptionId(null);
    setCheckedState('idle');
    setFeedbackReason(null);
    setLastEarnedXP(0);

    // 2. Busca a próxima questão ainda não respondida hoje
    const remainingUnanswered = questionsPool.filter(
      (q) => q.id !== question.id && (!isToday || !dailyAnsweredQuestionIds.includes(q.id))
    );

    if (remainingUnanswered.length > 0) {
      setActiveQuestionId(remainingUnanswered[0].id);
    } else {
      // Se todas as questões do dia já foram concluídas, avança ciclicamente para revisão
      const currentIdx = questionsPool.findIndex((q) => q.id === question.id);
      const nextIdx = (currentIdx + 1) % questionsPool.length;
      setActiveQuestionId(questionsPool[nextIdx].id);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? '#121A17' : '#FCFCF8' },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Capa Koda (Verde Padrão #07865E) */}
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
                <Text style={styles.headerTitle}>Praticar</Text>
                <Text style={styles.headerSubtitle}>
                  Pequenos desafios, grandes avanços.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.backButton}
                activeOpacity={0.75}
                onPress={() => setShowDictionaryModal(true)}
                accessibilityLabel="Abrir Dicionário Dev"
              >
                <BookOpen size={20} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>
            </View>

            {/* Card: Meta Diária com Limite de 200 XP (Figma 98:290) */}
            <View
              style={[
                styles.dailyGoalCard,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
            >
              <View style={styles.dailyGoalHeader}>
                <View style={styles.goalTargetWrap}>
                  <View style={[styles.targetIconBox, isDark && { backgroundColor: '#064E3B' }]}>
                    <Target size={24} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                  </View>
                  <View style={styles.goalTextCol}>
                    <Text
                      style={[
                        styles.goalLabel,
                        { color: isDark ? '#94A3B8' : '#667386' },
                      ]}
                    >
                      Meta de prática do dia
                    </Text>
                    <Text
                      style={[
                        styles.goalValues,
                        { color: isDark ? '#FFFFFF' : '#1E293B' },
                      ]}
                    >
                      {currentDailyXP} / {maxDailyPracticeXP} XP
                    </Text>
                  </View>
                </View>

                {/* Sequência de prática */}
                <View style={[styles.streakBadge, isDark && { backgroundColor: '#431407' }]}>
                  <Flame size={15} color={isDark ? '#FB923C' : '#A96521'} strokeWidth={2.5} />
                  <Text style={[styles.streakText, isDark && { color: '#FDBA74' }]}>
                    {streak || 0} {streak === 1 ? 'dia' : 'dias'}
                  </Text>
                </View>
              </View>

              {/* Barra da meta (Limite de 200 XP) */}
              <View style={[styles.progressBarTrack, isDark && { backgroundColor: '#284239' }]}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${Math.round(progressRatio * 100)}%` },
                    isDailyLimitReached && { backgroundColor: '#10B981' },
                  ]}
                />
              </View>

              <Text
                style={[
                  styles.goalFooterText,
                  { color: isDark ? '#94A3B8' : '#667386' },
                ]}
              >
                {isDailyLimitReached
                  ? '🎉 Fantástico! Você atingiu o limite de 200 XP diários de prática. Volte amanhã para novos desafios!'
                  : `Faltam ${remainingXP} XP para o teto diário de 200 XP.`}
              </Text>
            </View>
          </View>
        </View>

        {/* Seção "Bora aquecer?" (Questão Rápida) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text
              style={[
                styles.sectionHeading,
                { color: isDark ? '#FFFFFF' : '#1E293B' },
              ]}
            >
              Bora aquecer?
            </Text>
            <View style={[styles.timerBadge, isDark && { backgroundColor: '#1E293B' }]}>
              <Timer size={14} color={isDark ? '#94A3B8' : '#667386'} strokeWidth={2.2} />
              <Text style={[styles.timerText, isDark && { color: '#94A3B8' }]}>30 segundos</Text>
            </View>
          </View>

          {/* Card do Desafio */}
          <View
            style={[
              styles.challengeCard,
              {
                backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                borderColor: isDark ? '#284239' : '#E1E7E5',
              },
            ]}
          >
            {loadingQuestions ? (
              <View style={{ padding: 30, alignItems: 'center' }}>
                <ActivityIndicator color="#07865E" size="small" />
              </View>
            ) : isDailyLimitReached && !isReviewMode ? (
              <View style={styles.limitReachedBox}>
                <Lock size={32} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.2} />
                <Text
                  style={[
                    styles.limitReachedTitle,
                    { color: isDark ? '#FFFFFF' : '#1E293B' },
                  ]}
                >
                  Meta Diária de Prática Completa!
                </Text>
                <Text style={[styles.limitReachedDesc, isDark && { color: '#94A3B8' }]}>
                  Você conquistou todos os 200 XP de prática de hoje. Descanse um pouco e volte amanhã para mais questões inéditas!
                </Text>
                <TouchableOpacity
                  style={[
                    styles.reviewNextButton,
                    isDark && { backgroundColor: '#064E3B', borderColor: '#059669' },
                  ]}
                  onPress={() => {
                    setIsReviewMode(true);
                    handleNextQuestion();
                  }}
                  activeOpacity={0.8}
                >
                  <RefreshCw size={16} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.4} />
                  <Text style={[styles.reviewNextButtonText, isDark && { color: '#A7F3D0' }]}>
                    Revisar outra questão (sem XP adicional)
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {/* Tema e XP */}
                <View style={styles.challengeTopRow}>
                  <View style={[styles.topicBadge, isDark && { backgroundColor: '#064E3B' }]}>
                    <Text style={[styles.topicText, isDark && { color: '#6EE7B7' }]}>{question.topic}</Text>
                  </View>
                  <View
                    style={[
                      styles.rewardBadge,
                      !isReviewMode && isDark && { backgroundColor: '#431407' },
                      isReviewMode && { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' },
                    ]}
                  >
                    <Zap
                      size={13}
                      color={isReviewMode ? (isDark ? '#94A3B8' : '#64748B') : isDark ? '#FBBF24' : '#A96521'}
                      strokeWidth={2.5}
                    />
                    <Text
                      style={[
                        styles.rewardText,
                        !isReviewMode && isDark && { color: '#FDE68A' },
                        isReviewMode && { color: isDark ? '#94A3B8' : '#64748B' },
                      ]}
                    >
                      {isReviewMode ? 'Revisão (0 XP)' : `+${question.xpReward} XP`}
                    </Text>
                  </View>
                </View>

                {isReviewMode ? (
                  checkedState === 'idle' && (
                    <View style={[styles.alreadyAnsweredNotice, { backgroundColor: isDark ? '#064E3B' : '#F0FDF4', borderColor: isDark ? '#059669' : '#BBF7D0' }]}>
                      <Text style={[styles.alreadyAnsweredNoticeText, { color: isDark ? '#A7F3D0' : '#166534' }]}>
                        Modo de Revisão · Pratique livremente para fixar os conteúdos sem alterar a meta diária.
                      </Text>
                    </View>
                  )
                ) : (
                  isCurrentQuestionAnsweredToday && checkedState === 'idle' && (
                    <View
                      style={[
                        styles.alreadyAnsweredNotice,
                        isDark && { backgroundColor: '#1E293B', borderColor: '#334155' },
                      ]}
                    >
                      <Text style={[styles.alreadyAnsweredNoticeText, isDark && { color: '#94A3B8' }]}>
                        ✓ Você já acertou esta questão hoje. Avance para a próxima!
                      </Text>
                    </View>
                  )
                )}

                {/* Enunciado */}
                <Text
                  style={[
                    styles.questionTitle,
                    { color: isDark ? '#FFFFFF' : '#1E293B' },
                  ]}
                >
                  {question.question}
                </Text>

                {/* Trecho de Código Escuro (Figma 98:318) */}
                {question.codeSnippet && question.codeSnippet.length > 0 && (
                  <View
                    style={[
                      styles.codeBox,
                      isDark && {
                        backgroundColor: '#0F172A',
                        borderWidth: 1,
                        borderColor: '#284239',
                      },
                    ]}
                  >
                    {question.codeSnippet.map((line, idx) => (
                      <Text key={idx} style={styles.codeLine}>
                        {line}
                      </Text>
                    ))}
                  </View>
                )}

                {/* Alternativas */}
                <View style={styles.optionsList}>
                  {question.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    const visualState = resolveOptionVisualState({
                      isSelected,
                      isOptionCorrect: opt.isCorrect,
                      isChecked: checkedState !== 'idle',
                      isAnswerCorrect: checkedState === 'correct',
                    });

                    let optBg = isDark ? '#20332D' : '#FFFFFF';
                    let optBorder = isDark ? '#2E4C41' : '#E1E7E5';
                    let textColor = isDark ? '#F8FAFC' : '#1E293B';
                    let idBg = isDark ? '#2B4239' : '#F3F5F3';
                    let idColor = isDark ? '#CBD5E1' : '#667386';

                    if (visualState === 'selected') {
                      optBg = isDark ? '#1C3E32' : '#E9F8EF';
                      optBorder = isDark ? '#10B981' : '#07865E';
                      textColor = isDark ? '#6EE7B7' : '#07865E';
                      idBg = '#07865E';
                      idColor = '#FFFFFF';
                    } else if (visualState === 'correct') {
                      optBg = isDark ? '#184735' : '#D1FAE5';
                      optBorder = '#10B981';
                      textColor = isDark ? '#A7F3D0' : '#047857';
                      idBg = '#10B981';
                      idColor = '#FFFFFF';
                    } else if (visualState === 'incorrect') {
                      optBg = isDark ? '#451A1A' : '#FEE2E2';
                      optBorder = '#EF4444';
                      textColor = isDark ? '#FECACA' : '#B91C1C';
                      idBg = '#EF4444';
                      idColor = '#FFFFFF';
                    }

                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[
                          styles.optionItem,
                          {
                            backgroundColor: optBg,
                            borderColor: optBorder,
                            borderWidth: visualState !== 'neutral' ? 2 : 1,
                          },
                        ]}
                        onPress={() => handleSelectOption(opt.id)}
                        activeOpacity={0.8}
                      >
                        <View style={[styles.optionIdBox, { backgroundColor: idBg }]}>
                          <Text style={[styles.optionIdText, { color: idColor }]}>
                            {opt.label}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.optionText,
                            { color: textColor },
                          ]}
                        >
                          {opt.text}
                        </Text>

                        {isSelected && checkedState === 'idle' && (
                          <View style={styles.selectedDot} />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Botão de Ação: Conferir resposta (desabilitado até selecionar) ou Próxima questão após responder */}
                {checkedState === 'idle' ? (
                  <TouchableOpacity
                    style={[
                      styles.checkButton,
                      !selectedOptionId && { opacity: 0.45 },
                    ]}
                    onPress={handleCheckAnswer}
                    disabled={!selectedOptionId}
                    activeOpacity={0.85}
                  >
                    <Check size={18} color="#FFFFFF" strokeWidth={2.6} />
                    <Text style={styles.checkButtonText}>Conferir resposta</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.checkButton,
                      checkedState === 'correct'
                        ? { backgroundColor: '#10B981', borderColor: '#059669' }
                        : { backgroundColor: '#3B82F6', borderColor: '#2563EB' },
                    ]}
                    onPress={handleNextQuestion}
                    activeOpacity={0.85}
                  >
                    <RefreshCw size={18} color="#FFFFFF" strokeWidth={2.4} />
                    <Text style={styles.checkButtonText}>Próxima questão</Text>
                  </TouchableOpacity>
                )}

                <Text
                  style={[
                    styles.rewardTipText,
                    { color: isDark ? '#94A3B8' : '#667386' },
                  ]}
                >
                  {checkedState === 'correct'
                    ? isReviewMode
                      ? '✓ Resposta correta! Exercício de fixação concluído.'
                      : feedbackReason === 'already_answered_today'
                      ? '✓ Resposta correta! Esta questão já concedeu XP hoje. Avance para a próxima.'
                      : feedbackReason === 'daily_limit_reached'
                      ? '✓ Resposta correta! Limite diário de 200 XP de prática alcançado.'
                      : `🎉 Resposta correta! +${lastEarnedXP} XP somados à sua meta.`
                    : checkedState === 'incorrect'
                    ? `💡 ${question.explanation}`
                    : isReviewMode
                    ? 'Modo de reforço ativo: pratique quantas questões desejar.'
                    : `Acerte para somar ${question.xpReward} XP à sua meta diária.`}
                </Text>
              </>
            )}
          </View>
        </View>

        {/* Incentivo de Recorrência Diária (Figma 98:376) */}
        <View style={styles.sectionContainer}>
          <View
            style={[
              styles.incentiveCard,
              { backgroundColor: isDark ? 'rgba(7, 134, 94, 0.2)' : '#E9F8EF' },
            ]}
          >
            <Sparkles size={20} color={isDark ? '#34D399' : '#147653'} strokeWidth={2.4} />
            <View style={styles.incentiveTextCol}>
              <Text style={[styles.incentiveTitle, isDark && { color: '#6EE7B7' }]}>
                Um pouquinho todos os dias!
              </Text>
              <Text style={[styles.incentiveSubtitle, isDark && { color: '#A7F3D0' }]}>
                Pratique diariamente para manter sua ofensiva ativa e consolidar o aprendizado.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <QuickDictionaryModal
        visible={showDictionaryModal}
        onClose={() => setShowDictionaryModal(false)}
      />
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
  dailyGoalCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  dailyGoalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  goalTargetWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  targetIconBox: {
    width: 44,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#E9F8EF',
    borderBottomWidth: 3,
    borderColor: '#BCEBD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalTextCol: {},
  goalLabel: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
  },
  goalValues: {
    fontFamily: 'Nunito-Black',
    fontSize: 22,
    marginTop: 1,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E4',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 100,
    gap: 4,
  },
  streakText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#A96521',
  },
  progressBarTrack: {
    height: 10,
    borderRadius: 100,
    backgroundColor: '#E9F8EF',
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#07865E',
    borderRadius: 100,
  },
  goalFooterText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
  sectionContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timerText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  challengeCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
  },
  limitReachedBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 10,
  },
  limitReachedTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
    textAlign: 'center',
  },
  limitReachedDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#667386',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  reviewNextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#E9F8EF',
  },
  reviewNextButtonText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
    color: '#07865E',
  },
  challengeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  topicBadge: {
    backgroundColor: '#E9F8EF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  topicText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#147653',
  },
  rewardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4E4',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  rewardText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#A96521',
  },
  alreadyAnsweredNotice: {
    backgroundColor: '#E9F8EF',
    padding: 8,
    borderRadius: 10,
    marginBottom: 10,
  },
  alreadyAnsweredNoticeText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    color: '#07865E',
  },
  questionTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 17,
    lineHeight: 22,
    marginBottom: 12,
  },
  codeBox: {
    backgroundColor: '#172C28',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  codeLine: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: '#E4F3EA',
    lineHeight: 18,
  },
  optionsList: {
    gap: 8,
    marginBottom: 14,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 10,
  },
  optionIdBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  optionIdText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
  },
  optionText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 13,
    lineHeight: 19,
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
  },
  selectedDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#07865E',
    flexShrink: 0,
  },
  checkButton: {
    height: 46,
    backgroundColor: '#07865E',
    borderBottomWidth: 3,
    borderColor: '#147653',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
  },
  checkButtonText: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#FFFFFF',
  },
  rewardTipText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    textAlign: 'center',
  },
  sectionIntro: {
    gap: 3,
    marginBottom: 12,
  },
  sectionSubheading: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
  },
  activitiesList: {
    gap: 10,
    marginBottom: 14,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    gap: 10,
  },
  activityIconBox: {
    width: 42,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
    gap: 3,
  },
  activityTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
  },
  activityMeta: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
  },
  activityRightCol: {
    alignItems: 'flex-end',
    gap: 5,
  },
  incentiveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    gap: 10,
  },
  incentiveTextCol: {
    flex: 1,
    gap: 2,
  },
  incentiveTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#147653',
  },
  incentiveSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#147653',
  },
});
