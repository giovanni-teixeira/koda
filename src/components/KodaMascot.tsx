import React from 'react';
import { View, Image, Text, StyleSheet, StyleProp, ImageStyle, ViewStyle, Animated } from 'react-native';
import { Glasses, Headphones, GraduationCap, Crown, Backpack } from 'lucide-react-native';
import { useAppStore } from '../store/useAppStore';
import { getKodaAvatarSource } from '../data/avatarRegistry';
import { MascotContextType, resolveMascotPresentation } from './mascotPresentation';

export type KodaColor = 'green' | 'blue' | 'purple' | 'amber' | 'coral' | 'night';
export type KodaSize = 'sm' | 'md' | 'lg' | number;
export type KodaContext = MascotContextType;

export interface KodaMascotProps {
  size?: KodaSize;
  color?: KodaColor;
  courseId?: string | number;
  context?: KodaContext;
  catchingBug?: boolean;
  accessory?: 'none' | 'glasses' | 'headphones' | 'graduation' | 'crown' | 'backpack' | string;
  backgroundColor?: string;
  background?: string;
  use2DAvatar?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  showBubble?: boolean;
  bubbleText?: string;
}

const KODA_IMAGES: Record<string, any> = {
  green: require('../../assets/images/koda-green.png'),
  blue: require('../../assets/images/koda-blue.png'),
  purple: require('../../assets/images/koda-purple.png'),
  amber: require('../../assets/images/koda-amber.png'),
  coral: require('../../assets/images/koda-amber.png'),
  night: require('../../assets/images/koda-purple.png'),
};

const SIZE_MAP: Record<'sm' | 'md' | 'lg', number> = {
  sm: 48,
  md: 84,
  lg: 130,
};

/**
 * Resolve a cor do Koda baseada no curso ativo ou contexto da tela:
 * - Curso 1 ou 2 (Letramento Digital / Internet) -> koda-blue.png
 * - Curso 3 (Segurança Digital) -> koda-purple.png
 * - Curso 4 ou 5 (Lógica / Programação) -> koda-green.png
 * - Curso 6 (Inteligência Artificial) ou modal do Tutor Socrático -> koda-amber.png
 */
export function resolveKodaColor(
  explicitColor?: KodaColor,
  context?: KodaContext,
  courseId?: string | number,
  fallbackCourseId?: string
): KodaColor {
  if (explicitColor) return explicitColor;
  if (context === 'ai_tutor') return 'amber';

  const id = String(courseId || fallbackCourseId || '').toLowerCase();

  if (id.includes('6') || id.includes('ia') || id.includes('ai') || id.includes('python')) {
    return 'amber';
  }
  if (id.includes('3') || id.includes('segur') || id.includes('security')) {
    return 'purple';
  }
  if (id.includes('1') || id.includes('2') || id.includes('letramento') || id.includes('internet') || id.includes('frontend')) {
    return 'blue';
  }
  if (id.includes('4') || id.includes('5') || id.includes('logica') || id.includes('program') || id.includes('fullstack') || id.includes('backend')) {
    return 'green';
  }

  return 'green';
}

export const KodaMascot: React.FC<KodaMascotProps> = ({
  size = 'md',
  color,
  courseId,
  context = 'default',
  catchingBug = false,
  accessory,
  backgroundColor,
  background,
  use2DAvatar,
  className,
  style,
  imageStyle,
  showBubble,
  bubbleText,
}) => {
  const { user, activeCourseId, activeCareerPathId } = useAppStore();

  const finalSize = typeof size === 'number' ? size : SIZE_MAP[size] || 84;
  const { isAvatar, activeAccessory, colorOverride } = resolveMascotPresentation({
    context,
    color,
    accessory,
    use2DAvatar,
    background,
    userColor: user?.avatarColor,
    userAccessory: user?.avatarAccessory,
  });
  const activeColor = resolveKodaColor(
    colorOverride as KodaColor | undefined,
    context,
    courseId,
    activeCourseId || activeCareerPathId
  );

  if (isAvatar) {
    const avatarSource = getKodaAvatarSource(
      activeColor,
      background || backgroundColor || user?.avatarBackground || 'mint',
      activeAccessory || 'none'
    );

    return (
      <View style={[styles.container, style]}>
        {showBubble && bubbleText && (
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{bubbleText}</Text>
            <View style={styles.bubbleArrow} />
          </View>
        )}
        <View
          style={[
            {
              width: finalSize,
              height: finalSize,
              borderRadius: finalSize / 2,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
            },
            backgroundColor ? { backgroundColor } : null,
          ]}
        >
          <Image
            source={avatarSource}
            style={[
              {
                width: finalSize,
                height: finalSize,
              },
              imageStyle,
            ]}
            resizeMode="cover"
            accessibilityLabel={`Avatar Koda ${activeColor}`}
          />
        </View>
      </View>
    );
  }

  const imageSource = KODA_IMAGES[activeColor] || KODA_IMAGES.green;

  return (
    <View style={[styles.container, style]}>
      {/* Speech bubble opcional */}
      {showBubble && bubbleText && (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{bubbleText}</Text>
          <View style={styles.bubbleArrow} />
        </View>
      )}

      <View
        style={[
          {
            width: finalSize,
            height: finalSize,
            position: 'relative',
            alignItems: 'center',
            justifyContent: 'center',
          },
          backgroundColor ? { backgroundColor, borderRadius: finalSize / 2 } : null,
        ]}
      >
        <Image
          source={imageSource}
          style={[
            {
              width: finalSize,
              height: finalSize,
              borderRadius: finalSize / 2,
            },
            imageStyle,
          ]}
          resizeMode="contain"
          accessibilityLabel={`Mascote Koda Camaleão ${activeColor}`}
        />

        {/* Acessórios Dinâmicos do Avatar */}
        {activeAccessory === 'glasses' && (
          <View style={[styles.accessoryOverlay, { top: finalSize * 0.28 }]}>
            <Glasses size={finalSize * 0.42} color="#1E293B" strokeWidth={2.4} />
          </View>
        )}
        {activeAccessory === 'headphones' && (
          <View style={[styles.accessoryOverlay, { top: finalSize * 0.12 }]}>
            <Headphones size={finalSize * 0.58} color="#4F46E5" strokeWidth={2.4} />
          </View>
        )}
        {activeAccessory === 'graduation' && (
          <View style={[styles.accessoryOverlay, { top: -finalSize * 0.08, left: finalSize * 0.18, transform: [{ rotate: '-12deg' }] }]}>
            <GraduationCap size={finalSize * 0.42} color="#0F172A" strokeWidth={2.4} />
          </View>
        )}
        {activeAccessory === 'crown' && (
          <View style={[styles.accessoryOverlay, { top: -finalSize * 0.08 }]}>
            <Crown size={finalSize * 0.38} color="#EAB308" strokeWidth={2.4} />
          </View>
        )}
        {activeAccessory === 'backpack' && (
          <View style={[styles.accessoryOverlay, { right: -finalSize * 0.06, bottom: finalSize * 0.08 }]}>
            <Backpack size={finalSize * 0.35} color="#059669" strokeWidth={2.2} />
          </View>
        )}

        {/* Efeito Bug Hunter: Língua do camaleão capturando o bug */}
        {catchingBug && (
          <View style={styles.tongueOverlay}>
            <View style={styles.tongueLine} />
            <View style={styles.bugBadge}>
              <Text style={styles.bugEmoji}>🪲</Text>
              <Text style={styles.bugCapturedText}>PEGO!</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  accessoryOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  tongueOverlay: {
    position: 'absolute',
    right: -36,
    top: '30%',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  tongueLine: {
    width: 28,
    height: 5,
    backgroundColor: '#FF4B4B',
    borderRadius: 3,
  },
  bugBadge: {
    backgroundColor: '#1E293B',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#10B981',
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 3,
    elevation: 4,
  },
  bugEmoji: {
    fontSize: 14,
  },
  bugCapturedText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  bubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    maxWidth: 220,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  bubbleText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
    lineHeight: 18,
  },
  bubbleArrow: {
    position: 'absolute',
    bottom: -6,
    alignSelf: 'center',
    width: 10,
    height: 10,
    backgroundColor: '#FFFFFF',
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#E5E5E5',
    transform: [{ rotate: '45deg' }],
  },
});
