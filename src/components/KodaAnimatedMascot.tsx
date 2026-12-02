import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  StyleProp,
  ImageStyle,
  ViewStyle,
  Animated,
  Platform,
} from 'react-native';
import { resolveKodaColor, KodaColor, KodaSize, KodaContext } from './KodaMascot';
import { useAppStore } from '../store/useAppStore';

export type MascotAnimMode = 'idle' | 'success' | 'bug_catch' | 'error';

export interface KodaAnimatedMascotProps {
  size?: KodaSize;
  color?: KodaColor;
  courseId?: string | number;
  context?: KodaContext;
  animMode?: MascotAnimMode;
  triggerSuccess?: boolean;
  triggerBugCatch?: boolean;
  triggerError?: boolean;
  onAnimationEnd?: () => void;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  showBubble?: boolean;
  bubbleText?: string;
}

const KODA_IMAGES: Record<KodaColor, any> = {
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

const useNative = Platform.OS !== 'web';

export const KodaAnimatedMascot: React.FC<KodaAnimatedMascotProps> = ({
  size = 'md',
  color,
  courseId,
  context = 'default',
  animMode = 'idle',
  triggerSuccess = false,
  triggerBugCatch = false,
  triggerError = false,
  onAnimationEnd,
  style,
  imageStyle,
  showBubble,
  bubbleText,
}) => {
  const { activeCourseId, activeCareerPathId } = useAppStore();
  const finalSize = typeof size === 'number' ? size : SIZE_MAP[size] || 84;
  const activeColor = resolveKodaColor(color, context, courseId, activeCourseId || activeCareerPathId);
  const imageSource = KODA_IMAGES[activeColor];

  // Animation values
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const tongueAnim = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;

  // 1. Idle Floating Animation (Continuously running)
  useEffect(() => {
    let isMounted = true;
    const idleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -6,
          duration: 1250,
          useNativeDriver: useNative,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1250,
          useNativeDriver: useNative,
        }),
      ])
    );

    if (animMode === 'idle' && !triggerSuccess && !triggerBugCatch && !triggerError) {
      idleLoop.start();
    } else {
      idleLoop.stop();
    }

    return () => {
      isMounted = false;
      idleLoop.stop();
    };
  }, [animMode, triggerSuccess, triggerBugCatch, triggerError]);

  // 2. Success Celebration Animation
  useEffect(() => {
    if (animMode === 'success' || triggerSuccess) {
      confettiAnim.setValue(0);
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scaleAnim, {
            toValue: 1.15,
            duration: 220,
            useNativeDriver: useNative,
          }),
          Animated.timing(scaleAnim, {
            toValue: 0.95,
            duration: 160,
            useNativeDriver: useNative,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 180,
            useNativeDriver: useNative,
          }),
        ]),
        Animated.sequence([
          Animated.timing(rotateAnim, {
            toValue: 1,
            duration: 120,
            useNativeDriver: useNative,
          }),
          Animated.timing(rotateAnim, {
            toValue: -1,
            duration: 140,
            useNativeDriver: useNative,
          }),
          Animated.timing(rotateAnim, {
            toValue: 0.5,
            duration: 120,
            useNativeDriver: useNative,
          }),
          Animated.timing(rotateAnim, {
            toValue: 0,
            duration: 120,
            useNativeDriver: useNative,
          }),
        ]),
        Animated.timing(confettiAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: useNative,
        }),
      ]).start(() => {
        onAnimationEnd?.();
      });
    }
  }, [animMode, triggerSuccess]);

  // 3. Bug Catch Animation
  useEffect(() => {
    if (animMode === 'bug_catch' || triggerBugCatch) {
      Animated.sequence([
        Animated.timing(tongueAnim, {
          toValue: 1,
          duration: 180,
          useNativeDriver: useNative,
        }),
        Animated.delay(450),
        Animated.timing(tongueAnim, {
          toValue: 0,
          duration: 160,
          useNativeDriver: useNative,
        }),
      ]).start(() => {
        onAnimationEnd?.();
      });
    }
  }, [animMode, triggerBugCatch]);

  // 4. Error / Thoughtful Head Shake Animation
  useEffect(() => {
    if (animMode === 'error' || triggerError) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: -8, duration: 80, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 80, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: -6, duration: 80, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 6, duration: 80, useNativeDriver: useNative }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 80, useNativeDriver: useNative }),
      ]).start(() => {
        onAnimationEnd?.();
      });
    }
  }, [animMode, triggerError]);

  const rotationInterpolate = rotateAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-8deg', '0deg', '8deg'],
  });

  const tongueWidth = tongueAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 34],
  });

  const tongueOpacity = tongueAnim.interpolate({
    inputRange: [0, 0.1, 1],
    outputRange: [0, 1, 1],
  });

  return (
    <View style={[styles.container, style]}>
      {/* Speech bubble */}
      {showBubble && bubbleText && (
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{bubbleText}</Text>
          <View style={styles.bubbleArrow} />
        </View>
      )}

      {/* Confetti / Stars particles on Success */}
      <Animated.View
        style={[
          styles.confettiContainer,
          {
            opacity: confettiAnim.interpolate({
              inputRange: [0, 0.2, 0.8, 1],
              outputRange: [0, 1, 1, 0],
            }),
            transform: [
              {
                scale: confettiAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.6, 1.3],
                }),
              },
            ],
          },
        ]}
        pointerEvents="none"
      >
        <Text style={[styles.starParticle, { top: -8, left: 4 }]}>✨</Text>
        <Text style={[styles.starParticle, { top: -12, right: 8 }]}>🌟</Text>
        <Text style={[styles.starParticle, { bottom: 4, left: -6 }]}>⭐</Text>
        <Text style={[styles.starParticle, { bottom: 6, right: -4 }]}>🎉</Text>
      </Animated.View>

      <Animated.View
        style={{
          width: finalSize,
          height: finalSize,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [
            { translateY: floatAnim },
            { translateX: shakeAnim },
            { scale: scaleAnim },
            { rotate: rotationInterpolate },
          ],
        }}
      >
        <Image
          source={imageSource}
          style={[
            {
              width: finalSize,
              height: finalSize,
            },
            imageStyle,
          ]}
          resizeMode="contain"
          accessibilityLabel={`Mascote Koda Animado ${activeColor}`}
        />

        {/* Dynamic Chameleon Tongue Catch Overlay */}
        <Animated.View
          style={[
            styles.tongueOverlay,
            {
              opacity: tongueOpacity,
              right: -32,
              top: '32%',
            },
          ]}
          pointerEvents="none"
        >
          <Animated.View style={[styles.tongueLine, { width: tongueWidth }]} />
          <View style={styles.bugBadge}>
            <Text style={styles.bugEmoji}>🪲</Text>
            <Text style={styles.bugCapturedText}>PEGO!</Text>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  confettiContainer: {
    position: 'absolute',
    width: '130%',
    height: '130%',
    zIndex: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starParticle: {
    position: 'absolute',
    fontSize: 16,
  },
  tongueOverlay: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 15,
  },
  tongueLine: {
    height: 5,
    backgroundColor: '#FF4B4B',
    borderRadius: 3,
  },
  bugBadge: {
    backgroundColor: '#0F172A',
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
    fontSize: 13,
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
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  bubbleText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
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
    borderColor: '#E2E8F0',
    transform: [{ rotate: '45deg' }],
  },
});
