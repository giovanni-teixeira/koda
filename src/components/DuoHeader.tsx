import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Flame, Zap } from 'lucide-react-native';
import { useAppStore } from '../store/useAppStore';
import { useTheme } from '../theme/useTheme';

interface DuoHeaderProps {
  onPressCourse?: () => void;
  showCourseTitle?: boolean;
  showNetworkToggle?: boolean;
}

export const DuoHeader: React.FC<DuoHeaderProps> = ({
  onPressCourse,
}) => {
  const router = useRouter();
  const {
    streak,
    xp,
    fontSize,
  } = useAppStore();

  const { isDark, colors } = useTheme();
  const isLarge = fontSize === 'large';

  return (
    <View
      style={[
        styles.headerContainer,
        {
          backgroundColor: colors.header,
          borderBottomColor: colors.headerBorder,
        },
      ]}
    >
      <View style={styles.headerContent}>
        {/* ESQUERDA: Sequência de Dias (Streak de Fogo) */}
        <View style={styles.leftColumn}>
          <TouchableOpacity
            style={[
              styles.statItem,
              styles.streakPill,
              { backgroundColor: isDark ? '#2D1B10' : '#FFF7ED', borderColor: isDark ? '#7C2D12' : '#FFEDD5' },
            ]}
            activeOpacity={0.8}
            accessibilityRole="text"
            accessibilityLabel={`Sequência de ${streak} dias seguidos`}
          >
            <Flame size={19} color="#F97316" fill="#F97316" />
            <Text
              style={[
                styles.statNumber,
                { color: '#F97316' },
                isLarge && styles.largeText,
              ]}
            >
              {streak}
            </Text>
          </TouchableOpacity>
        </View>

        {/* CENTRO: Logotipo Oficial Koda Centralizado */}
        <View style={styles.centerColumn} pointerEvents="box-none">
          <TouchableOpacity
            activeOpacity={onPressCourse ? 0.75 : 1}
            onPress={onPressCourse}
            style={styles.logoTouchable}
            accessibilityRole="button"
            accessibilityLabel="Alternar Trilha de Aprendizado"
          >
            <Image
              source={require('../../assets/images/logo.png')}
              style={styles.headerLogo}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>

        {/* DIREITA: Pontos de Experiência (XP - D5) */}
        <View style={styles.rightColumn}>
          <TouchableOpacity
            style={[
              styles.statItem,
              styles.statPill,
              {
                backgroundColor: isDark ? '#272008' : '#FFFBEB',
                borderColor: isDark ? '#78350F' : '#FDE68A',
              },
            ]}
            activeOpacity={0.8}
            accessibilityRole="text"
            accessibilityLabel={`${xp} XP acumulados`}
          >
            <Zap size={18} color="#FFC800" fill="#FFC800" />
            <Text
              style={[
                styles.statNumber,
                { color: '#FFC800' },
                isLarge && styles.largeText,
              ]}
            >
              {xp}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    borderBottomWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 8,
    zIndex: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    maxWidth: 640,
    width: '100%',
    alignSelf: 'center',
  },
  leftColumn: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 2,
  },
  centerColumn: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  rightColumn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
    zIndex: 2,
  },
  logoTouchable: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  headerLogo: {
    width: 72,
    height: 26,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderBottomWidth: 2.5,
  },
  streakPill: {
    alignSelf: 'flex-start',
  },
  statPill: {
    alignSelf: 'flex-end',
  },
  statNumber: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 14,
    fontWeight: '900',
  },
  largeText: {
    fontSize: 16,
  },
});
