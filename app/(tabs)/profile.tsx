import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Platform,
  Share,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Settings,
  Pencil,
  Sprout,
  Zap,
  Flame,
  Check,
  Mail,
  CodeXml,
  CalendarDays,
  RotateCcw,
  Sparkles,
  Palette,
  Glasses,
  ImageIcon,
  Lock,
  CircleSlash,
  Headphones,
  GraduationCap,
  Crown,
  Backpack,
  ChevronDown,
  ArrowLeft,
  Sun,
  Moon,
  Smartphone,
  LogOut,
  Wifi,
  WifiOff,
  X,
  Award,
} from 'lucide-react-native';

import { getLocalDateKey, useAppStore } from '../../src/store/useAppStore';
import { COURSES_DATA, CAREER_PATHS } from '../../src/data/coursesData';
import { KodaMascot } from '../../src/components/KodaMascot';
import { useTheme } from '../../src/theme/useTheme';
import { KodaFeedbackModal } from '../../src/components/KodaFeedbackModal';
import { OFFICIAL_SOURCES, NOTICE_ORIGINAL_CONTENT } from '../../src/data/sourcesRegistry';
import { getKodaAvatarSource } from '../../src/data/avatarRegistry';

// =========================================================================
// DEFINIÇÕES DE PERSONALIZAÇÃO DE AVATAR (FIGMA 70:974, 74:798, 74:899)
// 16 Combinações Oficiais por Cor • 4 Cores x 4 Fundos x 4 Acessórios (64 modelos)
// =========================================================================

interface BackgroundOption {
  id: string;
  name: string;
  bgHex: string;
  textHex: string;
  watermarkHex: string;
  levelRequired?: number;
}

const BACKGROUND_OPTIONS: BackgroundOption[] = [
  { id: 'mint', name: 'Menta', bgHex: '#e9f8ef', textHex: '#147653', watermarkHex: '#a6d6bd' },
  { id: 'sky', name: 'Céu', bgHex: '#e5f3ff', textHex: '#0284c7', watermarkHex: '#93c5fd' },
  { id: 'peach', name: 'Pêssego', bgHex: '#fff0df', textHex: '#d97706', watermarkHex: '#fcd34d' },
  { id: 'lilac', name: 'Lilás', bgHex: '#f0eeff', textHex: '#7c3aed', watermarkHex: '#c4b5fd' },
];

interface ColorOption {
  id: string;
  name: string;
  colorHex: string;
  mascotColor: 'green' | 'blue' | 'coral' | 'purple';
  levelRequired?: number;
}

const COLOR_OPTIONS: ColorOption[] = [
  { id: 'green', name: 'Verde', colorHex: '#10b981', mascotColor: 'green' },
  { id: 'blue', name: 'Azul', colorHex: '#38bdf8', mascotColor: 'blue' },
  { id: 'coral', name: 'Coral', colorHex: '#fb7185', mascotColor: 'coral' },
  { id: 'purple', name: 'Lilás', colorHex: '#a855f7', mascotColor: 'purple' },
];

interface AccessoryOption {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  levelRequired?: number;
}

const ACCESSORY_OPTIONS: AccessoryOption[] = [
  { id: 'none', name: 'Sem acessório', icon: CircleSlash },
  { id: 'glasses', name: 'Óculos', icon: Glasses },
  { id: 'headphones', name: 'Fones', icon: Headphones },
  { id: 'graduation', name: 'Formatura', icon: GraduationCap },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDark, colors, themeMode, setThemeMode } = useTheme();

  const {
    user,
    streak,
    streakLastCompletedDate,
    xp,
    completedLessons,
    activeCourseId,
    activeCareerPathId,
    setActiveCareerPath,
    setActiveCourse,
    isOfflineSimulated,
    toggleOfflineMode,
    updateUserProfile,
    updateAvatarCustomization,
    toggleUserStatus,
    logout,
    fontSize,
    toggleFontSize,
  } = useAppStore();

  // Estados dos Modais
  const [avatarModalVisible, setAvatarModalVisible] = useState(false);
  const [editProfileVisible, setEditProfileVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [sourcesModalVisible, setSourcesModalVisible] = useState(false);
  const [allAchievementsVisible, setAllAchievementsVisible] = useState(false);

  // Estados do Editor de Avatar
  const [avatarCategory, setAvatarCategory] = useState<'colors' | 'accessories' | 'backgrounds'>('backgrounds');
  const [previewBg, setPreviewBg] = useState<string>(user?.avatarBackground || 'mint');
  const [previewColor, setPreviewColor] = useState<string>(user?.avatarColor || 'green');
  const [previewAccessory, setPreviewAccessory] = useState<string>(user?.avatarAccessory || 'none');

  // Estados do Editor de Perfil
  const [formName, setFormName] = useState(user?.name || 'Estudante Koda');
  const [formUsername, setFormUsername] = useState(
    user?.username || `@${(user?.name || 'estudante').toLowerCase().replace(/\s+/g, '.')}`
  );
  const [formEmail, setFormEmail] = useState(user?.email || '');
  const [formTrackId, setFormTrackId] = useState(activeCareerPathId || 'programacao');
  const [formTrackDropdownOpen, setFormTrackDropdownOpen] = useState(false);
  const [formStatusOnline, setFormStatusOnline] = useState(user?.statusOnline ?? true);

  // Feedback Modal
  const [feedbackModal, setFeedbackModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: 'success' | 'warning' | 'error';
    confirmText?: string;
    cancelText?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  // Cálculo Dinâmico de Nível e XP
  const userXP = xp || 0;
  const currentLevel = Math.max(1, Math.floor(userXP / 150) + 1);
  const levelXPStart = (currentLevel - 1) * 150;
  const levelXPEnd = currentLevel * 150;
  const currentLevelXP = userXP - levelXPStart;
  const xpToNextLevel = Math.max(0, levelXPEnd - userXP);
  const levelProgressRatio = Math.min(1, Math.max(0.08, currentLevelXP / 150));

  const levelTitle =
    currentLevel >= 12
      ? 'Mestre Tech'
      : currentLevel >= 10
      ? 'Arquiteto'
      : currentLevel >= 8
      ? 'Explorador'
      : currentLevel >= 5
      ? 'Praticante'
      : 'Iniciante';

  // Trilha Atual Ativa
  const activeTrackObj =
    CAREER_PATHS.find((p) => p.id === (user ? activeCareerPathId : 'programacao')) ||
    CAREER_PATHS[0];
  const activeTrackTitle = activeTrackObj?.title || 'Fundamentos de programação';

  // Identificação do Usuário
  const displayName = user?.name || 'Estudante Koda';
  const displayUsername =
    user?.username || `@${displayName.toLowerCase().replace(/\s+/g, '.')}`;
  const displayEmail = user?.email || '';
  const displayJoined = user?.joinedAt ? `No Koda desde ${user.joinedAt}` : 'No Koda desde hoje';
  const isOnline = user?.statusOnline ?? true;

  // Dias da Semana (Segunda a Domingo, estilo Figma S, T, Q, Q, S, S, D)
  const weekDayLabels = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
  const todayDayOfWeek = (new Date().getDay() + 6) % 7; // Normaliza para 0 = Segunda, ..., 6 = Domingo
  const todayIso = getLocalDateKey();
  const hasCompletedToday = streakLastCompletedDate === todayIso;

  // Abertura do Editor de Avatar
  const handleOpenAvatarEditor = () => {
    setPreviewBg(user?.avatarBackground || 'mint');
    setPreviewColor(user?.avatarColor || 'green');
    setPreviewAccessory(user?.avatarAccessory || 'none');
    setAvatarModalVisible(true);
  };

  // Salvar Customização do Avatar
  const handleSaveAvatar = () => {
    updateAvatarCustomization({
      background: previewBg,
      color: previewColor,
      accessory: previewAccessory,
    });
    setAvatarModalVisible(false);
  };

  // Restaurar Avatar
  const handleResetAvatar = () => {
    setPreviewBg('mint');
    setPreviewColor('green');
    setPreviewAccessory('none');
  };

  // Abertura do Editor de Perfil
  const handleOpenEditProfile = () => {
    setFormName(user?.name || 'Estudante Koda');
    setFormUsername(
      user?.username || `@${(user?.name || 'estudante').toLowerCase().replace(/\s+/g, '.')}`
    );
    setFormEmail(user?.email || '');
    setFormTrackId(activeCareerPathId || 'programacao');
    setFormStatusOnline(user?.statusOnline ?? true);
    setEditProfileVisible(true);
  };

  // Salvar Edição de Perfil
  const handleSaveProfile = () => {
    updateUserProfile({
      name: formName.trim() || 'Estudante Koda',
      username: formUsername.trim().startsWith('@') ? formUsername.trim() : `@${formUsername.trim()}`,
      email: formEmail.trim() || displayEmail,
      statusOnline: formStatusOnline,
    });
    if (formTrackId !== activeCareerPathId) {
      setActiveCareerPath(formTrackId);
      const sel = CAREER_PATHS.find((p) => p.id === formTrackId);
      if (sel) setActiveCourse(sel.primaryCourseId);
    }
    setEditProfileVisible(false);
  };

  // Encerrar Sessão
  const handleLogout = () => {
    setFeedbackModal({
      visible: true,
      title: 'Sair da Conta',
      message: 'Deseja realmente encerrar a sessão deste aparelho? Seus dados salvos permanecerão guardados localmente.',
      type: 'warning',
      confirmText: 'SIM, SAIR',
      cancelText: 'CANCELAR',
      onConfirm: () => {
        setFeedbackModal((prev) => ({ ...prev, visible: false }));
        setSettingsModalVisible(false);
        logout();
        router.replace('/(auth)/login');
      },
      onCancel: () => {
        setFeedbackModal((prev) => ({ ...prev, visible: false }));
      },
    });
  };

  // Informações do Fundo Selecionado na Prévia
  const currentBgObj =
    BACKGROUND_OPTIONS.find((b) => b.id === (avatarModalVisible ? previewBg : user?.avatarBackground || 'mint')) ||
    BACKGROUND_OPTIONS[0];

  const currentColorObj =
    COLOR_OPTIONS.find((c) => c.id === (avatarModalVisible ? previewColor : user?.avatarColor || 'green')) ||
    COLOR_OPTIONS[0];

  return (
    <SafeAreaView
      style={[styles.safeContainer, { backgroundColor: isDark ? '#0F172A' : '#FCFCF8' }]}
      edges={['left', 'right']}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollBody, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ========================================================================= */}
        {/* 1. CAPA KODA COM SAUDAÇÃO & BOTÃO DE CONFIGURAÇÕES (FIGMA 70:359)         */}
        {/* ========================================================================= */}
        <View style={styles.heroSection}>
          <View style={[styles.capaKoda, { paddingTop: insets.top + 16 }]}>
            <View style={styles.topProfileBar}>
              <View style={styles.greetingBox}>
                <Text style={styles.greetingTitle}>Meu perfil</Text>
                <Text style={styles.greetingSubtitle}>Cada passo conta na sua jornada.</Text>
              </View>

              {/* Botão Configurações 3D */}
              <TouchableOpacity
                style={styles.settingsBtnOuter}
                onPress={() => {
                  setSettingsModalVisible(true);
                }}
                activeOpacity={0.85}
                accessibilityLabel="Abrir configurações da conta"
              >
                <View style={styles.settingsBtnInner}>
                  <Settings size={22} color="#07865E" />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* ========================================================================= */}
          {/* 2. CARTÃO DE IDENTIDADE & PRESENÇA (FIGMA 70:367)                         */}
          {/* ========================================================================= */}
          <View
            style={[
              styles.identityCard,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E1E7E5',
              },
            ]}
          >
            {/* Linha de Identidade */}
            <View style={styles.identityRow}>
              {/* Avatar + Botão Editar Avatar */}
              <View style={styles.avatarEditCol}>
                <View
                  style={[
                    styles.avatarFrame,
                    {
                      backgroundColor: currentBgObj.bgHex,
                      borderColor: '#BCEBD2',
                    },
                  ]}
                >
                  <KodaMascot
                    size={82}
                    color={currentColorObj.mascotColor}
                    background={user?.avatarBackground || 'mint'}
                    accessory={user?.avatarAccessory || 'none'}
                  />
                </View>

                <TouchableOpacity
                  style={styles.editAvatarBtn}
                  onPress={() => {
                    handleOpenAvatarEditor();
                  }}
                  activeOpacity={0.7}
                >
                  <Pencil size={12} color={isDark ? '#34D399' : '#147653'} />
                  <Text style={[styles.editAvatarText, isDark && { color: '#34D399' }]}>Editar avatar</Text>
                </TouchableOpacity>
              </View>

              {/* Dados do Usuário */}
              <View style={styles.identityInfoCol}>
                <Text
                  style={[styles.profileNameText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                  numberOfLines={1}
                >
                  {displayName}
                </Text>
                <Text style={[styles.profileHandleText, isDark && { color: '#94A3B8' }]}>
                  {displayUsername}
                </Text>

                {/* Badge Nível */}
                <View style={[styles.levelBadgePill, isDark && { backgroundColor: '#064E3B' }]}>
                  <Sprout size={14} color={isDark ? '#34D399' : '#147653'} />
                  <Text style={[styles.levelBadgeText, isDark && { color: '#A7F3D0' }]}>
                    Nível {currentLevel} · {levelTitle}
                  </Text>
                </View>
              </View>
            </View>

            {/* Divisor */}
            <View style={[styles.cardDivider, { backgroundColor: isDark ? '#334155' : '#E1E7E5' }]} />

            {/* Linha de Status de Presença */}
            <View style={styles.presenceRow}>
              <View style={styles.presenceTextBox}>
                <Text style={[styles.presenceLabel, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Seu status
                </Text>
                <Text style={[styles.presenceSub, isDark && { color: '#94A3B8' }]}>
                  Visível para amigos
                </Text>
              </View>

              {/* Seletor de Status [Online / Offline] */}
              <View style={[styles.statusSelectorTrack, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                <TouchableOpacity
                  style={[styles.statusPillBtn, isOnline && styles.statusPillActive]}
                  onPress={() => {
                    toggleUserStatus(true);
                  }}
                  activeOpacity={0.85}
                >
                  {isOnline && <View style={styles.statusDotOnline} />}
                  <Text
                    style={[
                      styles.statusPillText,
                      isDark && !isOnline && { color: '#94A3B8' },
                      isOnline && styles.statusPillTextActive,
                    ]}
                  >
                    Online
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.statusPillBtn, !isOnline && styles.statusPillOfflineActive]}
                  onPress={() => {
                    toggleUserStatus(false);
                  }}
                  activeOpacity={0.85}
                >
                  {!isOnline && <View style={styles.statusDotOffline} />}
                  <Text
                    style={[
                      styles.statusPillText,
                      isDark && isOnline && { color: '#94A3B8' },
                      !isOnline && styles.statusPillTextActive,
                    ]}
                  >
                    Offline
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 3. SEÇÃO "VOCÊ ESTÁ EVOLUINDO!" (FIGMA 70:392)                             */}
        {/* ========================================================================= */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
            Você está evoluindo!
          </Text>

          {/* Cards de XP e Ofensiva Lado a Lado */}
          <View style={styles.statsCardsRow}>
            {/* Card XP Total */}
            <View
              style={[
                styles.statCardXP,
                {
                  backgroundColor: isDark ? '#064E3B' : '#E9F8EF',
                  borderColor: isDark ? '#047857' : '#C9E8D6',
                },
              ]}
            >
              <View style={styles.statLabelRow}>
                <Zap size={18} color={isDark ? '#34D399' : '#147653'} />
                <Text style={[styles.statLabelTextGreen, isDark && { color: '#6EE7B7' }]}>XP total</Text>
              </View>

              <Text style={styles.statNumberText}>
                <Text style={[styles.statNumberBold, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  {userXP.toLocaleString('pt-BR')}{' '}
                </Text>
                <Text style={[styles.statNumberSuffixGreen, isDark && { color: '#6EE7B7' }]}>XP</Text>
              </Text>

              {/* Barra de Progresso do Nível */}
              <View style={[styles.levelProgressTrack, isDark && { backgroundColor: '#065F46' }]}>
                <View style={[styles.levelProgressFill, { width: `${Math.round(levelProgressRatio * 100)}%` }]} />
              </View>

              <Text style={[styles.statFooterHintGreen, isDark && { color: '#A7F3D0' }]}>
                {xpToNextLevel} XP para o nível {currentLevel + 1}
              </Text>
            </View>

            {/* Card Ofensiva */}
            <View
              style={[
                styles.statCardStreak,
                {
                  backgroundColor: isDark ? '#431407' : '#FFF4E4',
                  borderColor: isDark ? '#9A3412' : '#F1DEC3',
                },
              ]}
            >
              <View style={styles.statLabelRow}>
                <Flame size={18} color={isDark ? '#FB923C' : '#9B5A20'} />
                <Text style={[styles.statLabelTextOrange, isDark && { color: '#FDBA74' }]}>Ofensiva</Text>
              </View>

              <Text style={styles.statNumberText}>
                <Text style={[styles.statNumberBold, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  {streak}{' '}
                </Text>
                <Text style={[styles.statNumberSuffixOrange, isDark && { color: '#FDBA74' }]}>dias</Text>
              </Text>

              <Text style={[styles.streakHighlightText, isDark && { color: '#FB923C' }]}>
                {streak >= 7 ? 'Uma semana seguida!' : streak > 0 ? 'Foco diário ativo!' : 'Comece hoje!'}
              </Text>

              <Text style={[styles.statFooterHintOrange, isDark && { color: '#FED7AA' }]}>
                Seu recorde: {streak} {streak === 1 ? 'dia' : 'dias'}
              </Text>
            </View>
          </View>

          {/* Atividade da Semana (7 Dias de Prática) */}
          <View
            style={[
              styles.weekActivityCard,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E1E7E5',
              },
            ]}
          >
            {weekDayLabels.map((dayLabel, idx) => {
              // Cálculo baseado na sequência do usuário terminando em hoje ou ontem
              let isCompleted = false;
              if (streak > 0) {
                const endIdx = hasCompletedToday ? todayDayOfWeek : todayDayOfWeek - 1;
                const startIdx = endIdx - (streak - 1);
                isCompleted = idx <= endIdx && idx >= startIdx;
              }
              const isToday = idx === todayDayOfWeek;

              return (
                <View key={idx} style={styles.dayCol}>
                  <Text
                    style={[
                      styles.dayLabelText,
                      isDark && { color: '#94A3B8' },
                      isToday && { color: isDark ? '#34D399' : '#07865E', fontWeight: '900' },
                    ]}
                  >
                    {dayLabel}
                  </Text>

                  <View
                    style={[
                      styles.dayCircle,
                      isDark && { backgroundColor: '#0F172A' },
                      isCompleted && styles.dayCircleCompleted,
                      isCompleted && isDark && { backgroundColor: '#064E3B' },
                      isToday && isCompleted && styles.dayCircleTodayCompleted,
                      isToday && !isCompleted && styles.dayCircleTodayPending,
                    ]}
                  >
                    {isCompleted ? (
                      <Check size={14} color={isToday ? '#FFFFFF' : isDark ? '#34D399' : '#10B981'} strokeWidth={3} />
                    ) : (
                      <View style={[styles.dayDotMuted, isDark && { backgroundColor: '#475569' }]} />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 4. SEÇÃO "SOBRE VOCÊ" (FIGMA 70:441)                                      */}
        {/* ========================================================================= */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
              Sobre você
            </Text>
            <TouchableOpacity
              onPress={() => {
                handleOpenEditProfile();
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.sectionActionLink, isDark && { color: '#34D399' }]}>Editar perfil</Text>
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.aboutInfoCard,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E1E7E5',
              },
            ]}
          >
            {/* E-mail */}
            <View style={styles.infoRowItem}>
              <View style={[styles.infoIconBox, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                <Mail size={18} color={isDark ? '#34D399' : '#07865E'} />
              </View>
              <View style={styles.infoTextCol}>
                <Text style={[styles.infoSubLabel, isDark && { color: '#94A3B8' }]}>E-mail</Text>
                <Text
                  style={[styles.infoValueText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                  numberOfLines={1}
                >
                  {displayEmail || 'Nenhum e-mail vinculado'}
                </Text>
              </View>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: isDark ? '#334155' : '#E1E7E5' }]} />

            {/* Trilha atual */}
            <View style={styles.infoRowItem}>
              <View style={[styles.infoIconBox, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                <CodeXml size={18} color={isDark ? '#34D399' : '#07865E'} />
              </View>
              <View style={styles.infoTextCol}>
                <Text style={[styles.infoSubLabel, isDark && { color: '#94A3B8' }]}>Trilha atual</Text>
                <Text
                  style={[styles.infoValueText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                  numberOfLines={1}
                >
                  {activeTrackTitle}
                </Text>
              </View>
            </View>

            <View style={[styles.cardDivider, { backgroundColor: isDark ? '#334155' : '#E1E7E5' }]} />

            {/* No Koda desde */}
            <View style={styles.infoRowItem}>
              <View style={[styles.infoIconBox, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                <CalendarDays size={18} color={isDark ? '#34D399' : '#07865E'} />
              </View>
              <View style={styles.infoTextCol}>
                <Text style={[styles.infoSubLabel, isDark && { color: '#94A3B8' }]}>No Koda desde</Text>
                <Text
                  style={[styles.infoValueText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                  numberOfLines={1}
                >
                  {user?.joinedAt || 'Hoje'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ========================================================================= */}
        {/* 5. SEÇÃO "SUAS CONQUISTAS" (FIGMA 70:466)                                 */}
        {/* ========================================================================= */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
              Suas conquistas
            </Text>
            <TouchableOpacity
              onPress={() => {
                router.push('/achievements');
              }}
              activeOpacity={0.7}
            >
              <Text style={[styles.sectionActionLink, isDark && { color: '#34D399' }]}>Ver todas →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.medalsRow}>
            {/* Medalha 1: Primeiro código */}
            {(() => {
              const isUnlocked = (completedLessons?.length || 0) > 0;
              return (
                <View style={[styles.medalItemCol, { opacity: isUnlocked ? 1 : 0.45 }]}>
                  <View
                    style={[
                      styles.medalBox,
                      isUnlocked
                        ? isDark
                          ? { backgroundColor: '#064E3B', borderBottomColor: '#10B981' }
                          : styles.medalBoxGreen
                        : {
                            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                            borderBottomColor: isDark ? '#334155' : '#CBD5E1',
                          },
                    ]}
                  >
                    <CodeXml size={27} color={isUnlocked ? (isDark ? '#34D399' : '#07865E') : '#94A3B8'} />
                  </View>
                  <Text
                    style={[styles.medalTitleText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    numberOfLines={2}
                  >
                    Primeiro código {isUnlocked ? '' : '🔒'}
                  </Text>
                </View>
              );
            })()}

            {/* Medalha 2: 7 dias de foco */}
            {(() => {
              const isUnlocked = streak >= 7;
              return (
                <View style={[styles.medalItemCol, { opacity: isUnlocked ? 1 : 0.45 }]}>
                  <View
                    style={[
                      styles.medalBox,
                      isUnlocked
                        ? isDark
                          ? { backgroundColor: '#431407', borderBottomColor: '#F97316' }
                          : styles.medalBoxOrange
                        : {
                            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                            borderBottomColor: isDark ? '#334155' : '#CBD5E1',
                          },
                    ]}
                  >
                    <Flame size={27} color={isUnlocked ? (isDark ? '#FB923C' : '#D97724') : '#94A3B8'} />
                  </View>
                  <Text
                    style={[styles.medalTitleText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    numberOfLines={2}
                  >
                    7 dias de foco {isUnlocked ? '' : '🔒'}
                  </Text>
                </View>
              );
            })()}

            {/* Medalha 3: 1.000 XP */}
            {(() => {
              const isUnlocked = userXP >= 1000;
              return (
                <View style={[styles.medalItemCol, { opacity: isUnlocked ? 1 : 0.45 }]}>
                  <View
                    style={[
                      styles.medalBox,
                      isUnlocked
                        ? isDark
                          ? { backgroundColor: '#2E1065', borderBottomColor: '#8B5CF6' }
                          : styles.medalBoxPurple
                        : {
                            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                            borderBottomColor: isDark ? '#334155' : '#CBD5E1',
                          },
                    ]}
                  >
                    <Zap size={27} color={isUnlocked ? (isDark ? '#A78BFA' : '#7160CF') : '#94A3B8'} />
                  </View>
                  <Text
                    style={[styles.medalTitleText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    numberOfLines={2}
                  >
                    1.000 XP {isUnlocked ? '' : '🔒'}
                  </Text>
                </View>
              );
            })()}
          </View>
        </View>
      </ScrollView>

      {/* ========================================================================= */}
      {/* MODAL 1: TELA DE EDITAR O AVATAR (FIGMA 70:974, 74:798, 74:899)            */}
      {/* ========================================================================= */}
      <Modal
        visible={avatarModalVisible}
        animationType="slide"
        onRequestClose={() => setAvatarModalVisible(false)}
      >
        <SafeAreaView
          style={[styles.modalScreenSafe, { backgroundColor: isDark ? '#0F172A' : '#FCFCF8' }]}
          edges={['left', 'right', 'bottom']}
        >
          <ScrollView
            contentContainerStyle={[styles.modalScrollBody, { paddingBottom: insets.bottom + 30 }]}
            showsVerticalScrollIndicator={false}
          >
            {/* Capa Koda com Barra de Edição */}
            <View style={[styles.capaKodaModal, { paddingTop: insets.top + 16 }]}>
              <View style={styles.modalHeaderBar}>
                <TouchableOpacity
                  style={styles.btnBackModal}
                  onPress={() => {
                    setAvatarModalVisible(false);
                  }}
                  activeOpacity={0.8}
                >
                  <ArrowLeft size={22} color="#07865E" />
                </TouchableOpacity>

                <View style={styles.modalHeaderTitles}>
                  <Text style={styles.modalHeaderTitleText}>Editar avatar</Text>
                  <Text style={styles.modalHeaderSubText}>Seu Koda, com a sua personalidade.</Text>
                </View>
              </View>
            </View>

            {/* Cartão de Prévia com Palco Visual */}
            <View
              style={[
                styles.avatarPreviewCard,
                {
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E1E7E5',
                },
              ]}
            >
              {/* Controles da Prévia */}
              <View style={styles.previewControlsHeader}>
                <View style={styles.previewIndicatorPill}>
                  <View style={styles.previewIndicatorDot} />
                  <Text style={[styles.previewIndicatorText, isDark && { color: '#34D399' }]}>PRÉVIA</Text>
                </View>

                <TouchableOpacity
                  style={styles.restoreBtn}
                  onPress={handleResetAvatar}
                  activeOpacity={0.7}
                >
                  <RotateCcw size={13} color={isDark ? '#94A3B8' : '#667386'} />
                  <Text style={[styles.restoreBtnText, isDark && { color: '#94A3B8' }]}>Restaurar</Text>
                </TouchableOpacity>
              </View>

              {/* Palco do Avatar com Cor de Fundo, Halo e Watermark */}
              <View style={[styles.avatarStageBox, { backgroundColor: currentBgObj.bgHex }]}>
                {/* Halo Decorativo */}
                <View style={styles.mascotHaloCircle} />

                {/* Tag de Código Inclinada */}
                <View style={styles.watermarkCodeTag}>
                  <Text style={[styles.watermarkCodeText, { color: currentBgObj.watermarkHex }]}>
                    {'</>'}
                  </Text>
                </View>

                {/* Sparkles Decorativo */}
                <View style={styles.stageSparkle}>
                  <Sparkles size={20} color={currentBgObj.watermarkHex} />
                </View>

                {/* Mascote Koda no Palco com Acessório */}
                <KodaMascot
                  size={150}
                  color={
                    COLOR_OPTIONS.find((c) => c.id === previewColor)?.mascotColor || 'green'
                  }
                  background={previewBg}
                  accessory={previewAccessory}
                />
              </View>

              {/* Identidade da Prévia */}
              <View style={styles.previewFooterRow}>
                <Text style={[styles.previewFooterName, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  {displayName}
                </Text>
                <View style={[styles.appliedStylePill, isDark && { backgroundColor: '#064E3B' }]}>
                  <Check size={12} color={isDark ? '#34D399' : '#147653'} strokeWidth={3} />
                  <Text style={[styles.appliedStylePillText, isDark && { color: '#A7F3D0' }]}>
                    {avatarCategory === 'backgrounds' && `Fundo ${currentBgObj.name}`}
                    {avatarCategory === 'colors' && `Cor ${currentColorObj.name}`}
                    {avatarCategory === 'accessories' &&
                      (ACCESSORY_OPTIONS.find((a) => a.id === previewAccessory)?.name || 'Sem acessório')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Seção Personalização */}
            <View style={styles.customizationSection}>
              <View style={styles.customizationHeadingBox}>
                <Text style={[styles.customizationTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Deixe com a sua cara
                </Text>
                <Text style={[styles.customizationSub, isDark && { color: '#94A3B8' }]}>
                  Escolha uma categoria e toque para experimentar.
                </Text>
              </View>

              {/* Tabs de Categoria: Cores | Acessórios | Fundos */}
              <View style={[styles.categoryTabsTrack, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                {/* Tab Cores */}
                <TouchableOpacity
                  style={[
                    styles.categoryTabBtn,
                    avatarCategory === 'colors' &&
                      (isDark ? { backgroundColor: '#1E293B', borderColor: '#10B981', borderWidth: 1 } : styles.categoryTabActive),
                  ]}
                  onPress={() => {
                    setAvatarCategory('colors');
                  }}
                  activeOpacity={0.8}
                >
                  <Palette
                    size={16}
                    color={
                      avatarCategory === 'colors'
                        ? isDark
                          ? '#34D399'
                          : '#147653'
                        : isDark
                          ? '#94A3B8'
                          : '#667386'
                    }
                  />
                  <Text
                    style={[
                      styles.categoryTabText,
                      isDark && { color: '#94A3B8' },
                      avatarCategory === 'colors' && [
                        styles.categoryTabTextActive,
                        isDark && { color: '#34D399' },
                      ],
                    ]}
                  >
                    Cores
                  </Text>
                </TouchableOpacity>

                {/* Tab Acessórios */}
                <TouchableOpacity
                  style={[
                    styles.categoryTabBtn,
                    avatarCategory === 'accessories' &&
                      (isDark ? { backgroundColor: '#1E293B', borderColor: '#10B981', borderWidth: 1 } : styles.categoryTabActive),
                  ]}
                  onPress={() => {
                    setAvatarCategory('accessories');
                  }}
                  activeOpacity={0.8}
                >
                  <Glasses
                    size={16}
                    color={
                      avatarCategory === 'accessories'
                        ? isDark
                          ? '#34D399'
                          : '#147653'
                        : isDark
                          ? '#94A3B8'
                          : '#667386'
                    }
                  />
                  <Text
                    style={[
                      styles.categoryTabText,
                      isDark && { color: '#94A3B8' },
                      avatarCategory === 'accessories' && [
                        styles.categoryTabTextActive,
                        isDark && { color: '#34D399' },
                      ],
                    ]}
                  >
                    Acessórios
                  </Text>
                </TouchableOpacity>

                {/* Tab Fundos */}
                <TouchableOpacity
                  style={[
                    styles.categoryTabBtn,
                    avatarCategory === 'backgrounds' &&
                      (isDark ? { backgroundColor: '#1E293B', borderColor: '#10B981', borderWidth: 1 } : styles.categoryTabActive),
                  ]}
                  onPress={() => {
                    setAvatarCategory('backgrounds');
                  }}
                  activeOpacity={0.8}
                >
                  <ImageIcon
                    size={16}
                    color={
                      avatarCategory === 'backgrounds'
                        ? isDark
                          ? '#34D399'
                          : '#147653'
                        : isDark
                          ? '#94A3B8'
                          : '#667386'
                    }
                  />
                  <Text
                    style={[
                      styles.categoryTabText,
                      isDark && { color: '#94A3B8' },
                      avatarCategory === 'backgrounds' && [
                        styles.categoryTabTextActive,
                        isDark && { color: '#34D399' },
                      ],
                    ]}
                  >
                    Fundos
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Subtítulo da Coleção com Contagem */}
              <View style={styles.collectionHeadingRow}>
                <Text style={[styles.collectionTitleText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  {avatarCategory === 'colors' && 'Escolha sua cor'}
                  {avatarCategory === 'accessories' && 'Escolha seu acessório'}
                  {avatarCategory === 'backgrounds' && 'Escolha seu fundo'}
                </Text>
                <Text style={[styles.collectionCountText, isDark && { color: '#94A3B8' }]}>
                  16 combinações por cor (64 modelos)
                </Text>
              </View>

              {/* Grid 2x2 de Opções */}
              <View style={styles.optionsGrid}>
                {/* 1. FUNDOS */}
                {avatarCategory === 'backgrounds' &&
                  BACKGROUND_OPTIONS.map((item) => {
                    const isSelected = previewBg === item.id;

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.optionGridCard,
                          {
                            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                            borderColor: isSelected ? '#07865E' : isDark ? '#334155' : '#E1E7E5',
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                        onPress={() => {
                          setPreviewBg(item.id);
                        }}
                        activeOpacity={0.85}
                      >
                        <View style={[styles.sampleThumbnail, { backgroundColor: item.bgHex }]}>
                          <Image
                            source={getKodaAvatarSource(previewColor, item.id, previewAccessory)}
                            style={{ width: 56, height: 56, borderRadius: 10 }}
                            resizeMode="cover"
                          />
                          {isSelected && (
                            <View style={styles.selectedCheckPill}>
                              <Check size={11} color="#FFFFFF" strokeWidth={3} />
                            </View>
                          )}
                        </View>
                        <Text
                          style={[
                            styles.optionLabelText,
                            isSelected && styles.optionLabelTextSelected,
                            { color: isSelected ? (isDark ? '#34D399' : '#147653') : isDark ? '#F8FAFC' : '#1E293B' },
                          ]}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}

                {/* 2. CORES */}
                {avatarCategory === 'colors' &&
                  COLOR_OPTIONS.map((item) => {
                    const isSelected = previewColor === item.id;

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.optionGridCard,
                          {
                            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                            borderColor: isSelected ? '#07865E' : isDark ? '#334155' : '#E1E7E5',
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                        onPress={() => {
                          setPreviewColor(item.id);
                        }}
                        activeOpacity={0.85}
                      >
                        <View style={[styles.sampleThumbnail, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                          <Image
                            source={getKodaAvatarSource(item.id, previewBg, previewAccessory)}
                            style={{ width: 56, height: 56, borderRadius: 10 }}
                            resizeMode="cover"
                          />
                          {isSelected && (
                            <View style={styles.selectedCheckPill}>
                              <Check size={11} color="#FFFFFF" strokeWidth={3} />
                            </View>
                          )}
                        </View>
                        <Text
                          style={[
                            styles.optionLabelText,
                            isSelected && styles.optionLabelTextSelected,
                            { color: isSelected ? (isDark ? '#34D399' : '#147653') : isDark ? '#F8FAFC' : '#1E293B' },
                          ]}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}

                {/* 3. ACESSÓRIOS */}
                {avatarCategory === 'accessories' &&
                  ACCESSORY_OPTIONS.map((item) => {
                    const isSelected = previewAccessory === item.id;

                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.optionGridCard,
                          {
                            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                            borderColor: isSelected ? '#07865E' : isDark ? '#334155' : '#E1E7E5',
                            borderWidth: isSelected ? 2 : 1,
                          },
                        ]}
                        onPress={() => {
                          setPreviewAccessory(item.id);
                        }}
                        activeOpacity={0.85}
                      >
                        <View style={[styles.sampleThumbnail, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                          <Image
                            source={getKodaAvatarSource(previewColor, previewBg, item.id)}
                            style={{ width: 56, height: 56, borderRadius: 10 }}
                            resizeMode="cover"
                          />
                          {isSelected && (
                            <View style={styles.selectedCheckPill}>
                              <Check size={11} color="#FFFFFF" strokeWidth={3} />
                            </View>
                          )}
                        </View>
                        <Text
                          style={[
                            styles.optionLabelText,
                            isSelected && styles.optionLabelTextSelected,
                            { color: isSelected ? (isDark ? '#34D399' : '#147653') : isDark ? '#F8FAFC' : '#1E293B' },
                          ]}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
              </View>

              {/* Banner de Incentivo de Evolução */}
              <View style={[styles.incentiveBanner, isDark && { backgroundColor: '#064E3B' }]}>
                <Sparkles size={20} color={isDark ? '#34D399' : '#147653'} />
                <Text style={[styles.incentiveBannerText, isDark && { color: '#A7F3D0' }]}>
                  Continue aprendendo! Novos estilos esperam por você nos próximos níveis.
                </Text>
              </View>
            </View>

            {/* Botão de Salvar Alterações 3D */}
            <View style={styles.saveActionBox}>
              <TouchableOpacity
                style={styles.btnSave3DOuter}
                onPress={handleSaveAvatar}
                activeOpacity={0.88}
              >
                <View style={styles.btnSave3DInner}>
                  <Check size={20} color="#FFFFFF" strokeWidth={2.8} />
                  <Text style={styles.btnSave3DText}>Salvar alterações</Text>
                </View>
              </TouchableOpacity>
              <Text style={[styles.saveCaption, isDark && { color: '#94A3B8' }]}>
                Seu novo visual aparecerá no perfil e no ranking.
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 2: TELA DE EDITAR O PERFIL (FIGMA 87:337)                           */}
      {/* ========================================================================= */}
      <Modal
        visible={editProfileVisible}
        animationType="slide"
        onRequestClose={() => setEditProfileVisible(false)}
      >
        <SafeAreaView
          style={[styles.modalScreenSafe, { backgroundColor: isDark ? '#0F172A' : '#FCFCF8' }]}
          edges={['left', 'right', 'bottom']}
        >
          <ScrollView
            contentContainerStyle={[styles.modalScrollBody, { paddingBottom: insets.bottom + 30 }]}
            showsVerticalScrollIndicator={false}
          >
            {/* Capa Koda com Barra da Página */}
            <View style={[styles.capaKodaModal, { paddingTop: insets.top + 16 }]}>
              <View style={styles.modalHeaderBar}>
                <TouchableOpacity
                  style={styles.btnBackModal}
                  onPress={() => {
                    setEditProfileVisible(false);
                  }}
                  activeOpacity={0.8}
                >
                  <ArrowLeft size={22} color="#07865E" />
                </TouchableOpacity>

                <View style={styles.modalHeaderTitles}>
                  <Text style={styles.modalHeaderTitleText}>Editar perfil</Text>
                  <Text style={styles.modalHeaderSubText}>Deixe seu perfil com a sua cara.</Text>
                </View>
              </View>
            </View>

            {/* Cartão de Identidade Compacto */}
            <View
              style={[
                styles.editProfileIdentityCard,
                {
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  borderColor: isDark ? '#334155' : '#E1E7E5',
                },
              ]}
            >
              <View
                style={[
                  styles.avatarFrameCompact,
                  {
                    backgroundColor: currentBgObj.bgHex,
                    borderColor: '#BCEBD2',
                  },
                ]}
              >
                <KodaMascot
                  size={74}
                  color={currentColorObj.mascotColor}
                  background={user?.avatarBackground || 'mint'}
                  accessory={user?.avatarAccessory || 'none'}
                />
              </View>

              <View style={styles.identityInfoCol}>
                <Text
                  style={[styles.profileNameTextCompact, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                  numberOfLines={1}
                >
                  {formName}
                </Text>
                <Text style={[styles.profileHandleText, isDark && { color: '#94A3B8' }]}>
                  {formUsername}
                </Text>

                <TouchableOpacity
                  style={styles.editAvatarInlineLink}
                  onPress={() => {
                    setEditProfileVisible(false);
                    setTimeout(() => handleOpenAvatarEditor(), 300);
                  }}
                  activeOpacity={0.7}
                >
                  <Pencil size={13} color={isDark ? '#34D399' : '#147653'} />
                  <Text style={[styles.editAvatarText, isDark && { color: '#34D399' }]}>Editar avatar</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Dados Pessoais / Formulário */}
            <View style={styles.formSectionContainer}>
              <Text style={[styles.sectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 12 }]}>
                Sobre você
              </Text>

              {/* Campo: Nome Completo */}
              <View style={styles.formFieldBox}>
                <Text style={[styles.formFieldLabel, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Nome completo
                </Text>
                <View
                  style={[
                    styles.formInputWrapper,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E1E7E5',
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.formInputText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    value={formName}
                    onChangeText={setFormName}
                    placeholder="Seu nome completo"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Campo: Nome de Usuário */}
              <View style={styles.formFieldBox}>
                <Text style={[styles.formFieldLabel, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Nome de usuário
                </Text>
                <View
                  style={[
                    styles.formInputWrapper,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E1E7E5',
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.formInputText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    value={formUsername}
                    onChangeText={setFormUsername}
                    placeholder="@seunome.code"
                    placeholderTextColor="#94A3B8"
                    autoCapitalize="none"
                  />
                </View>
                <Text style={[styles.formFieldHelperText, isDark && { color: '#94A3B8' }]}>
                  É assim que seus amigos encontram você no Koda.
                </Text>
              </View>

              {/* Campo: E-mail */}
              <View style={styles.formFieldBox}>
                <Text style={[styles.formFieldLabel, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  E-mail
                </Text>
                <View
                  style={[
                    styles.formInputWrapper,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E1E7E5',
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.formInputText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    value={formEmail}
                    onChangeText={setFormEmail}
                    placeholder="seuemail@exemplo.com"
                    placeholderTextColor="#94A3B8"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              {/* Campo: Trilha Atual (Seletor) */}
              <View style={styles.formFieldBox}>
                <Text style={[styles.formFieldLabel, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Trilha atual
                </Text>
                <TouchableOpacity
                  style={[
                    styles.formInputWrapper,
                    styles.formSelectWrapper,
                    {
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      borderColor: isDark ? '#334155' : '#E1E7E5',
                    },
                  ]}
                  onPress={() => setFormTrackDropdownOpen(!formTrackDropdownOpen)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.formInputText, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                    {CAREER_PATHS.find((p) => p.id === formTrackId)?.title || activeTrackTitle}
                  </Text>
                  <ChevronDown size={18} color={isDark ? '#94A3B8' : '#667386'} />
                </TouchableOpacity>

                {/* Menu Dropdown de Trilhas */}
                {formTrackDropdownOpen && (
                  <View
                    style={[
                      styles.trackDropdownMenu,
                      {
                        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                        borderColor: isDark ? '#334155' : '#E1E7E5',
                      },
                    ]}
                  >
                    {CAREER_PATHS.map((track) => (
                      <TouchableOpacity
                        key={track.id}
                        style={[
                          styles.trackDropdownItem,
                          isDark && { borderBottomColor: '#334155' },
                          formTrackId === track.id &&
                            (isDark ? { backgroundColor: '#064E3B' } : styles.trackDropdownItemActive),
                        ]}
                        onPress={() => {
                          setFormTrackId(track.id);
                          setFormTrackDropdownOpen(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.trackDropdownItemText,
                            formTrackId === track.id && styles.trackDropdownItemTextActive,
                            {
                              color:
                                formTrackId === track.id
                                  ? isDark
                                    ? '#34D399'
                                    : '#07865E'
                                  : isDark
                                    ? '#F8FAFC'
                                    : '#1E293B',
                            },
                          ]}
                        >
                          {track.title}
                        </Text>
                        {formTrackId === track.id && (
                          <Check size={16} color={isDark ? '#34D399' : '#07865E'} strokeWidth={3} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Data de Entrada */}
              <View style={styles.joinedAtRow}>
                <CalendarDays size={15} color={isDark ? '#94A3B8' : '#667386'} />
                <Text style={[styles.joinedAtText, isDark && { color: '#94A3B8' }]}>{displayJoined}</Text>
              </View>

              {/* Presença / Status */}
              <View
                style={[
                  styles.cardDivider,
                  { marginVertical: 18, backgroundColor: isDark ? '#334155' : '#E1E7E5' },
                ]}
              />

              <Text style={[styles.sectionHeading, { color: isDark ? '#F8FAFC' : '#1E293B', marginBottom: 12 }]}>
                Seu status
              </Text>

              <View
                style={[
                  styles.presenceEditCard,
                  {
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    borderColor: isDark ? '#334155' : '#E1E7E5',
                  },
                ]}
              >
                <Text style={[styles.presenceSub, isDark && { color: '#94A3B8' }]}>Visível para amigos</Text>

                <View style={[styles.statusSelectorTrack, { backgroundColor: isDark ? '#0F172A' : '#F3F5F3' }]}>
                  <TouchableOpacity
                    style={[styles.statusPillBtn, formStatusOnline && styles.statusPillActive]}
                    onPress={() => {
                      setFormStatusOnline(true);
                    }}
                    activeOpacity={0.85}
                  >
                    {formStatusOnline && <View style={styles.statusDotOnline} />}
                    <Text
                      style={[
                        styles.statusPillText,
                        isDark && !formStatusOnline && { color: '#94A3B8' },
                        formStatusOnline && styles.statusPillTextActive,
                      ]}
                    >
                      Online
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.statusPillBtn, !formStatusOnline && styles.statusPillOfflineActive]}
                    onPress={() => {
                      setFormStatusOnline(false);
                    }}
                    activeOpacity={0.85}
                  >
                    {!formStatusOnline && <View style={styles.statusDotOffline} />}
                    <Text
                      style={[
                        styles.statusPillText,
                        isDark && formStatusOnline && { color: '#94A3B8' },
                        !formStatusOnline && styles.statusPillTextActive,
                      ]}
                    >
                      Offline
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Ações de Edição: Salvar e Cancelar */}
              <View style={styles.editProfileActionsBox}>
                <TouchableOpacity
                  style={styles.btnSave3DOuter}
                  onPress={handleSaveProfile}
                  activeOpacity={0.88}
                >
                  <View style={styles.btnSave3DInner}>
                    <Check size={18} color="#FFFFFF" strokeWidth={2.8} />
                    <Text style={styles.btnSave3DText}>Salvar alterações</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnCancelEdit}
                  onPress={() => {
                    setEditProfileVisible(false);
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.btnCancelEditText, isDark && { color: '#94A3B8' }]}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 3: CONFIGURAÇÕES GERAIS (TEMA, TAMANHO, OFFLINE, LOGOUT)            */}
      {/* ========================================================================= */}
      <Modal
        visible={settingsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.settingsDialogCard,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E2E8F0',
              },
            ]}
          >
            {/* Header Modal */}
            <View style={styles.settingsDialogHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Settings size={20} color="#07865E" />
                <Text style={[styles.settingsDialogTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                  Configurações
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setSettingsModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} />
              </TouchableOpacity>
            </View>

            {/* Tema */}
            <Text style={[styles.dialogSectionHeading, { color: isDark ? '#94A3B8' : '#64748B' }]}>
              APARÊNCIA DO APLICATIVO
            </Text>
            <View style={styles.themeRowSelector}>
              {(['system', 'light', 'dark'] as const).map((mode) => {
                const isActive = themeMode === mode;
                const label = mode === 'system' ? 'Auto' : mode === 'light' ? 'Claro' : 'Escuro';
                const IconComponent = mode === 'system' ? Smartphone : mode === 'light' ? Sun : Moon;

                return (
                  <TouchableOpacity
                    key={mode}
                    style={[
                      styles.themePillBtn,
                      {
                        backgroundColor: isActive
                          ? isDark
                            ? '#064E3B'
                            : '#E9F8EF'
                          : isDark
                          ? '#0F172A'
                          : '#F1F5F9',
                        borderColor: isActive ? '#10B981' : isDark ? '#334155' : '#E2E8F0',
                      },
                    ]}
                    onPress={() => setThemeMode(mode)}
                    activeOpacity={0.75}
                  >
                    <IconComponent
                      size={15}
                      color={isActive ? (isDark ? '#34D399' : '#07865E') : isDark ? '#94A3B8' : '#64748B'}
                    />
                    <Text
                      style={[
                        styles.themePillText,
                        {
                          fontFamily: isActive ? 'Nunito-Black' : 'Nunito-Bold',
                          color: isActive
                            ? isDark
                              ? '#34D399'
                              : '#07865E'
                            : isDark
                            ? '#CBD5E1'
                            : '#64748B',
                        },
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Alternância do Modo Offline */}
            <View style={[styles.cardDivider, { marginVertical: 12, backgroundColor: isDark ? '#334155' : '#E2E8F0' }]} />
            <TouchableOpacity
              style={styles.settingsMenuRow}
              onPress={() => {
                toggleOfflineMode();
              }}
              activeOpacity={0.75}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 10 }}>
                {isOfflineSimulated ? (
                  <WifiOff size={18} color="#EA580C" />
                ) : (
                  <Wifi size={18} color="#10B981" />
                )}
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.settingsMenuRowTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}
                    numberOfLines={1}
                  >
                    Modo Offline Simulado
                  </Text>
                  <Text
                    style={[styles.settingsMenuRowSub, { color: isDark ? '#94A3B8' : '#64748B' }]}
                    numberOfLines={1}
                  >
                    {isOfflineSimulated ? 'Economizando dados móveis' : 'Conectado à nuvem'}
                  </Text>
                </View>
              </View>
              <View
                style={[
                  styles.offlineToggleIndicator,
                  { flexShrink: 0 },
                  isOfflineSimulated && { backgroundColor: '#EA580C' },
                ]}
              >
                <Text style={styles.offlineToggleText}>{isOfflineSimulated ? 'ATIVO' : 'DESAT'}</Text>
              </View>
            </TouchableOpacity>

            {/* Fontes Oficiais e Licenças */}
            <TouchableOpacity
              style={styles.settingsMenuRow}
              onPress={() => {
                setSourcesModalVisible(true);
              }}
              activeOpacity={0.75}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                <Award size={18} color="#6366F1" />
                <Text
                  style={[styles.settingsMenuRowTitle, { color: isDark ? '#F8FAFC' : '#1E293B', flex: 1 }]}
                  numberOfLines={1}
                >
                  Fontes Oficiais & Licenças
                </Text>
              </View>
            </TouchableOpacity>

            {/* Botão Sair da Conta */}
            <View style={[styles.cardDivider, { marginVertical: 12, backgroundColor: isDark ? '#334155' : '#E2E8F0' }]} />
            <TouchableOpacity
              style={[
                styles.btnLogoutRow,
                isDark && {
                  backgroundColor: '#2A1215',
                  borderColor: '#4A1D24',
                  borderBottomColor: '#7F1D1D',
                },
              ]}
              onPress={handleLogout}
              activeOpacity={0.8}
            >
              <LogOut size={18} color={isDark ? '#F87171' : '#EF4444'} />
              <Text style={[styles.btnLogoutText, isDark && { color: '#F87171' }]}>Encerrar Sessão</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 4: TODAS AS CONQUISTAS DO USUÁRIO                                   */}
      {/* ========================================================================= */}
      <Modal
        visible={allAchievementsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAllAchievementsVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.achievementsModalCard,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E2E8F0',
              },
            ]}
          >
            <View style={styles.settingsDialogHeader}>
              <Text style={[styles.settingsDialogTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                Galeria de Conquistas
              </Text>
              <TouchableOpacity onPress={() => setAllAchievementsVisible(false)}>
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
              {[
                { title: 'Primeiro código', desc: 'Completou seu primeiro exercício de código no Koda', icon: CodeXml, color: isDark ? '#34D399' : '#07865E', bg: isDark ? '#064E3B' : '#E9F8EF', unlocked: (completedLessons?.length || 0) > 0 },
                { title: '7 dias de foco', desc: 'Manteve uma semana ininterrupta de estudos diários', icon: Flame, color: isDark ? '#FB923C' : '#D97724', bg: isDark ? '#431407' : '#FFF4E4', unlocked: streak >= 7 },
                { title: '1.000 XP', desc: 'Acumulou mais de 1.000 pontos de experiência no app', icon: Zap, color: isDark ? '#A78BFA' : '#7160CF', bg: isDark ? '#2E1065' : '#F0EEFF', unlocked: userXP >= 1000 },
                { title: 'Arquiteto de Algoritmos', desc: 'Concluiu todos os módulos da Trilha de Programação', icon: Award, color: isDark ? '#34D399' : '#10B981', bg: isDark ? '#064E3B' : '#DCFCE7', unlocked: false },
                { title: 'Sentinela Digital', desc: 'Dominou os conceitos de proteção e segurança na web', icon: Sprout, color: isDark ? '#A78BFA' : '#8B5CF6', bg: isDark ? '#2E1065' : '#EDE9FE', unlocked: false },
              ].map((badge, idx) => {
                const IconC = badge.icon;
                return (
                  <View
                    key={idx}
                    style={[
                      styles.achievementRowItem,
                      { opacity: badge.unlocked ? 1 : 0.55 },
                      { borderColor: isDark ? '#334155' : '#E2E8F0' },
                    ]}
                  >
                    <View style={[styles.medalBox, { backgroundColor: badge.bg, width: 48, height: 48 }]}>
                      <IconC size={22} color={badge.color} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={[styles.achievementTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                        {badge.title} {badge.unlocked ? '✓' : '🔒'}
                      </Text>
                      <Text style={[styles.achievementDesc, isDark && { color: '#94A3B8' }]}>{badge.desc}</Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ========================================================================= */}
      {/* MODAL 5: FONTES E LICENÇAS                                                */}
      {/* ========================================================================= */}
      <Modal
        visible={sourcesModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSourcesModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.settingsDialogCard,
              {
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                borderColor: isDark ? '#334155' : '#E2E8F0',
              },
            ]}
          >
            <View style={styles.settingsDialogHeader}>
              <Text style={[styles.settingsDialogTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                Fontes Oficiais & Licenças
              </Text>
              <TouchableOpacity onPress={() => setSourcesModalVisible(false)}>
                <X size={20} color={isDark ? '#94A3B8' : '#667386'} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              <Text style={[styles.sourcesNoticeText, { color: isDark ? '#CBD5E1' : '#334155' }]}>
                {NOTICE_ORIGINAL_CONTENT}
              </Text>
              {OFFICIAL_SOURCES.map((src, idx) => (
                <View key={idx} style={[styles.sourceItemBox, isDark && { borderBottomColor: '#334155' }]}>
                  <Text style={[styles.sourceItemTitle, { color: isDark ? '#F8FAFC' : '#1E293B' }]}>
                    {src.title}
                  </Text>
                  <Text style={[styles.sourceItemOrg, isDark && { color: '#94A3B8' }]}>{src.organization}</Text>
                  <Text style={[styles.sourceItemLicense, isDark && { color: '#34D399' }]}>Licença: {src.license}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Genérico de Feedback */}
      <KodaFeedbackModal
        visible={feedbackModal.visible}
        title={feedbackModal.title}
        message={feedbackModal.message}
        type={feedbackModal.type || 'success'}
        confirmText={feedbackModal.confirmText || 'OK'}
        cancelText={feedbackModal.cancelText}
        onConfirm={feedbackModal.onConfirm || (() => setFeedbackModal((prev) => ({ ...prev, visible: false })))}
        onCancel={feedbackModal.onCancel}
        onDismiss={() => setFeedbackModal((prev) => ({ ...prev, visible: false }))}
      />
    </SafeAreaView>
  );
}

// =========================================================================
// ESTILOS VISUAIS ALINHADOS COM FIGMA 70:358, 70:974, 74:798, 74:899, 87:337
// =========================================================================

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
  },
  scrollBody: {
    flexGrow: 1,
  },

  // 1. Capa Koda & Top Bar
  heroSection: {
    width: '100%',
    position: 'relative',
    marginBottom: 16,
  },
  capaKoda: {
    backgroundColor: '#07865E',
    height: 180,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 20,
    width: '100%',
  },
  topProfileBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  greetingBox: {
    flex: 1,
  },
  greetingTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 27,
    color: '#FFFFFF',
    letterSpacing: -0.6,
  },
  greetingSubtitle: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#D4F8E7',
    marginTop: 2,
  },
  settingsBtnOuter: {
    backgroundColor: '#D0F2E2',
    borderRadius: 16,
    paddingBottom: 3,
  },
  settingsBtnInner: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    width: 44,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // 2. Cartão de Identidade
  identityCard: {
    marginTop: -55,
    marginHorizontal: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarEditCol: {
    alignItems: 'center',
    gap: 6,
  },
  avatarFrame: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarFrameCompact: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  editAvatarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editAvatarText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#147653',
  },
  identityInfoCol: {
    flex: 1,
    gap: 4,
  },
  profileNameText: {
    fontFamily: 'Nunito-Black',
    fontSize: 23,
    letterSpacing: -0.5,
  },
  profileNameTextCompact: {
    fontFamily: 'Nunito-Black',
    fontSize: 19,
  },
  profileHandleText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 13,
    color: '#667386',
  },
  levelBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#E9F8EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    gap: 5,
    marginTop: 2,
  },
  levelBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#147653',
  },
  cardDivider: {
    height: 1,
    width: '100%',
  },

  // Presença Row
  presenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  presenceTextBox: {
    gap: 2,
  },
  presenceLabel: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
  },
  presenceSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  statusSelectorTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 100,
    alignItems: 'center',
    gap: 2,
  },
  statusPillBtn: {
    paddingHorizontal: 10,
    height: 33,
    borderRadius: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  statusPillActive: {
    backgroundColor: '#10B981',
  },
  statusPillOfflineActive: {
    backgroundColor: '#667386',
  },
  statusDotOnline: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  statusDotOffline: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  statusPillText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 12,
    color: '#667386',
  },
  statusPillTextActive: {
    color: '#FFFFFF',
    fontFamily: 'Nunito-Black',
  },

  // 3. Seções Genéricas
  sectionContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
  },
  sectionActionLink: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#147653',
  },

  // Cards de XP e Ofensiva Lado a Lado
  statsCardsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCardXP: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    gap: 8,
  },
  statCardStreak: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 14,
    gap: 8,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statLabelTextGreen: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#147653',
  },
  statLabelTextOrange: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#9B5A20',
  },
  statNumberText: {
    fontFamily: 'Nunito-Black',
  },
  statNumberBold: {
    fontFamily: 'Nunito-Black',
    fontSize: 29,
  },
  statNumberSuffixGreen: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#147653',
  },
  statNumberSuffixOrange: {
    fontFamily: 'Nunito-Black',
    fontSize: 17,
    color: '#9B5A20',
  },
  levelProgressTrack: {
    height: 8,
    borderRadius: 100,
    backgroundColor: '#CEE7D8',
    width: '100%',
    overflow: 'hidden',
  },
  levelProgressFill: {
    height: 8,
    borderRadius: 100,
    backgroundColor: '#10B981',
  },
  statFooterHintGreen: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#147653',
  },
  streakHighlightText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#9B5A20',
  },
  statFooterHintOrange: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#8D6D49',
  },

  // Atividade da Semana
  weekActivityCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dayCol: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  dayLabelText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 10,
    color: '#667386',
  },
  dayCircle: {
    width: 27,
    height: 27,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F5F3',
  },
  dayCircleCompleted: {
    backgroundColor: '#E9F8EF',
  },
  dayCircleTodayCompleted: {
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#07865E',
  },
  dayCircleTodayPending: {
    borderWidth: 2,
    borderColor: '#07865E',
  },
  dayDotMuted: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },

  // 4. Sobre Você Card
  aboutInfoCard: {
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    overflow: 'hidden',
  },
  infoRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 12,
  },
  infoIconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTextCol: {
    flex: 1,
    gap: 1,
  },
  infoSubLabel: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  infoValueText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
  },

  // 5. Suas Conquistas
  medalsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 3,
  },
  medalItemCol: {
    flex: 1,
    alignItems: 'center',
    gap: 7,
  },
  medalBox: {
    width: 54,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
  },
  medalBoxGreen: {
    backgroundColor: '#E9F8EF',
    borderBottomColor: '#07865E',
  },
  medalBoxOrange: {
    backgroundColor: '#FFF4E4',
    borderBottomColor: '#D97724',
  },
  medalBoxPurple: {
    backgroundColor: '#F0EEFF',
    borderBottomColor: '#7160CF',
  },
  medalTitleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    textAlign: 'center',
  },

  // Modais Comuns
  modalScreenSafe: {
    flex: 1,
  },
  modalScrollBody: {
    flexGrow: 1,
  },
  capaKodaModal: {
    backgroundColor: '#07865E',
    height: 166,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingHorizontal: 20,
    width: '100%',
    marginBottom: 16,
  },
  modalHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  btnBackModal: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 3,
    borderBottomColor: '#BCEBD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderTitles: {
    flex: 1,
    gap: 1,
  },
  modalHeaderTitleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 25,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  modalHeaderSubText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#D4F8E7',
  },

  // Modal Avatar Prévia
  avatarPreviewCard: {
    marginHorizontal: 20,
    marginTop: -55,
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  previewControlsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewIndicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  previewIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  previewIndicatorText: {
    fontFamily: 'Nunito-Black',
    fontSize: 11,
    color: '#147653',
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  restoreBtnText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 11,
    color: '#667386',
  },
  avatarStageBox: {
    height: 166,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  mascotHaloCircle: {
    position: 'absolute',
    width: 148,
    height: 148,
    borderRadius: 74,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  watermarkCodeTag: {
    position: 'absolute',
    left: 24,
    top: 30,
    transform: [{ rotate: '-12deg' }],
  },
  watermarkCodeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 19,
  },
  stageSparkle: {
    position: 'absolute',
    right: 28,
    bottom: 24,
  },
  previewFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewFooterName: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
  },
  appliedStylePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9F8EF',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 100,
    gap: 4,
  },
  appliedStylePillText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 11,
    color: '#147653',
  },

  // Personalização
  customizationSection: {
    paddingHorizontal: 20,
    marginTop: 16,
    gap: 12,
  },
  customizationHeadingBox: {
    gap: 2,
  },
  customizationTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
  },
  customizationSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
  },
  categoryTabsTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    gap: 4,
  },
  categoryTabBtn: {
    flex: 1,
    height: 43,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  categoryTabActive: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderBottomWidth: 3,
    borderColor: '#BCEBD2',
  },
  categoryTabText: {
    fontFamily: 'Nunito-Black',
    fontSize: 12,
    color: '#667386',
  },
  categoryTabTextActive: {
    color: '#147653',
  },
  collectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  collectionTitleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 15,
  },
  collectionCountText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },

  // Options Grid
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionGridCard: {
    width: '31.5%',
    height: 82,
    borderRadius: 14,
    padding: 5,
    alignItems: 'center',
    gap: 3,
  },
  sampleThumbnail: {
    width: '100%',
    height: 47,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  colorCircleSample: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  selectedCheckPill: {
    position: 'absolute',
    top: 3,
    right: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#07865E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedBadge: {
    position: 'absolute',
    bottom: 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    paddingHorizontal: 5,
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  lockedBadgeText: {
    fontFamily: 'Nunito-Black',
    fontSize: 9,
    color: '#667386',
  },
  optionLabelText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 12,
  },
  optionLabelTextSelected: {
    fontFamily: 'Nunito-Black',
  },

  incentiveBanner: {
    backgroundColor: '#E9F8EF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginTop: 6,
  },
  incentiveBannerText: {
    flex: 1,
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#147653',
    lineHeight: 15,
  },

  // Save 3D Action
  saveActionBox: {
    paddingHorizontal: 20,
    marginTop: 20,
    alignItems: 'center',
    gap: 9,
  },
  btnSave3DOuter: {
    width: '100%',
    backgroundColor: '#07865E',
    borderRadius: 16,
    paddingBottom: 4,
  },
  btnSave3DInner: {
    backgroundColor: '#10B981',
    borderRadius: 14,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnSave3DText: {
    fontFamily: 'Nunito-Black',
    fontSize: 16,
    color: '#FFFFFF',
  },
  saveCaption: {
    fontFamily: 'Nunito-Regular',
    fontSize: 10,
    color: '#667386',
  },

  // Modal Editar Perfil
  editProfileIdentityCard: {
    marginHorizontal: 20,
    marginTop: -55,
    borderRadius: 22,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  editAvatarInlineLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  formSectionContainer: {
    paddingHorizontal: 20,
    marginTop: 18,
    gap: 14,
  },
  formFieldBox: {
    gap: 6,
  },
  formFieldLabel: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
  },
  formInputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderBottomWidth: 2,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  formSelectWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  formInputText: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 14,
  },
  formFieldHelperText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  trackDropdownMenu: {
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 4,
    overflow: 'hidden',
  },
  trackDropdownItem: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  trackDropdownItemActive: {
    backgroundColor: '#E9F8EF',
  },
  trackDropdownItemText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
  },
  trackDropdownItemTextActive: {
    fontFamily: 'Nunito-Black',
    color: '#07865E',
  },
  joinedAtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 2,
  },
  joinedAtText: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  presenceEditCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 3,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editProfileActionsBox: {
    marginTop: 10,
    alignItems: 'center',
    gap: 12,
  },
  btnCancelEdit: {
    paddingVertical: 8,
  },
  btnCancelEditText: {
    fontFamily: 'Nunito-Black',
    fontSize: 13,
    color: '#667386',
  },

  // Modal Settings
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  settingsDialogCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1.5,
    borderBottomWidth: 5,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  settingsDialogHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  settingsDialogTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 20,
  },
  dialogSectionHeading: {
    fontFamily: 'Nunito-ExtraBold',
    fontSize: 11,
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  themeRowSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  themePillBtn: {
    flex: 1,
    height: 38,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  themePillBtnActive: {
    borderColor: '#07865E',
    backgroundColor: '#E9F8EF',
  },
  themePillText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 12,
  },
  themePillTextActive: {
    fontFamily: 'Nunito-Black',
    color: '#07865E',
  },
  settingsMenuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  settingsMenuRowTitle: {
    fontFamily: 'Nunito-Bold',
    fontSize: 14,
  },
  settingsMenuRowSub: {
    fontFamily: 'Nunito-Regular',
    fontSize: 11,
    color: '#667386',
  },
  offlineToggleIndicator: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  offlineToggleText: {
    fontFamily: 'Nunito-Black',
    fontSize: 10,
    color: '#FFFFFF',
  },
  btnLogoutRow: {
    width: '100%',
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FEF2F2',
    borderWidth: 1.5,
    borderColor: '#FEE2E2',
    borderBottomWidth: 3.5,
    borderBottomColor: '#FCA5A5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  btnLogoutText: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
    color: '#EF4444',
    letterSpacing: 0.5,
  },

  // Modal Conquistas
  achievementsModalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1.5,
    borderBottomWidth: 5,
    padding: 24,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  achievementRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  achievementTitle: {
    fontFamily: 'Nunito-Black',
    fontSize: 14,
  },
  achievementDesc: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
    marginTop: 2,
  },

  // Sources Modal
  sourcesNoticeText: {
    fontFamily: 'Nunito-Medium',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  sourceItemBox: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sourceItemTitle: {
    fontFamily: 'Nunito-Bold',
    fontSize: 13,
  },
  sourceItemOrg: {
    fontFamily: 'Nunito-Regular',
    fontSize: 12,
    color: '#667386',
  },
  sourceItemLicense: {
    fontFamily: 'Nunito-Medium',
    fontSize: 11,
    color: '#10B981',
    marginTop: 2,
  },
});
