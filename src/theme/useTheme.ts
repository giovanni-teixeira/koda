import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';

export interface ThemeColors {
  background: string;
  card: string;
  cardBorder: string;
  cardShadow: string;
  surface: string;
  surfaceBorder: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  header: string;
  headerBorder: string;
  tabBar: string;
  tabBarBorder: string;
  inputBackground: string;
  inputBorder: string;
  inputText: string;
  inputPlaceholder: string;
  modalOverlay: string;
  modalSheet: string;
  modalBorder: string;
  // Koda Brand Colors
  primary: string; // #10B981 Emerald 500
  primaryDark: string; // #059669 Emerald 600 (3D shadow)
  secondary: string; // #6366F1 Indigo 500
  secondaryDark: string; // #4F46E5
  accent: string; // #F97316 Orange 500 (Ofensiva / Offline)
  accentDark: string; // #EA580C
  coral: string; // #F43F5E Hearts / Vidas
  coralDark: string; // #E11D48
  yellow: string; // #F59E0B XP / Ouro
  yellowDark: string; // #D97706
  purple: string; // #8B5CF6 Tutor IA Socrático
  purpleDark: string; // #7C3AED
  // Feedback Gamification
  success: string; // #10B981
  successBg: string; // #DCFCE7
  successText: string; // #15803D
  error: string; // #EF4444
  errorBg: string; // #FEE2E2
  errorText: string; // #B91C1C
  nodeDark: string;
  nodeDarkBorder: string;
  nodeIconMuted: string;
}

const darkColors: ThemeColors = {
  background: '#0B0F19', // Deep Obsidian Midnight
  card: '#151D2E', // Elevated Dark Navy-Slate
  cardBorder: '#222F46', // Refined Subtle Slate Border
  cardShadow: '#080C14',
  surface: '#1A2438', // Elevated Slate Chip/Surface
  surfaceBorder: '#283750',
  text: '#F8FAFC', // Slate 50 Crisp White
  textSecondary: '#94A3B8', // Slate 400
  textMuted: '#64748B', // Slate 500
  header: '#0B0F19',
  headerBorder: '#1A2438',
  tabBar: '#0B0F19',
  tabBarBorder: '#1A2438',
  inputBackground: '#151D2E',
  inputBorder: '#222F46',
  inputText: '#F8FAFC',
  inputPlaceholder: '#64748B',
  modalOverlay: 'rgba(0, 0, 0, 0.82)',
  modalSheet: '#151D2E',
  modalBorder: '#222F46',
  primary: '#10B981', // Emerald 500
  primaryDark: '#059669', // Emerald 600
  secondary: '#6366F1', // Indigo 500
  secondaryDark: '#4F46E5',
  accent: '#F97316', // Orange 500
  accentDark: '#EA580C',
  coral: '#F43F5E', // Rose 500 (Corações)
  coralDark: '#E11D48',
  yellow: '#F59E0B', // Amarelo-ouro XP
  yellowDark: '#D97706',
  purple: '#8B5CF6', // Tutor IA
  purpleDark: '#7C3AED',
  success: '#10B981',
  successBg: '#064E3B',
  successText: '#A7F3D0',
  error: '#EF4444',
  errorBg: '#7F1D1D',
  errorText: '#FECACA',
  nodeDark: '#151D2E',
  nodeDarkBorder: '#0B0F19',
  nodeIconMuted: '#475569',
};

const lightColors: ThemeColors = {
  background: '#F8FAFC', // Slate 50 (cinza gelo suave, não cansa a vista)
  card: '#FFFFFF',
  cardBorder: '#E2E8F0', // Slate 200
  cardShadow: '#CBD5E1',
  surface: '#F1F5F9', // Slate 100
  surfaceBorder: '#E2E8F0',
  text: '#0F172A', // Slate 900 (Contraste 15:1)
  textSecondary: '#64748B', // Slate 500
  textMuted: '#94A3B8', // Slate 400
  header: '#FFFFFF',
  headerBorder: '#E2E8F0',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  inputBackground: '#F1F5F9',
  inputBorder: '#CBD5E1',
  inputText: '#0F172A',
  inputPlaceholder: '#94A3B8',
  modalOverlay: 'rgba(15, 23, 42, 0.75)',
  modalSheet: '#FFFFFF',
  modalBorder: '#E2E8F0',
  primary: '#10B981', // Emerald 500
  primaryDark: '#059669', // Emerald 600
  secondary: '#6366F1', // Indigo 500
  secondaryDark: '#4F46E5',
  accent: '#F97316', // Orange 500
  accentDark: '#EA580C',
  coral: '#F43F5E', // Rose 500
  coralDark: '#E11D48',
  yellow: '#F59E0B',
  yellowDark: '#D97706',
  purple: '#8B5CF6',
  purpleDark: '#7C3AED',
  success: '#10B981',
  successBg: '#DCFCE7', // Fundo verde suave no acerto
  successText: '#15803D', // Texto verde escuro no acerto
  error: '#EF4444',
  errorBg: '#FEE2E2', // Fundo vermelho suave no erro
  errorText: '#B91C1C', // Texto vermelho forte no erro
  nodeDark: '#E2E8F0',
  nodeDarkBorder: '#CBD5E1',
  nodeIconMuted: '#94A3B8',
};

export function useTheme() {
  const systemColorScheme = useColorScheme();
  const { themeMode, setThemeMode } = useAppStore();

  const isDark =
    themeMode === 'system'
      ? systemColorScheme === 'dark'
      : themeMode === 'dark';

  const colors = isDark ? darkColors : lightColors;

  return {
    isDark,
    themeMode,
    setThemeMode,
    colors,
  };
}
