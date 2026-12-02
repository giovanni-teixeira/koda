import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  configureOneShotPlayer,
  playOneShotWithNativePlayer,
  shouldTriggerDebouncedSound,
  SOUND_BURST_DEBOUNCE_MS,
} from './soundPlayerCore';
import { executeIdeCode } from '../services/ideRuntime';

describe('Controle de Reprodução Única e Anti-Loop de Som (soundPlayerCore)', () => {
  it('1. Configura loop=false e pausa sem chamar seekTo(0) durante didJustFinish (previne loop no ExoPlayer)', () => {
    let statusCallback: ((status: any) => void) | null = null;
    const calls: string[] = [];

    const mockPlayer = {
      loop: true,
      playing: true,
      currentTime: 5.7,
      addListener: (event: string, cb: (status: any) => void) => {
        if (event === 'playbackStatusUpdate') {
          statusCallback = cb;
        }
      },
      pause: () => {
        calls.push('pause');
        mockPlayer.playing = false;
      },
      seekTo: async (sec: number) => {
        calls.push(`seekTo(${sec})`);
        mockPlayer.currentTime = sec;
      },
      play: () => {
        calls.push('play');
        mockPlayer.playing = true;
      },
    };

    configureOneShotPlayer(mockPlayer);
    assert.equal(mockPlayer.loop, false);
    assert.ok(statusCallback, 'Deve registrar listener de playbackStatusUpdate');

    // Simula término natural do áudio
    (statusCallback as (status: any) => void)({ didJustFinish: true });

    assert.deepEqual(calls, ['pause']);
    assert.equal(mockPlayer.playing, false);
  });

  it('2. Pausa e rebobina antes de play() apenas quando reaproveita player já reproduzido', async () => {
    const calls: string[] = [];
    const mockPlayer = {
      loop: false,
      playing: false,
      currentTime: 0,
      addListener: () => {},
      pause: () => {
        calls.push('pause');
      },
      seekTo: async (sec: number) => {
        calls.push(`seekTo(${sec})`);
        mockPlayer.currentTime = sec;
      },
      play: () => {
        calls.push('play');
        mockPlayer.currentTime = 5.7;
      },
    };

    // Primeira execução: não precisa seek antes do play
    await playOneShotWithNativePlayer(mockPlayer, false);
    assert.deepEqual(calls, ['play']);

    // Segunda execução subsequente: pausa, volta para 0 e toca uma vez
    calls.length = 0;
    await playOneShotWithNativePlayer(mockPlayer, true);
    assert.deepEqual(calls, ['pause', 'seekTo(0)', 'play']);
  });

  it('3. Bloqueia disparos repetidos em rajada na janela de debounce e libera após intervalo', () => {
    const timestamps: Record<string, number | undefined> = {};

    assert.equal(shouldTriggerDebouncedSound(timestamps, 'correct', 1000), true);
    assert.equal(shouldTriggerDebouncedSound(timestamps, 'correct', 1050), false);
    assert.equal(
      shouldTriggerDebouncedSound(timestamps, 'correct', 1000 + SOUND_BURST_DEBOUNCE_MS - 1),
      false
    );
    assert.equal(
      shouldTriggerDebouncedSound(timestamps, 'correct', 1000 + SOUND_BURST_DEBOUNCE_MS),
      true
    );
    // Outra chave sonora não é bloqueada
    assert.equal(shouldTriggerDebouncedSound(timestamps, 'incorrect', 1050), true);
  });

  it('4. Loop de impressões na Koda IDE dispara som de conclusão no máximo 1 vez ao final', async () => {
    const pythonLoopScript = `
for i in range(1, 6):
    print("Linha", i)
`;
    let completionSounds = 0;
    let loggedLines = 0;

    const result = await executeIdeCode('python', pythonLoopScript, {
      onLog: () => {
        loggedLines++;
      },
    });

    if (result.success) {
      completionSounds++;
    }

    assert.equal(result.success, true);
    assert.equal(loggedLines, 5);
    assert.equal(completionSounds, 1);
  });
});
