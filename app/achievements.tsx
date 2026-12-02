import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Trophy,
  Zap,
  Flame,
  Check,
  Lock,
  Compass,
  Award,
  Medal,
  Sparkles,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useAppStore } from '../src/store/useAppStore';
import { useTheme } from '../src/theme/useTheme';

export default function AchievementsScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const { xp, streak, completedLessons } = useAppStore();

  const userXP = xp || 0;
  const userStreak = streak || 0;
  const userLevel = Math.max(1, Math.floor(userXP / 100) + 1);
  const lessonsCount = completedLessons?.length || 0;

  // Coleção canônica das 6 conquistas do Koda
  const allAchievements = [
    {
      id: 'ach-1',
      title: 'Primeiro código',
      desc: 'Seu primeiro desafio concluído.',
      iconColor: isDark ? '#FBBF24' : '#F59E0B',
      bgColor: isDark ? '#422006' : '#FEF3C7',
      isUnlocked: lessonsCount >= 1,
      current: lessonsCount,
      target: 1,
      unit: 'lição',
      progressText: `${Math.min(lessonsCount, 1)} / 1 lição`,
    },
    {
      id: 'ach-2',
      title: '7 dias de foco',
      desc: 'Uma semana de prática seguida.',
      iconColor: isDark ? '#F87171' : '#EF4444',
      bgColor: isDark ? '#451A1A' : '#FEE2E2',
      isUnlocked: userStreak >= 7,
      current: userStreak,
      target: 7,
      unit: 'dias',
      progressText: `${Math.min(userStreak, 7)} / 7 dias`,
    },
    {
      id: 'ach-3',
      title: '1.000 XP',
      desc: 'Mil pontos de aprendizado!',
      iconColor: isDark ? '#60A5FA' : '#3B82F6',
      bgColor: isDark ? '#172554' : '#DBEAFE',
      isUnlocked: userXP >= 1000,
      current: userXP,
      target: 1000,
      unit: 'XP',
      progressText: `${Math.min(userXP, 1000).toLocaleString('pt-BR')} / 1.000 XP`,
    },
    {
      id: 'ach-4',
      title: '2.000 XP',
      desc: 'Acumule 2.000 XP na sua jornada.',
      iconColor: isDark ? '#A78BFA' : '#8B5CF6',
      bgColor: isDark ? '#2E1065' : '#EDE9FE',
      isUnlocked: userXP >= 2000,
      current: userXP,
      target: 2000,
      unit: 'XP',
      progressText: `${Math.min(userXP, 2000).toLocaleString('pt-BR')} / 2.000 XP`,
    },
    {
      id: 'ach-5',
      title: '14 dias de foco',
      desc: 'Pratique por 14 dias seguidos.',
      iconColor: isDark ? '#FB923C' : '#D97724',
      bgColor: isDark ? '#431407' : '#FFF4E4',
      isUnlocked: userStreak >= 14,
      current: userStreak,
      target: 14,
      unit: 'dias',
      progressText: `${Math.min(userStreak, 14)} / 14 dias · Recorde: ${userStreak} ${userStreak === 1 ? 'dia' : 'dias'}`,
    },
    {
      id: 'ach-6',
      title: 'Explorador nível 10',
      desc: 'Chegue ao nível 10 no Koda.',
      iconColor: isDark ? '#34D399' : '#07865E',
      bgColor: isDark ? '#064E3B' : '#E9F8EF',
      isUnlocked: userLevel >= 10,
      current: userLevel,
      target: 10,
      unit: 'nível',
      progressText: `Nível ${Math.min(userLevel, 10)} / 10`,
    },
  ];

  const unlockedAchievements = allAchievements.filter((a) => a.isUnlocked);
  const lockedAchievements = allAchievements.filter((a) => !a.isUnlocked);
  const completionPercentage = Math.round((unlockedAchievements.length / allAchievements.length) * 100);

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
                  router.back();
                }}
              >
                <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2.4} />
              </TouchableOpacity>

              <View style={styles.headerTitleWrap}>
                <Text style={styles.headerTitle}>Conquistas</Text>
                <Text style={styles.headerSubtitle}>
                  Cada passo merece ser celebrado.
                </Text>
              </View>
            </View>

            {/* Card: Coleção de Conquistas (Figma 87:428) */}
            <View
              style={[
                styles.collectionCard,
                {
                  backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                  borderColor: isDark ? '#284239' : '#E1E7E5',
                },
              ]}
            >
              <View style={styles.collectionHeaderRow}>
                <View style={[styles.trophyBox, isDark && { backgroundColor: '#064E3B' }]}>
                  <Trophy size={32} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.2} />
                </View>

                <View style={styles.collectionCountCol}>
                  <Text
                    style={[
                      styles.collectionCountText,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                  >
                    {unlockedAchievements.length} de {allAchievements.length}{' '}
                    <Text style={[styles.obtainedGreenText, isDark && { color: '#34D399' }]}>obtidas</Text>
                  </Text>
                  <Text style={[styles.collectionDescText, isDark && { color: '#94A3B8' }]}>
                    {unlockedAchievements.length === 0
                      ? 'Comece agora a desbloquear suas conquistas!'
                      : 'Sua dedicação está dando frutos!'}
                  </Text>
                </View>
              </View>

              {/* Barra de Progresso Total */}
              <View style={[styles.progressTrack, isDark && { backgroundColor: '#284239' }]}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${completionPercentage}%` as any },
                  ]}
                />
              </View>

              {/* Indicadores Atuais */}
              <View style={styles.indicatorsRow}>
                <View style={styles.indicatorBadge}>
                  <Zap size={15} color={isDark ? '#34D399' : '#07865E'} strokeWidth={2.6} />
                  <Text style={[styles.indicatorGreenText, isDark && { color: '#34D399' }]}>
                    {userXP.toLocaleString('pt-BR')} XP
                  </Text>
                </View>

                <View style={styles.indicatorBadge}>
                  <Flame size={15} color={isDark ? '#FB923C' : '#D97724'} strokeWidth={2.6} />
                  <Text style={[styles.indicatorOrangeText, isDark && { color: '#FB923C' }]}>
                    {userStreak} {userStreak === 1 ? 'dia' : 'dias'} de foco
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Seção "Já são suas!" (Figma 87:444) */}
        {unlockedAchievements.length > 0 && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeaderRow}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: isDark ? '#FFFFFF' : '#1E293B' },
                ]}
              >
                Já são suas!
              </Text>
              <View style={[styles.countPill, isDark && { backgroundColor: '#1E293B' }]}>
                <Text style={[styles.countPillText, isDark && { color: '#CBD5E1' }]}>
                  {unlockedAchievements.length} {unlockedAchievements.length === 1 ? 'obtida' : 'obtidas'}
                </Text>
              </View>
            </View>

            {/* Grid de Medalhas Conquistadas */}
            <View style={styles.unlockedRow}>
              {unlockedAchievements.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.unlockedCard,
                    {
                      backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                      borderColor: isDark ? '#284239' : '#E1E7E5',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.medalIconBox,
                      { backgroundColor: item.bgColor },
                    ]}
                  >
                    <Award size={28} color={item.iconColor} strokeWidth={2.2} />
                  </View>

                  <Text
                    style={[
                      styles.unlockedTitle,
                      { color: isDark ? '#FFFFFF' : '#1E293B' },
                    ]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={[
                      styles.unlockedDesc,
                      { color: isDark ? '#94A3B8' : '#667386' },
                    ]}
                    numberOfLines={2}
                  >
                    {item.desc}
                  </Text>

                  <View style={[styles.obtainedPill, isDark && { backgroundColor: '#064E3B' }]}>
                    <Check size={11} color={isDark ? '#34D399' : '#07865E'} strokeWidth={3} />
                    <Text style={[styles.obtainedPillText, isDark && { color: '#34D399' }]}>Obtida</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Seção "Próximas conquistas" (Figma 87:474) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text
              style={[
                styles.sectionTitle,
                { color: isDark ? '#FFFFFF' : '#1E293B' },
              ]}
            >
              Próximas conquistas
            </Text>
            <View style={[styles.countPill, isDark && { backgroundColor: '#1E293B' }]}>
              <Text style={[styles.countPillText, isDark && { color: '#CBD5E1' }]}>
                {lockedAchievements.length} a conquistar
              </Text>
            </View>
          </View>

          <Text
            style={[
              styles.sectionDesc,
              { color: isDark ? '#94A3B8' : '#667386' },
            ]}
          >
            Continue praticando. Você está no caminho!
          </Text>

          {/* Lista de Próximas Conquistas Bloqueadas */}
          <View style={styles.lockedList}>
            {lockedAchievements.map((item) => {
              const ratio = Math.min(item.current / item.target, 1);
              const percentWidth = `${Math.round(ratio * 100)}%`;

              return (
                <View
                  key={item.id}
                  style={[
                    styles.lockedCard,
                    {
                      backgroundColor: isDark ? '#1B2924' : '#FFFFFF',
                      borderColor: isDark ? '#284239' : '#E1E7E5',
                    },
                  ]}
                >
                  <View style={[styles.lockedIconBox, isDark && { backgroundColor: '#0F172A' }]}>
                    <Medal size={26} color="#94A3B8" strokeWidth={2} />
                  </View>

                  <View style={styles.lockedInfoCol}>
                    <View style={styles.lockedTitleRow}>
                      <Text
                        style={[
                          styles.lockedTitle,
                          { color: isDark ? '#FFFFFF' : '#1E293B' },
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Lock size={14} color="#94A3B8" strokeWidth={2.4} />
                    </View>

                    <Text
                      style={[
                        styles.lockedDesc,
                        { color: isDark ? '#94A3B8' : '#667386' },
                      ]}
                    >
                      {item.desc}
                    </Text>

                    <View style={[styles.lockedProgressTrack, isDark && { backgroundColor: '#284239' }]}>
                      <View
                        style={[
                          styles.lockedProgressFill,
                          { width: percentWidth as any },
                        ]}
                      />
                    </View>

                    <Text style={[styles.lockedProgressText, isDark && { color: '#34D399' }]}>
                      {item.progressText}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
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
  collectionCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 12,
  },
  collectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  trophyBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: '#E9F8EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  collectionCountCol: {
    flex: 1,
    gap: 2,
  },
  collectionCountText: {
    fontFamily: 'Nunito-Black',
    fontSize: 26,
    lineHeight: 30,
  },
  obtainedGreenText: {
    fontSize: 14,
    color: '#07865E',
  },
  collectionDescText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
  },
  progressTrack: {
    height: 8,
    borderRadius: 100,
    backgroundColor: '#CEE7D8',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 100,
  },
  indicatorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  indicatorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  indicatorGreenText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#07865E',
  },
  indicatorOrangeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#D97724',
  },
  sectionContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
  },
  countPill: {
    backgroundColor: '#F3F5F3',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  countPillText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#667386',
  },
  unlockedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  unlockedCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  medalIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  unlockedTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    textAlign: 'center',
    minHeight: 28,
  },
  unlockedDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 10,
    textAlign: 'center',
    minHeight: 28,
    lineHeight: 14,
  },
  obtainedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  obtainedPillText: {
    fontFamily: 'Nunito-Black',
    fontSize: 10,
    color: '#07865E',
  },
  sectionDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    marginBottom: 12,
  },
  lockedList: {
    gap: 10,
  },
  lockedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    gap: 12,
  },
  lockedIconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#F3F5F3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedInfoCol: {
    flex: 1,
    gap: 4,
  },
  lockedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lockedTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
  },
  lockedDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    lineHeight: 15,
  },
  lockedProgressTrack: {
    height: 6,
    borderRadius: 100,
    backgroundColor: '#F3F5F3',
    overflow: 'hidden',
    marginTop: 2,
  },
  lockedProgressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 100,
  },
  lockedProgressText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 11,
    color: '#07865E',
    marginTop: 2,
  },
});
