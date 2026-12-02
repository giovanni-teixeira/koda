import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  ALLOWED_REWARD_SOUND_CONTEXTS,
  shouldPlayRewardSound,
  SoundActionContext,
} from './soundPolicy';

describe('Política de Efeitos Sonoros de Recompensa', () => {
  it('1. Bloqueia som de recompensa para ações triviais (perfil, avatar, notas, scripts, downloads, auth)', () => {
    const trivialContexts: SoundActionContext[] = [
      'profile_save',
      'avatar_save',
      'script_save',
      'snippet_apply',
      'note_save',
      'module_download',
      'auth',
    ];

    for (const ctx of trivialContexts) {
      assert.equal(
        shouldPlayRewardSound(ctx),
        false,
        `Contexto trivial "${ctx}" não deve disparar som de recompensa`
      );
    }
  });

  it('2. Permite som de recompensa exclusivamente para lições, tarefas, código e conquistas/XP', () => {
    const rewardContexts: SoundActionContext[] = [
      'exercise_check',
      'lesson_complete',
      'code_execution',
      'xp_earned',
      'achievement_unlocked',
    ];

    assert.equal(ALLOWED_REWARD_SOUND_CONTEXTS.size, rewardContexts.length);
    for (const ctx of rewardContexts) {
      assert.equal(
        shouldPlayRewardSound(ctx),
        true,
        `Contexto de conquista/tarefa "${ctx}" deve permitir som`
      );
    }
  });
});
