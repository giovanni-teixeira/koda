import { Platform } from 'react-native';
import { SoundActionContext, shouldPlayRewardSound } from './soundPolicy';
import {
  configureOneShotPlayer,
  playOneShotWithNativePlayer,
  shouldTriggerDebouncedSound,
} from './soundPlayerCore';

type AssetKey = 'correct' | 'incorrect';

const SOUND_ASSETS: Record<AssetKey, any> = {
  correct: require('../../assets/sounds/correct.wav'),
  incorrect: require('../../assets/sounds/error.wav'),
};

let expoAudio: any = null;
try {
  expoAudio = require('expo-audio');
} catch {
  // expo-audio not available on this platform/target
}

const nativePlayers: Partial<Record<AssetKey, any>> = {};
const hasPlayedNative: Partial<Record<AssetKey, boolean>> = {};
const lastPlayedAt: Partial<Record<string, number>> = {};
const webAudioCache: Partial<Record<AssetKey, any>> = {};
let isPreloaded = false;

function getAssetKey(type: 'correct' | 'incorrect' | 'complete'): AssetKey {
  return type === 'incorrect' ? 'incorrect' : 'correct';
}

function getOrCreateNativePlayer(key: AssetKey): any {
  if (nativePlayers[key]) {
    return nativePlayers[key];
  }
  if (!expoAudio || typeof expoAudio.createAudioPlayer !== 'function') {
    return null;
  }

  const player = configureOneShotPlayer(expoAudio.createAudioPlayer(SOUND_ASSETS[key]));
  nativePlayers[key] = player;
  return player;
}

function getOrCreateWebAudio(key: AssetKey): any {
  if (webAudioCache[key]) {
    return webAudioCache[key];
  }
  if (typeof window === 'undefined' || !(window as any).Audio) {
    return null;
  }
  const audio = new (window as any).Audio(SOUND_ASSETS[key]);
  audio.preload = 'auto';
  if (typeof audio.load === 'function') {
    audio.load();
  }
  webAudioCache[key] = audio;
  return audio;
}

/**
 * Pré-carrega os players nativos e Web na inicialização do app para eliminar delay no clique.
 */
export function preloadSounds(): void {
  if (isPreloaded) return;
  isPreloaded = true;

  try {
    if (Platform.OS === 'web') {
      getOrCreateWebAudio('correct');
      getOrCreateWebAudio('incorrect');
      return;
    }

    if (expoAudio) {
      if (typeof expoAudio.setAudioModeAsync === 'function') {
        Promise.resolve(expoAudio.setAudioModeAsync({ playsInSilentMode: false })).catch(() => {});
      }
      if (typeof expoAudio.preload === 'function') {
        Promise.resolve(expoAudio.preload(SOUND_ASSETS.correct, 0)).catch(() => {});
        Promise.resolve(expoAudio.preload(SOUND_ASSETS.incorrect, 0)).catch(() => {});
      }
      getOrCreateNativePlayer('correct');
      getOrCreateNativePlayer('incorrect');
    }
  } catch {
    // Nunca interrompe a inicialização do app
  }
}

/**
 * Universal low-latency sound player for Expo SDK 58 (Expo Audio + Web fallback).
 * Apenas sons essenciais de conclusão/erro, sempre uma única vez (sem loop) e com debounce contra rajadas.
 */
export async function playSound(type: 'correct' | 'incorrect' | 'complete') {
  try {
    preloadSounds();
    const key = getAssetKey(type);

    if (!shouldTriggerDebouncedSound(lastPlayedAt, key)) {
      return;
    }

    // 1. Web HTML5 Audio cacheado
    if (Platform.OS === 'web' && typeof window !== 'undefined' && (window as any).Audio) {
      try {
        const audio = getOrCreateWebAudio(key);
        if (audio) {
          audio.loop = false;
          if (typeof audio.pause === 'function') {
            audio.pause();
          }
          audio.currentTime = 0;
          audio.play().catch(() => {});
          return;
        }
      } catch {
        // ignore web autoplay restrictions
      }
    }

    // 2. Native expo-audio (Expo Go SDK 58 / Mobile) pré-carregado
    const player = getOrCreateNativePlayer(key);
    if (player) {
      const alreadyPlayed = Boolean(hasPlayedNative[key]);
      hasPlayedNative[key] = true;
      await playOneShotWithNativePlayer(player, alreadyPlayed);
    }
  } catch (error) {
    if (__DEV__) {
      console.log(`[SoundEffects] Playback info (${type}):`, error);
    }
  }
}

/**
 * Dispara o som de recompensa apenas para contextos elegíveis de aprendizado/XP.
 */
export const playRewardSound = (
  context: SoundActionContext,
  type: 'correct' | 'complete' = 'complete'
) => {
  if (!shouldPlayRewardSound(context)) return;
  return playSound(type);
};

export const playCorrectSound = () => playSound('correct');
export const playIncorrectSound = () => playSound('incorrect');
export const playCompleteSound = () => playSound('complete');

/**
 * Som de clique desativado por decisão de UX (mantido no-op para retrocompatibilidade)
 */
export const playClickSound = () => {};
