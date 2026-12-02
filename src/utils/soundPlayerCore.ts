/**
 * Utilitário puro para controle de reprodução única (one-shot) e anti-rajada de efeitos sonoros.
 * Mantido separado de imports de plataforma/assets para ser 100% testável em Node.
 */

export const SOUND_BURST_DEBOUNCE_MS = 250;

export function shouldTriggerDebouncedSound(
  lastTimestamps: Record<string, number | undefined>,
  key: string,
  now = Date.now(),
  debounceMs = SOUND_BURST_DEBOUNCE_MS
): boolean {
  const prev = lastTimestamps[key] ?? 0;
  if (now - prev < debounceMs) {
    return false;
  }
  lastTimestamps[key] = now;
  return true;
}

/**
 * Configura um player estilo expo-audio em modo one-shot:
 * - Garante loop = false.
 * - No evento didJustFinish, apenas chama pause() para zerar playWhenReady no ExoPlayer,
 *   evitando chamar seekTo(0) durante didJustFinish (o que causaria loop infinito no Android).
 */
export function configureOneShotPlayer<T extends Record<string, any>>(player: T): T {
  if (!player) return player;
  try {
    if ('loop' in player) {
      (player as any).loop = false;
    }
  } catch {
    // ignora propriedades somente-leitura
  }

  if (typeof player.addListener === 'function' && !player.__kodaOneShotBound) {
    (player as any).__kodaOneShotBound = true;
    player.addListener('playbackStatusUpdate', (status: any) => {
      if (status?.didJustFinish && typeof player.pause === 'function') {
        try {
          player.pause();
        } catch {
          // ignora falhas pontuais de estado nativo
        }
      }
    });
  }

  return player;
}

/**
 * Executa o áudio uma única vez no player nativo, pausando e rebobinando antes de play()
 * apenas quando o player já foi usado anteriormente ou está em andamento.
 */
export async function playOneShotWithNativePlayer(
  player: any,
  alreadyPlayed = false
): Promise<void> {
  if (!player) return;
  configureOneShotPlayer(player);

  const needsRewind =
    alreadyPlayed ||
    Boolean(player.playing) ||
    (typeof player.currentTime === 'number' && player.currentTime > 0.02);

  if (needsRewind) {
    if (typeof player.pause === 'function') {
      try {
        player.pause();
      } catch {
        // ignora
      }
    }
    if (typeof player.seekTo === 'function') {
      await Promise.resolve(player.seekTo(0)).catch(() => {});
    }
  }

  player.play();
}
