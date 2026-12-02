import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  Easing,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Svg, { Defs, RadialGradient, Stop, Rect, Path, Circle, G, Ellipse } from 'react-native-svg';
import { useAppStore } from '../src/store/useAppStore';
import { KodaLogoWhite } from '../src/components/KodaLogoWhite';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Proporções baseadas no Figma Frame 360 x 780
const SCALE = Math.min(SCREEN_WIDTH / 360, 1.15);

// Sombra de contato suave e difusa sob o Mascote (Radial Gradient elíptico)
const MascotShadowSvg = ({ width, height }: { width: number; height: number }) => (
  <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
    <Defs>
      <RadialGradient
        id="mascotContactShadow"
        cx={width / 2}
        cy={height / 2}
        rx={width / 2}
        ry={height / 2}
        gradientUnits="userSpaceOnUse"
      >
        <Stop offset="0%" stopColor="#012419" stopOpacity="0.38" />
        <Stop offset="45%" stopColor="#023B2A" stopOpacity="0.18" />
        <Stop offset="75%" stopColor="#04563C" stopOpacity="0.05" />
        <Stop offset="100%" stopColor="#0A8F6A" stopOpacity="0" />
      </RadialGradient>
    </Defs>
    <Ellipse
      cx={width / 2}
      cy={height / 2}
      rx={width / 2}
      ry={height / 2}
      fill="url(#mascotContactShadow)"
    />
  </Svg>
);

// Ícone Zap (raio do mascote no Figma 22:174)
const ZapSvg = () => (
  <Svg width={15 * SCALE} height={21 * SCALE} viewBox="0 0 15 21" fill="none">
    <Path
      d="M2.50056 12.2501C2.3823 12.2507 2.26636 12.2042 2.16619 12.1162C2.06603 12.0282 1.98577 11.9021 1.93472 11.7528C1.88367 11.6034 1.86394 11.4368 1.87782 11.2724C1.8917 11.1079 1.93861 10.9524 2.01312 10.8238L8.19992 1.89824C8.24633 1.82323 8.30957 1.77254 8.37927 1.7545C8.44896 1.73645 8.52096 1.75212 8.58346 1.79892C8.64596 1.84573 8.69523 1.9209 8.7232 2.01209C8.75116 2.10328 8.75616 2.20507 8.73736 2.30076L7.5375 7.56858C7.50212 7.70117 7.49023 7.8438 7.50287 7.98423C7.51551 8.12467 7.55228 8.25871 7.61004 8.37487C7.66781 8.49103 7.74483 8.58584 7.83451 8.65116C7.92419 8.71647 8.02384 8.75036 8.12493 8.7499H12.4994C12.6177 8.74933 12.7336 8.79576 12.8338 8.8838C12.934 8.97183 13.0142 9.09786 13.0653 9.24723C13.1163 9.3966 13.1361 9.56318 13.1222 9.72763C13.1083 9.89208 13.0614 10.0476 12.9869 10.1762L6.80008 19.1018C6.75367 19.1768 6.69043 19.2275 6.62074 19.2455C6.55104 19.2636 6.47904 19.2479 6.41654 19.2011C6.35404 19.1543 6.30477 19.0791 6.2768 18.9879C6.24884 18.8967 6.24384 18.7949 6.26264 18.6992L7.4625 13.4314C7.49788 13.2988 7.50977 13.1562 7.49713 13.0158C7.4845 12.8753 7.44772 12.7413 7.38996 12.6251C7.33219 12.509 7.25517 12.4142 7.16549 12.3488C7.07581 12.2835 6.97616 12.2496 6.87507 12.2501H2.50056Z"
      stroke="white"
      strokeWidth={1.4}
      strokeLinecap="round"
    />
  </Svg>
);

// Ícone Sparkle (estrela de 4 pontas no Figma 22:180 e 22:177)
const SparkleSvg = ({ size = 8 }: { size?: number }) => (
  <Svg width={size * SCALE} height={size * SCALE} viewBox="0 0 8 8" fill="none">
    <Path
      d="M3.67231 0.937753C3.68659 0.861282 3.72717 0.792213 3.78702 0.74251C3.84686 0.692808 3.92221 0.6656 4 0.6656C4.07779 0.6656 4.15314 0.692808 4.21298 0.74251C4.27283 0.792213 4.31341 0.861282 4.32769 0.937753L4.67805 2.79057C4.70294 2.9223 4.76695 3.04346 4.86175 3.13825C4.95654 3.23305 5.0777 3.29706 5.20943 3.32195L7.06225 3.67231C7.13872 3.68659 7.20779 3.72717 7.25749 3.78702C7.30719 3.84686 7.3344 3.92221 7.3344 4C7.3344 4.07779 7.30719 4.15314 7.25749 4.21298C7.20779 4.27283 7.13872 4.31341 7.06225 4.32769L5.20943 4.67805C5.0777 4.70294 4.95654 4.76695 4.86175 4.86175C4.76695 4.95654 4.70294 5.0777 4.67805 5.20943L4.32769 7.06225C4.31341 7.13872 4.27283 7.20779 4.21298 7.25749C4.15314 7.30719 4.07779 7.3344 4 7.3344C3.92221 7.3344 3.84686 7.30719 3.78702 7.25749C3.72717 7.20779 3.68659 7.13872 3.67231 7.06225L3.32195 5.20943C3.29706 5.0777 3.23305 4.95654 3.13825 4.86175C3.04346 4.76695 2.9223 4.70294 2.79057 4.67805L0.937753 4.32769C0.861282 4.31341 0.792213 4.27283 0.74251 4.21298C0.692808 4.15314 0.6656 4.07779 0.6656 4C0.6656 3.92221 0.692808 3.84686 0.74251 3.78702C0.792213 3.72717 0.861282 3.68659 0.937753 3.67231L2.79057 3.32195C2.9223 3.29706 3.04346 3.23305 3.13825 3.13825C3.23305 3.04346 3.29706 2.9223 3.32195 2.79057L3.67231 0.937753Z"
      stroke="white"
      strokeWidth={0.7}
      strokeLinecap="round"
    />
  </Svg>
);

export default function LaunchScreen() {
  const router = useRouter();
  const { isLoggedIn } = useAppStore();

  // Animações dos 4 keyframes (Storyboard - 2.0s total)
  // 1. Keyframe 0.0s - Ponto de luz expandindo
  const sparkScaleAnim = useRef(new Animated.Value(0.1)).current;
  const sparkOpacityAnim = useRef(new Animated.Value(1)).current;
  const radarScaleAnim = useRef(new Animated.Value(0.2)).current;
  const radarOpacityAnim = useRef(new Animated.Value(0.7)).current;
  const haloOpacityAnim = useRef(new Animated.Value(0)).current;

  // 2. Keyframe 0.5s - Mascote surge com overshoot elástico (stretch/bounce)
  const mascotScaleAnim = useRef(new Animated.Value(0.1)).current;
  const mascotOpacityAnim = useRef(new Animated.Value(0)).current;
  const shadowScaleAnim = useRef(new Animated.Value(0.2)).current;
  const shadowOpacityAnim = useRef(new Animated.Value(0)).current;

  // 3. Keyframe 1.2s - Wordmark sobe e surge + floaters de código
  const wordmarkTranslateY = useRef(new Animated.Value(22)).current;
  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const floatersOpacity = useRef(new Animated.Value(0)).current;
  const floatersTranslateY = useRef(new Animated.Value(10)).current;

  // 4. Keyframe 2.0s - Barra de progresso + Transição suave
  const progressAnim = useRef(new Animated.Value(0.08)).current;
  const bottomOpacity = useRef(new Animated.Value(0)).current;
  const screenFadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 0.0s: Ponto de luz inicial expande suavemente
    Animated.parallel([
      Animated.timing(sparkScaleAnim, {
        toValue: 3.5,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(sparkOpacityAnim, {
        toValue: 0,
        duration: 550,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(radarScaleAnim, {
        toValue: 1.8,
        duration: 750,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(radarOpacityAnim, {
        toValue: 0,
        duration: 750,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(haloOpacityAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.timing(bottomOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      // Barra de progresso preenchendo até 100% ao longo dos 2 segundos
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 1950,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        useNativeDriver: false,
      }),
    ]).start();

    // 0.5s: Mascote entra com overshoot e bounce elástico
    const mascotTimer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(mascotScaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(mascotOpacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.spring(shadowScaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(shadowOpacityAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }, 450);

    // 1.2s: Wordmark "koda" sobe e floaters de código aparecem
    const wordmarkTimer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(wordmarkOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(wordmarkTranslateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        Animated.timing(floatersOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(floatersTranslateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }, 1100);

    // 2.0s - 2.2s: Transição suave para Login ou Tabs
    const transitionTimer = setTimeout(() => {
      Animated.timing(screenFadeAnim, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        if (isLoggedIn) {
          router.replace('/(tabs)');
        } else {
          router.replace('/(auth)/login');
        }
      });
    }, 2100);

    return () => {
      clearTimeout(mascotTimer);
      clearTimeout(wordmarkTimer);
      clearTimeout(transitionTimer);
    };
  }, [isLoggedIn]);

  const progressBarWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 112 * SCALE],
  });

  return (
    <Animated.View style={[styles.container, { opacity: screenFadeAnim }]}>
      <StatusBar style="light" />

      {/* Gradiente Radial Esmeralda fiel ao Figma (Node 22:152) */}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <RadialGradient
            id="kodaLaunchGrad"
            cx="50%"
            cy="44%"
            rx="58%"
            ry="50%"
            fx="50%"
            fy="44%"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#34D399" stopOpacity="1" />
            <Stop offset="0.24" stopColor="#22C68D" stopOpacity="1" />
            <Stop offset="0.48" stopColor="#10B981" stopOpacity="1" />
            <Stop offset="1" stopColor="#0A8F6A" stopOpacity="1" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#kodaLaunchGrad)" />
      </Svg>

      {/* 0.0s: Ponto de Luz Central & Ondas de Expansão (Keyframe 1) */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.sparkOrigin,
          {
            opacity: sparkOpacityAnim,
            transform: [{ scale: sparkScaleAnim }],
          },
        ]}
      >
        <View style={styles.sparkCenterDot} />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.radarRing,
          {
            opacity: radarOpacityAnim,
            transform: [{ scale: radarScaleAnim }],
          },
        ]}
      />

      {/* Halo verde claro suave atrás do Mascote (Figma Node 22:153) */}
      <Animated.View
        pointerEvents="none"
        style={[styles.mascotHaloContainer, { opacity: haloOpacityAnim }]}
      >
        <View style={styles.mascotHaloCircle} />
      </Animated.View>

      {/* Elementos flutuantes de código e brilhos (Figma Node 22:156, 22:157, 22:174, etc.) */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.floatersContainer,
          {
            opacity: floatersOpacity,
            transform: [{ translateY: floatersTranslateY }],
          },
        ]}
      >
        {/* Tag </> à esquerda */}
        <View style={styles.floaterTagLeft}>
          <Text style={styles.codeSymbolText}>{'</>'}</Text>
        </View>

        {/* Brackets { } à direita */}
        <View style={styles.floaterBracketsRight}>
          <Text style={styles.codeSymbolText}>{'{ }'}</Text>
        </View>

        {/* Raio Zap superior direito */}
        <View style={styles.floaterZap}>
          <ZapSvg />
        </View>

        {/* Sparkle 1 superior esquerdo */}
        <View style={styles.floaterSparkle1}>
          <SparkleSvg size={9} />
        </View>

        {/* Sparkle 2 inferior esquerdo */}
        <View style={styles.floaterSparkle2}>
          <SparkleSvg size={11} />
        </View>

        {/* Light mote pequeno */}
        <View style={styles.floaterLightMote} />
      </Animated.View>

      {/* 0.5s: Mascote Koda com Overshoot / Bounce (Keyframe 2) */}
      <View style={styles.mascotAnchor}>
        {/* Sombra de Contato Suave sob o Mascote (Figma 22:154) */}
        <Animated.View
          style={[
            styles.contactShadow,
            {
              opacity: shadowOpacityAnim,
              transform: [{ scale: shadowScaleAnim }],
            },
          ]}
        >
          <MascotShadowSvg width={180 * SCALE} height={30 * SCALE} />
        </Animated.View>

        {/* Camaleão Koda Master Asset */}
        <Animated.View
          style={[
            styles.mascotWrapper,
            {
              opacity: mascotOpacityAnim,
              transform: [{ scale: mascotScaleAnim }],
            },
          ]}
        >
          <Image
            source={require('../assets/images/launch/mascot.png')}
            style={styles.mascotImage}
            resizeMode="contain"
            accessibilityLabel="Koda Camaleão Mascote"
          />
        </Animated.View>
      </View>

      {/* 1.2s: Wordmark "koda" oficial em branco puro (Keyframe 3) */}
      <Animated.View
        style={[
          styles.wordmarkWrapper,
          {
            opacity: wordmarkOpacity,
            transform: [{ translateY: wordmarkTranslateY }],
          },
        ]}
      >
        <KodaLogoWhite width={162 * SCALE} height={56.5 * SCALE} />
      </Animated.View>

      {/* 2.0s: Barra de Progresso, Mensagem e Créditos (Keyframe 4) */}
      <Animated.View style={[styles.bottomContainer, { opacity: bottomOpacity }]}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressBarFill, { width: progressBarWidth }]} />
        </View>

        <Text style={styles.preparingText}>Preparando suas lições...</Text>
      </Animated.View>

      {/* Crédito inferior no rodapé (Figma 22:172) */}
      <Text style={styles.kodaIncText}>by Koda</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A8F6A', // Emerald profundo base do gradiente Figma
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Ponto de luz central inicial (0.0s)
  sparkOrigin: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkCenterDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 16,
    elevation: 8,
  },
  radarRing: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.42 - 60,
    width: 144,
    height: 144,
    borderRadius: 72,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  // Halo verde suave atrás do Mascote (Figma Node 22:153)
  mascotHaloContainer: {
    position: 'absolute',
    top: SCREEN_HEIGHT * 0.42 - 125 * SCALE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotHaloCircle: {
    width: 278 * SCALE,
    height: 278 * SCALE,
    borderRadius: (278 * SCALE) / 2,
    backgroundColor: 'rgba(179, 255, 213, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(125, 255, 192, 0.16)',
  },
  // Sombra de contato suave e difusa sob o Mascote (Figma Node 22:154)
  contactShadow: {
    position: 'absolute',
    bottom: 16 * SCALE,
    width: 180 * SCALE,
    height: 30 * SCALE,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  // Mascote Koda (Figma 22:155: w 296, h 280)
  mascotAnchor: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -SCREEN_HEIGHT * 0.05,
  },
  mascotWrapper: {
    width: 296 * SCALE,
    height: 280 * SCALE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotImage: {
    width: '100%',
    height: '100%',
  },
  // Wordmark "koda" (Figma 22:162: w 161.7, h 56.5)
  wordmarkWrapper: {
    marginTop: 18 * SCALE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Floaters de código e partículas ao redor do mascote
  floatersContainer: {
    ...StyleSheet.absoluteFill,
  },
  floaterTagLeft: {
    position: 'absolute',
    left: SCREEN_WIDTH * 0.08,
    top: SCREEN_HEIGHT * 0.41,
    transform: [{ rotate: '-10deg' }],
  },
  floaterBracketsRight: {
    position: 'absolute',
    right: SCREEN_WIDTH * 0.08,
    top: SCREEN_HEIGHT * 0.52,
    transform: [{ rotate: '9deg' }],
  },
  codeSymbolText: {
    fontFamily: 'Nunito-Bold',
    fontSize: 17 * SCALE,
    fontWeight: '700',
    color: '#FFFFFF',
    opacity: 0.28,
  },
  floaterZap: {
    position: 'absolute',
    right: SCREEN_WIDTH * 0.14,
    top: SCREEN_HEIGHT * 0.36,
    opacity: 0.32,
  },
  floaterSparkle1: {
    position: 'absolute',
    left: SCREEN_WIDTH * 0.23,
    top: SCREEN_HEIGHT * 0.33,
    opacity: 0.32,
  },
  floaterSparkle2: {
    position: 'absolute',
    left: SCREEN_WIDTH * 0.16,
    top: SCREEN_HEIGHT * 0.57,
    opacity: 0.35,
  },
  floaterLightMote: {
    position: 'absolute',
    right: SCREEN_WIDTH * 0.12,
    top: SCREEN_HEIGHT * 0.46,
    width: 4 * SCALE,
    height: 4 * SCALE,
    borderRadius: 2 * SCALE,
    backgroundColor: '#FFFFFF',
    opacity: 0.3,
  },
  // Barra inferior e mensagem (Figma 22:168)
  bottomContainer: {
    position: 'absolute',
    bottom: 74,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    width: 112 * SCALE,
    height: 5,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 100,
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 2,
  },
  preparingText: {
    marginTop: 14,
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.72,
    letterSpacing: 0.2,
    fontWeight: '400',
  },
  // Crédito inferior (Figma 22:172)
  kodaIncText: {
    position: 'absolute',
    bottom: 24,
    fontFamily: 'Inter-Medium',
    fontSize: 10,
    fontWeight: '500',
    color: '#FFFFFF',
    opacity: 0.5,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
});
