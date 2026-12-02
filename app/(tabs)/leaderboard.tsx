import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ArrowUp,
  Trophy,
  Crown,
  Medal,
  Flame,
  Zap,
  Sparkles,
  Cloud,
  ShieldCheck,
  Check,
  Lock,
  CodeXml,
  Terminal,
  Download,
  BookOpen,
  Award,
} from 'lucide-react-native';
import { useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { useAppStore } from '../../src/store/useAppStore';
import { useTheme } from '../../src/theme/useTheme';
import { KodaMascot } from '../../src/components/KodaMascot';
import {
  fetchLeaderboardFromCloud,
  syncUserToCloud,
  LeaderboardUser,
} from '../../src/services/dbService';
import {
  buildLeaderboardRanking,
  DEFAULT_LEADERBOARD_PERIOD,
} from '../../src/services/leaderboard';
import { evaluateProgrammingMasterAchievement } from '../../src/services/ideAchievements';

export default function LeaderboardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: 'leaderboard' | 'achievements' }>();
  const { isDark } = useTheme();
  const {
    user,
    xp,
    weeklyXP,
    streak,
    completedLessons,
    downloadedModules,
    executedIdeLanguages,
    hydrateUserFromCloud,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'achievements'>(
    params.tab === 'achievements' ? 'achievements' : 'leaderboard'
  );
  const [period, setPeriod] = useState<'semanal' | 'geral'>(DEFAULT_LEADERBOARD_PERIOD);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLiveCloud, setIsLiveCloud] = useState(false);
  const [cloudUsers, setCloudUsers] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
    if (params.tab === 'achievements') {
      setActiveTab('achievements');
    }
  }, [params.tab]);

  // Estatísticas e Cálculo das 6 Conquistas do Koda
  const userXP = xp || 0;
  const userStreak = streak || 0;
  const lessonsCount = completedLessons?.length || 0;
  const downloadedCount = Object.values(downloadedModules || {}).filter(Boolean).length;
  const programmingMasterProgress = evaluateProgrammingMasterAchievement(executedIdeLanguages);

  const allAchievements = useMemo(
    () => [
      {
        id: 'ach-1',
        title: 'Primeiro Código',
        desc: 'Conclua sua primeira lição ou desafio na trilha.',
        icon: 'code' as const,
        iconColor: '#07865E',
        bgColor: isDark ? '#064E3B' : '#E9F8EF',
        isUnlocked: lessonsCount >= 1,
        current: lessonsCount,
        target: 1,
        rewardXP: 25,
        progressText: `${Math.min(lessonsCount, 1)} / 1 lição`,
      },
      {
        id: 'ach-2',
        title: '7 Dias de Foco',
        desc: 'Mantenha sua sequência diária por uma semana completa.',
        icon: 'flame' as const,
        iconColor: '#D97724',
        bgColor: isDark ? '#3B1A04' : '#FFF4E4',
        isUnlocked: userStreak >= 7,
        current: userStreak,
        target: 7,
        rewardXP: 100,
        progressText: `${Math.min(userStreak, 7)} / 7 dias`,
      },
      {
        id: 'ach-3',
        title: '1.000 XP Acumulados',
        desc: 'Acumule mil pontos de experiência estudando com o Koda.',
        icon: 'zap' as const,
        iconColor: '#3B82F6',
        bgColor: isDark ? '#1E293B' : '#DBEAFE',
        isUnlocked: userXP >= 1000,
        current: userXP,
        target: 1000,
        rewardXP: 150,
        progressText: `${Math.min(userXP, 1000).toLocaleString('pt-BR')} / 1.000 XP`,
      },
      {
        id: 'ach-4',
        title: 'Explorador Offline',
        desc: 'Baixe pelo menos um módulo para estudar sem precisar de internet.',
        icon: 'download' as const,
        iconColor: '#10B981',
        bgColor: isDark ? '#064E3B' : '#ECFDF5',
        isUnlocked: downloadedCount >= 1,
        current: downloadedCount,
        target: 1,
        rewardXP: 50,
        progressText: `${Math.min(downloadedCount, 1)} / 1 módulo salvo`,
      },
      {
        id: 'ach-5',
        title: 'Mestre da Programação',
        desc: 'Escreva e execute código próprio em Python e JavaScript na Koda IDE.',
        icon: 'terminal' as const,
        iconColor: '#8B5CF6',
        bgColor: isDark ? '#2E1065' : '#EDE9FE',
        isUnlocked: programmingMasterProgress.isUnlocked,
        current: programmingMasterProgress.current,
        target: programmingMasterProgress.target,
        rewardXP: 75,
        progressText: programmingMasterProgress.progressText,
      },
      {
        id: 'ach-6',
        title: 'Trilha em Progresso',
        desc: 'Conclua 5 lições em qualquer trilha de conhecimento.',
        icon: 'award' as const,
        iconColor: '#D97706',
        bgColor: isDark ? '#312E12' : '#FEF3C7',
        isUnlocked: lessonsCount >= 5,
        current: lessonsCount,
        target: 5,
        rewardXP: 100,
        progressText: `${Math.min(lessonsCount, 5)} / 5 lições`,
      },
    ],
    [lessonsCount, userStreak, userXP, downloadedCount, programmingMasterProgress, isDark]
  );

  const unlockedCount = allAchievements.filter((a) => a.isUnlocked).length;
  const achievementProgressPct = Math.round((unlockedCount / allAchievements.length) * 100);

  // Carrega e sincroniza o Ranking com a nuvem Firestore sem nunca sobrescrever XP remoto com 0
  const loadLeaderboard = useCallback(async () => {
    const isAdmin = Boolean(
      user?.isAdmin ||
      user?.email?.toLowerCase() === 'admin@koda.app' ||
      (user as any)?.role === 'admin'
    );

    const { users, isFromCloud } = await fetchLeaderboardFromCloud(user?.email);
    setIsLiveCloud(isFromCloud);

    if (user?.email && !isAdmin) {
      const cloudMe = users.find((u) => u.isCurrentUser);
      const localXP = xp || 0;
      const localWeekly = weeklyXP && weeklyXP > 0 ? weeklyXP : localXP;
      const cloudXP = cloudMe?.xp || 0;
      const cloudWeekly = cloudMe?.weeklyXP ?? cloudXP;

      if (cloudMe && (cloudXP > localXP || cloudWeekly > localWeekly)) {
        // Restaura pontuação da nuvem para o store local caso o login tenha começado zerado
        await hydrateUserFromCloud(user.email);
      } else if (localXP > 0 && (!cloudMe || localXP > cloudXP || localWeekly > cloudWeekly)) {
        await syncUserToCloud({
          email: user.email,
          name: user.name || 'Estudante Koda',
          xp: localXP,
          weeklyXP: localWeekly,
          streak,
          avatarColor: user.avatarColor || 'green',
          avatarAccessory: user.avatarAccessory || 'none',
          avatarBackground: user.avatarBackground || '#e9f8ef',
        });
      }
    }

    setCloudUsers(users);
  }, [user, xp, weeklyXP, streak, hydrateUserFromCloud]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  useFocusEffect(
    useCallback(() => {
      loadLeaderboard();
    }, [loadLeaderboard])
  );

  const onRefresh = async () => {
    setIsRefreshing(true);
    await loadLeaderboard();
    setIsRefreshing(false);
  };

  const isAdminUser = Boolean(
    user?.isAdmin ||
    user?.email?.toLowerCase() === 'admin@koda.app' ||
    (user as any)?.role === 'admin'
  );

  const {
    competitors: sortedCompetitors,
    userRank,
    effectiveCurrentUserXP,
    topPodium,
    remainingParticipants,
    startRankOffset,
  } = useMemo(
    () =>
      buildLeaderboardRanking({
        cloudUsers,
        user,
        xp: xp || 0,
        weeklyXP: weeklyXP || 0,
        period,
        isAdminUser,
      }),
    [cloudUsers, user, xp, weeklyXP, period, isAdminUser]
  );

  const userXPDisplay = effectiveCurrentUserXP;

  return (
    <SafeAreaView
      edges={['top']}
      style={[
        styles.safeArea,
        { backgroundColor: isDark ? '#1C1611' : '#F7EFE6' },
      ]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={['#C98A3D']}
            tintColor="#C98A3D"
          />
        }
      >
        {/* Capa Koda Gradiente Dourado */}
        <View style={styles.capaContainer}>
          <View
            style={[
              styles.capaBackground,
              { backgroundColor: isDark ? '#8A5620' : '#C98A3D' },
            ]}
          />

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
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.headerTitle}>Ranking</Text>
                  {isLiveCloud && (
                    <View style={styles.liveCloudBadge}>
                      <Cloud size={10} color="#FFFFFF" strokeWidth={2.4} />
                      <Text style={styles.liveCloudText}>Ao vivo</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.headerSubtitle}>
                  Aprender juntos leva você mais longe.
                </Text>
              </View>
            </View>

            {/* Seletor de Abas Principais: Classificação vs Suas Conquistas */}
            <View style={styles.topTabsBar}>
              <TouchableOpacity
                style={[
                  styles.topTabButton,
                  styles.topTabButtonCompact,
                  activeTab === 'leaderboard' && styles.topTabButtonActive,
                ]}
                onPress={() => setActiveTab('leaderboard')}
                activeOpacity={0.8}
              >
                <Trophy
                  size={14}
                  color={activeTab === 'leaderboard' ? '#8A5620' : '#FFFFFF'}
                  strokeWidth={2.5}
                />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.78}
                  style={[
                    styles.topTabText,
                    activeTab === 'leaderboard' && styles.topTabTextActive,
                  ]}
                >
                  Classificação
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.topTabButton,
                  styles.topTabButtonWide,
                  activeTab === 'achievements' && styles.topTabButtonActive,
                ]}
                onPress={() => setActiveTab('achievements')}
                activeOpacity={0.8}
              >
                <Medal
                  size={14}
                  color={activeTab === 'achievements' ? '#8A5620' : '#FFFFFF'}
                  strokeWidth={2.5}
                />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.78}
                  style={[
                    styles.topTabText,
                    activeTab === 'achievements' && styles.topTabTextActive,
                  ]}
                >
                  Suas Conquistas ({unlockedCount}/{allAchievements.length})
                </Text>
              </TouchableOpacity>
            </View>

            {/* ABA 1: Card de Posição no Ranking */}
            {activeTab === 'leaderboard' && (
              <View
                style={[
                  styles.userPositionCard,
                  {
                    backgroundColor: isDark ? '#261D15' : '#FFF8F1',
                    borderColor: isDark ? '#4A3522' : '#D9C7B4',
                  },
                ]}
              >
              {isAdminUser ? (
                <View style={styles.positionRow}>
                  <View style={[styles.trophyIconBox, { backgroundColor: isDark ? '#0C4A6E' : '#E0F2FE' }]}>
                    <ShieldCheck size={32} color={isDark ? '#38BDF8' : '#0284C7'} strokeWidth={2.2} />
                  </View>

                  <View style={styles.positionTextCol}>
                    <Text
                      style={[
                        styles.positionNumber,
                        { color: isDark ? '#BAE6FD' : '#0369A1', fontSize: 16 },
                      ]}
                    >
                      Acesso de Administrador
                    </Text>
                    <Text
                      style={[
                        styles.positionXP,
                        { color: isDark ? '#93C5FD' : '#0284C7' },
                      ]}
                    >
                      {user?.name || 'Admin'} • Não entra no ranking de alunos
                    </Text>
                  </View>
                </View>
              ) : !user ? (
                <View style={styles.positionRow}>
                  <View style={[styles.trophyIconBox, { backgroundColor: isDark ? '#334155' : '#F1F5F9' }]}>
                    <Trophy size={32} color={isDark ? '#94A3B8' : '#64748B'} strokeWidth={2.2} />
                  </View>

                  <View style={styles.positionTextCol}>
                    <Text
                      style={[
                        styles.positionNumber,
                        { color: isDark ? '#E2E8F0' : '#475569' },
                      ]}
                    >
                      Visitante (Sem conta)
                    </Text>
                    <Text
                      style={[
                        styles.positionXP,
                        { color: isDark ? '#94A3B8' : '#64748B' },
                      ]}
                    >
                      0 XP • Entre na sua conta para pontuar
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.positionRow}>
                  <View style={[styles.trophyIconBox, isDark && { backgroundColor: '#3D2A1C' }]}>
                    <Trophy size={32} color={isDark ? '#F59E0B' : '#C98A3D'} strokeWidth={2.2} />
                  </View>

                  <View style={styles.positionTextCol}>
                    <Text
                      style={[
                        styles.positionNumber,
                        { color: isDark ? '#F5D0A9' : '#6B4A2A' },
                      ]}
                    >
                      {userRank > 0 ? `${userRank}º lugar` : 'Sem classificação'}
                    </Text>
                    <Text
                      style={[
                        styles.positionXP,
                        { color: isDark ? '#D9A76A' : '#A56A2A' },
                      ]}
                    >
                      {period === 'geral'
                        ? `${userXPDisplay.toLocaleString('pt-BR')} XP no total`
                        : userXP > 0 && userXP !== userXPDisplay
                        ? `${userXPDisplay.toLocaleString('pt-BR')} XP nesta semana · Total: ${userXP.toLocaleString('pt-BR')} XP`
                        : `${userXPDisplay.toLocaleString('pt-BR')} XP nesta semana`}
                    </Text>
                  </View>

                  {userRank > 0 && (
                    <View style={[styles.evolutionPill, isDark && { backgroundColor: '#3D2A1C' }]}>
                      <ArrowUp size={12} color={isDark ? '#F5D0A9' : '#A56A2A'} strokeWidth={3} />
                      <Text style={[styles.evolutionText, isDark && { color: '#F5D0A9' }]}>1</Text>
                    </View>
                  )}
                </View>
              )}

              <Text
                style={[
                  styles.positionFooterText,
                  { color: isDark ? '#A6886D' : '#8A6A4B' },
                ]}
              >
                {isAdminUser
                  ? 'Você está no modo administrativo para acompanhar os alunos ao vivo.'
                  : !user
                  ? 'Faça login ou crie uma conta para concorrer com outros alunos.'
                  : userRank === 0
                  ? 'Complete uma lição ou desafio na aba Praticar para conquistar XP e entrar no ranking!'
                  : 'Complete lições e pratique diariamente para subir no ranking!'}
              </Text>
            </View>
            )}

            {/* ABA 2: Card de Resumo de Conquistas */}
            {activeTab === 'achievements' && (
              <View
                style={[
                  styles.userPositionCard,
                  {
                    backgroundColor: isDark ? '#261D15' : '#FFF8F1',
                    borderColor: isDark ? '#4A3522' : '#D9C7B4',
                  },
                ]}
              >
                <View style={styles.positionRow}>
                  <View style={[styles.trophyIconBox, { backgroundColor: isDark ? '#422006' : '#FEF3C7' }]}>
                    <Medal size={32} color={isDark ? '#FBBF24' : '#D97706'} strokeWidth={2.4} />
                  </View>

                  <View style={styles.positionTextCol}>
                    <Text
                      style={[
                        styles.positionNumber,
                        { color: isDark ? '#F5D0A9' : '#92400E' },
                      ]}
                    >
                      {unlockedCount} de {allAchievements.length} desbloqueadas
                    </Text>
                    <Text
                      style={[
                        styles.positionSubtext,
                        { color: isDark ? '#E2B888' : '#B45309' },
                      ]}
                    >
                      {achievementProgressPct}% da sua galeria de medalhas completa
                    </Text>
                  </View>
                </View>

                {/* Barra de Progresso Visual de Conquistas */}
                <View style={[styles.achProgressBarBg, isDark && { backgroundColor: '#3D2A1C' }]}>
                  <View
                    style={[
                      styles.achProgressBarFill,
                      { width: `${achievementProgressPct}%` },
                    ]}
                  />
                </View>

                <Text
                  style={[
                    styles.positionFooterText,
                    { color: isDark ? '#A6886D' : '#8A6A4B' },
                  ]}
                >
                  Conquiste medalhas concluindo desafios, mantendo sua ofensiva e salvando lições offline!
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ========================================================================= */}
        {/* CONTEÚDO DA ABA 1: RANKING & CLASSIFICAÇÃO                                */}
        {/* ========================================================================= */}
        {activeTab === 'leaderboard' && (
        <View style={styles.bodyContainer}>
          {/* Filtro de Período [ Geral ] [ Semanal ] */}
          <View
            style={[
              styles.periodFilterWrap,
              { backgroundColor: isDark ? '#2A1F17' : '#F1E7D8' },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.periodTab,
                period === 'geral' && [
                  styles.periodTabActive,
                  { backgroundColor: isDark ? '#3D2A1C' : '#FFF8F1' },
                ],
              ]}
              onPress={() => {
                setPeriod('geral');
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.periodTabText,
                  {
                    color:
                      period === 'geral'
                        ? (isDark ? '#F5D0A9' : '#A56A2A')
                        : (isDark ? '#8F7159' : '#8A6A4B'),
                  },
                ]}
              >
                Geral
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.periodTab,
                period === 'semanal' && [
                  styles.periodTabActive,
                  { backgroundColor: isDark ? '#3D2A1C' : '#FFF8F1' },
                ],
              ]}
              onPress={() => {
                setPeriod('semanal');
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.periodTabText,
                  {
                    color:
                      period === 'semanal'
                        ? (isDark ? '#F5D0A9' : '#A56A2A')
                        : (isDark ? '#8F7159' : '#8A6A4B'),
                  },
                ]}
              >
                Semanal
              </Text>
            </TouchableOpacity>
          </View>

          {/* Seção "No topo da semana" (Pódio dos 3 Primeiros) */}
          {topPodium.length >= 3 && (
            <>
              <View style={styles.sectionHeaderRow}>
                <Text
                  style={[
                    styles.sectionTitle,
                    { color: isDark ? '#F5D0A9' : '#6B4A2A' },
                  ]}
                >
                  {period === 'geral' ? 'No topo geral' : 'No topo da semana'}
                </Text>
                <Text
                  style={[
                    styles.sectionMeta,
                    { color: isDark ? '#A6886D' : '#8A6A4B' },
                  ]}
                >
                  {period === 'geral' ? 'Classificação geral' : 'Termina em 2 dias'}
                </Text>
              </View>

              <View style={styles.podiumRow}>
                {/* 2º Lugar */}
                <View style={styles.podiumCol}>
                  <View
                    style={[
                      styles.podiumAvatarWrap,
                      {
                        backgroundColor: topPodium[1]?.avatarBgColor || '#f0eeff',
                        borderColor: '#7160CF',
                      },
                    ]}
                  >
                    <KodaMascot
                      size={46}
                      color={topPodium[1]?.avatarColor || 'purple'}
                      background={topPodium[1]?.avatarBgColor || 'lilac'}
                      accessory={topPodium[1]?.avatarAccessory || 'headphones'}
                    />
                  </View>
                  <Text
                    style={[
                      styles.podiumName,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                    numberOfLines={1}
                  >
                    {topPodium[1]?.name}
                  </Text>
                  <Text style={[styles.podiumXP, isDark && { color: '#CBD5E1' }]}>
                    {topPodium[1]?.xp.toLocaleString('pt-BR')} XP
                  </Text>
                  <View
                    style={[
                      styles.podiumPillar,
                      { height: 38, backgroundColor: isDark ? '#2E1065' : '#F0EEFF' },
                    ]}
                  >
                    <Text style={[styles.podiumNumber, { color: isDark ? '#C4B5FD' : '#7160CF' }]}>
                      2º
                    </Text>
                  </View>
                </View>

                {/* 1º Lugar */}
                <View style={[styles.podiumCol, styles.podiumFirstCol]}>
                  <View
                    style={[
                      styles.podiumAvatarWrap,
                      styles.podiumFirstAvatar,
                      {
                        backgroundColor: topPodium[0]?.avatarBgColor || '#fff4e4',
                        borderColor: '#D97724',
                      },
                    ]}
                  >
                    <KodaMascot
                      size={56}
                      color={topPodium[0]?.avatarColor || 'coral'}
                      background={topPodium[0]?.avatarBgColor || 'peach'}
                      accessory={topPodium[0]?.avatarAccessory || 'glasses'}
                    />
                  </View>
                  <Text
                    style={[
                      styles.podiumName,
                      { color: isDark ? '#FFFFFF' : '#1E293B', fontSize: 14 },
                    ]}
                    numberOfLines={1}
                  >
                    {topPodium[0]?.name}
                  </Text>
                  <Text style={[styles.podiumXP, isDark && { color: '#CBD5E1' }]}>
                    {topPodium[0]?.xp.toLocaleString('pt-BR')} XP
                  </Text>
                  <View
                    style={[
                      styles.podiumPillar,
                      { height: 54, backgroundColor: isDark ? '#451A03' : '#FFF4E4' },
                    ]}
                  >
                    <Crown size={15} color={isDark ? '#FBBF24' : '#D97724'} strokeWidth={2.5} style={{ marginRight: 4 }} />
                    <Text style={[styles.podiumNumber, { color: isDark ? '#FBBF24' : '#D97724' }]}>
                      1º
                    </Text>
                  </View>
                </View>

                {/* 3º Lugar */}
                <View style={styles.podiumCol}>
                  <View
                    style={[
                      styles.podiumAvatarWrap,
                      {
                        backgroundColor: topPodium[2]?.avatarBgColor || '#e9f8ef',
                        borderColor: '#147653',
                      },
                    ]}
                  >
                    <KodaMascot
                      size={46}
                      color={topPodium[2]?.avatarColor || 'blue'}
                      background={topPodium[2]?.avatarBgColor || 'mint'}
                      accessory={topPodium[2]?.avatarAccessory || 'headphones'}
                    />
                  </View>
                  <Text
                    style={[
                      styles.podiumName,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                    numberOfLines={1}
                  >
                    {topPodium[2]?.name}
                  </Text>
                  <Text style={[styles.podiumXP, isDark && { color: '#CBD5E1' }]}>
                    {topPodium[2]?.xp.toLocaleString('pt-BR')} XP
                  </Text>
                  <View
                    style={[
                      styles.podiumPillar,
                      { height: 28, backgroundColor: isDark ? '#064E3B' : '#E9F8EF' },
                    ]}
                  >
                    <Text style={[styles.podiumNumber, { color: isDark ? '#6EE7B7' : '#147653' }]}>
                      3º
                    </Text>
                  </View>
                </View>
              </View>
            </>
          )}

          {/* Seção "Na disputa" */}
          <View style={[styles.sectionHeaderRow, { marginTop: 16 }]}>
            <Text
              style={[
                styles.sectionTitle,
                { color: isDark ? '#F5D0A9' : '#6B4A2A' },
              ]}
            >
              Na disputa
            </Text>
            <Text
              style={[
                styles.sectionMeta,
                { color: isDark ? '#A6886D' : '#8A6A4B' },
              ]}
            >
              {sortedCompetitors.length} participantes
            </Text>
          </View>

          {/* Lista de Participantes */}
          <View
            style={[
              styles.participantsCard,
              {
                backgroundColor: isDark ? '#261D15' : '#FFF8F1',
                borderColor: isDark ? '#4A3522' : '#D9C7B4',
              },
            ]}
          >
            {remainingParticipants.length === 0 ? (
              <View style={{ paddingVertical: 36, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                <KodaMascot size={56} color="amber" context="hint" />
                <Text style={{ fontFamily: 'Nunito-Black', fontSize: 16, color: isDark ? '#F5D0A9' : '#6B4A2A', textAlign: 'center' }}>
                  Nenhum competidor no ranking ainda
                </Text>
                <Text style={{ fontFamily: 'Nunito-Regular', fontSize: 13, color: isDark ? '#A6886D' : '#8A6A4B', textAlign: 'center', maxWidth: 280 }}>
                  Os participantes aparecerão aqui conforme realizarem o cadastro e acumularem XP nas lições!
                </Text>
              </View>
            ) : (
              remainingParticipants.map((p, idx) => {
                const rank = idx + startRankOffset;
                const isMe = p.isCurrentUser;

              return (
                <View
                  key={p.id + idx}
                  style={[
                    styles.participantRow,
                    idx < remainingParticipants.length - 1 && [
                      styles.participantRowBorder,
                      isDark && { borderBottomColor: 'rgba(166, 136, 109, 0.25)' },
                    ],
                    isMe && [
                      styles.currentUserRow,
                      {
                        backgroundColor: isDark ? '#3D2A1C' : '#F4E1C8',
                        borderColor: '#C98A3D',
                      },
                    ],
                  ]}
                >
                  <Text
                    style={[
                      styles.participantRank,
                      {
                        color: isMe
                          ? (isDark ? '#F5D0A9' : '#A56A2A')
                          : (isDark ? '#D9A76A' : '#8A6A4B'),
                      },
                    ]}
                  >
                    {rank}º
                  </Text>

                  <View
                    style={[
                      styles.participantAvatarWrap,
                      { backgroundColor: p.avatarBgColor || '#EAF3FB' },
                    ]}
                  >
                    <KodaMascot
                      size={36}
                      color={p.avatarColor}
                      background={p.avatarBgColor}
                      accessory={p.avatarAccessory}
                    />
                  </View>

                  <View style={styles.participantInfo}>
                    <Text
                      style={[
                        styles.participantName,
                        { color: isDark ? '#FFFFFF' : '#1E293B' },
                        isMe && [styles.currentUserName, isDark && { color: '#FDE68A' }],
                      ]}
                      numberOfLines={1}
                    >
                      {p.name}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.participantXP,
                      {
                        color: isMe
                          ? (isDark ? '#F5D0A9' : '#A56A2A')
                          : (isDark ? '#94A3B8' : '#667386'),
                      },
                      isMe && { fontFamily: 'Nunito-Black' },
                    ]}
                  >
                    {p.xp.toLocaleString('pt-BR')} XP
                  </Text>
                </View>
              );
            }))}
          </View>
        </View>
        )}

        {/* ========================================================================= */}
        {/* CONTEÚDO DA ABA 2: SUAS CONQUISTAS EXPANDIDAS                             */}
        {/* ========================================================================= */}
        {activeTab === 'achievements' && (
          <View style={styles.bodyContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? '#F5D0A9' : '#6B4A2A' },
                ]}
              >
                Todas as Conquistas
              </Text>
              <Text
                style={[
                  styles.sectionMeta,
                  { color: isDark ? '#A6886D' : '#8A6A4B' },
                ]}
              >
                {unlockedCount} conquistadas · {allAchievements.length - unlockedCount} a conquistar
              </Text>
            </View>

            {/* Lista Expandida de Conquistas */}
            <View style={{ gap: 12 }}>
              {allAchievements.map((ach) => {
                const isUnlocked = ach.isUnlocked;
                return (
                  <View
                    key={ach.id}
                    style={[
                      styles.achievementExpandedCard,
                      {
                        backgroundColor: isDark ? '#261D15' : '#FFF8F1',
                        borderColor: isUnlocked
                          ? '#10B981'
                          : (isDark ? '#4A3522' : '#E2D3C4'),
                        opacity: isUnlocked ? 1 : 0.85,
                      },
                    ]}
                  >
                    <View style={styles.achCardTopRow}>
                      <View
                        style={[
                          styles.achIconBox,
                          {
                            backgroundColor: isUnlocked
                              ? ach.bgColor
                              : (isDark ? '#3D2A1C' : '#E2E8F0'),
                          },
                        ]}
                      >
                        {ach.icon === 'code' && (
                          <CodeXml size={24} color={isUnlocked ? ach.iconColor : '#94A3B8'} strokeWidth={2.4} />
                        )}
                        {ach.icon === 'flame' && (
                          <Flame size={24} color={isUnlocked ? ach.iconColor : '#94A3B8'} strokeWidth={2.4} />
                        )}
                        {ach.icon === 'zap' && (
                          <Zap size={24} color={isUnlocked ? ach.iconColor : '#94A3B8'} strokeWidth={2.4} />
                        )}
                        {ach.icon === 'download' && (
                          <Download size={24} color={isUnlocked ? ach.iconColor : '#94A3B8'} strokeWidth={2.4} />
                        )}
                        {ach.icon === 'terminal' && (
                          <Terminal size={24} color={isUnlocked ? ach.iconColor : '#94A3B8'} strokeWidth={2.4} />
                        )}
                        {ach.icon === 'award' && (
                          <Award size={24} color={isUnlocked ? ach.iconColor : '#94A3B8'} strokeWidth={2.4} />
                        )}
                      </View>

                      <View style={styles.achTextCol}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Text
                            style={[
                              styles.achTitle,
                              { color: isDark ? '#FFFFFF' : '#1E293B' },
                            ]}
                          >
                            {ach.title}
                          </Text>
                          <View
                            style={[
                              styles.achRewardBadge,
                              {
                                backgroundColor: isUnlocked
                                  ? (isDark ? '#064E3B' : '#ECFDF5')
                                  : (isDark ? '#3B1A04' : '#FFF4E4'),
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.achRewardBadgeText,
                                {
                                  color: isUnlocked
                                    ? (isDark ? '#34D399' : '#059669')
                                    : (isDark ? '#FDBA74' : '#D97724'),
                                },
                              ]}
                            >
                              +{ach.rewardXP} XP
                            </Text>
                          </View>
                        </View>

                        <Text
                          style={[
                            styles.achDesc,
                            { color: isDark ? '#CBD5E1' : '#64748B' },
                          ]}
                        >
                          {ach.desc}
                        </Text>
                      </View>
                    </View>

                    {/* Barra de Progresso Interna da Conquista */}
                    <View style={styles.achProgressRow}>
                      <View style={[styles.achMiniBarBg, isDark && { backgroundColor: '#3D2A1C' }]}>
                        <View
                          style={[
                            styles.achMiniBarFill,
                            {
                              width: `${Math.min(100, Math.round((ach.current / ach.target) * 100))}%`,
                              backgroundColor: isUnlocked ? '#10B981' : '#D97724',
                            },
                          ]}
                        />
                      </View>
                      <Text
                        style={[
                          styles.achProgressText,
                          { color: isDark ? '#A6886D' : '#8A6A4B' },
                        ]}
                      >
                        {ach.progressText}
                      </Text>
                    </View>

                    {/* Status da Conquista */}
                    <View style={styles.achStatusRow}>
                      {isUnlocked ? (
                        <View style={[styles.achUnlockedPill, isDark && { backgroundColor: '#064E3B' }]}>
                          <Check size={13} color={isDark ? '#34D399' : '#10B981'} strokeWidth={3} />
                          <Text style={[styles.achUnlockedPillText, isDark && { color: '#34D399' }]}>
                            Conquistada
                          </Text>
                        </View>
                      ) : (
                        <View style={styles.achLockedPill}>
                          <Lock size={12} color={isDark ? '#A6886D' : '#8A6A4B'} strokeWidth={2.4} />
                          <Text
                            style={[
                              styles.achLockedPillText,
                              { color: isDark ? '#A6886D' : '#8A6A4B' },
                            ]}
                          >
                            Em andamento ({Math.min(100, Math.round((ach.current / ach.target) * 100))}%)
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>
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
  liveCloudBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 3,
  },
  liveCloudText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 10,
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#F4E1C8',
    marginTop: 1,
  },
  userPositionCard: {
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
  positionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trophyIconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#F4E1C8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  positionTextCol: {
    flex: 1,
  },
  positionNumber: {
    fontFamily: 'Nunito-Black',
    fontSize: 28,
    lineHeight: 32,
  },
  positionXP: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    marginTop: 2,
  },
  positionSubtext: {
    fontFamily: 'Nunito-SemiBold',
    fontSize: 12,
    marginTop: 2,
  },
  evolutionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4E1C8',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 100,
    gap: 3,
  },
  evolutionText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#A56A2A',
  },
  positionFooterText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    marginTop: 10,
  },
  bodyContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  periodFilterWrap: {
    flexDirection: 'row',
    height: 42,
    padding: 4,
    borderRadius: 16,
    marginBottom: 16,
  },
  periodTab: {
    flex: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  periodTabActive: {
    borderBottomWidth: 2,
    borderColor: '#C98A3D',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  periodTabText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
    flex: 1,
  },
  sectionMeta: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    marginBottom: 10,
  },
  podiumCol: {
    flex: 1,
    alignItems: 'center',
  },
  podiumFirstCol: {},
  podiumAvatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 6,
  },
  podiumFirstAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
  },
  podiumName: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    textAlign: 'center',
  },
  podiumXP: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#667386',
    marginBottom: 6,
  },
  podiumPillar: {
    width: '100%',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  podiumNumber: {
    fontFamily: 'Nunito-Black',
    fontSize: 18,
  },
  participantsCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 6,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 54,
    paddingHorizontal: 10,
    gap: 10,
  },
  participantRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(217, 199, 180, 0.4)',
  },
  currentUserRow: {
    borderRadius: 14,
    borderBottomWidth: 3,
  },
  participantRank: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    width: 22,
  },
  participantAvatarWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
  },
  currentUserName: {
    color: '#A56A2A',
  },
  participantXP: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
  },
  // Top Tabs (Classificação vs Conquistas)
  topTabsBar: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    padding: 4,
    borderRadius: 14,
  },
  topTabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 10,
    minWidth: 0,
    borderRadius: 11,
  },
  topTabButtonCompact: {
    flex: 0.88,
  },
  topTabButtonWide: {
    flex: 1.22,
  },
  topTabButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  topTabText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
    lineHeight: 16,
    color: '#FFFFFF',
    flexShrink: 1,
    textAlign: 'center',
  },
  topTabTextActive: {
    fontFamily: 'Nunito-Black',
    color: '#8A5620',
  },
  // Barra de Progresso no Card de Resumo
  achProgressBarBg: {
    height: 8,
    backgroundColor: 'rgba(217, 199, 180, 0.35)',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 10,
    marginBottom: 6,
  },
  achProgressBarFill: {
    height: '100%',
    backgroundColor: '#D97706',
    borderRadius: 4,
  },
  // Cards Expandidos de Conquistas
  achievementExpandedCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    borderBottomWidth: 3.5,
    padding: 14,
    gap: 10,
  },
  achCardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  achIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achTextCol: {
    flex: 1,
    gap: 3,
  },
  achTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
  },
  achDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12.5,
    lineHeight: 17,
  },
  achRewardBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  achRewardBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
  },
  achProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  achMiniBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(217, 199, 180, 0.35)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  achMiniBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  achProgressText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
  },
  achStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  achUnlockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  achUnlockedPillText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#059669',
  },
  achLockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  achLockedPillText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
  },
});
