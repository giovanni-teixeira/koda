import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

if (typeof window === 'undefined') {
  (global as any).window = {
    localStorage: {
      getItem: () => null,
      setItem: () => null,
      removeItem: () => null,
      clear: () => null,
    },
  };
}

import {
  computeStreakUpdate,
  getLocalDateKey,
  useAppStore,
} from './useAppStore';

describe('VERIFICAÇÃO-001: Regra diária da Ofensiva (Streak)', () => {
  it('1. Primeira conclusão inicia em 1 e mais 4 conclusões no mesmo dia mantêm ofensiva = 1', () => {
    let streak = 0;
    let lastDate = '';
    const today = '2026-11-11';

    for (let i = 0; i < 5; i += 1) {
      const result = computeStreakUpdate({
        currentStreak: streak,
        lastCompletedDate: lastDate,
        todayDateKey: today,
        streakShields: 1,
      });
      streak = result.nextStreak;
      lastDate = result.nextLastCompletedDate;
      assert.equal(result.shieldsConsumed, 0);
    }

    assert.equal(streak, 1);
    assert.equal(lastDate, today);
  });

  it('2. Com sequência prévia (3 dias de ontem), 5 lições hoje somam apenas +1 (vai para 4)', () => {
    let streak = 3;
    let lastDate = '2026-11-10';
    const today = '2026-11-11';

    for (let i = 0; i < 5; i += 1) {
      const result = computeStreakUpdate({
        currentStreak: streak,
        lastCompletedDate: lastDate,
        todayDateKey: today,
        streakShields: 2,
      });
      streak = result.nextStreak;
      lastDate = result.nextLastCompletedDate;
      assert.equal(result.shieldsConsumed, 0);
    }

    assert.equal(streak, 4);
    assert.equal(lastDate, today);
  });

  it('3. Quebra maior que 1 dia consome 1 escudo se houver ou reinicia em 1 sem escudo', () => {
    const withShield = computeStreakUpdate({
      currentStreak: 5,
      lastCompletedDate: '2026-11-08',
      todayDateKey: '2026-11-11',
      streakShields: 1,
    });
    assert.equal(withShield.nextStreak, 6);
    assert.equal(withShield.shieldsConsumed, 1);

    const withoutShield = computeStreakUpdate({
      currentStreak: 5,
      lastCompletedDate: '2026-11-08',
      todayDateKey: '2026-11-11',
      streakShields: 0,
    });
    assert.equal(withoutShield.nextStreak, 1);
    assert.equal(withoutShield.shieldsConsumed, 0);
  });

  it('4. Proteção contra relógio atrasado ou migração UTC -> horário local (diffDays <= 0)', () => {
    const skewed = computeStreakUpdate({
      currentStreak: 4,
      lastCompletedDate: '2026-11-12',
      todayDateKey: '2026-11-11',
      streakShields: 1,
    });
    assert.equal(skewed.nextStreak, 4);
    assert.equal(skewed.shieldsConsumed, 0);
    assert.equal(skewed.nextLastCompletedDate, '2026-11-12');
  });

  it('5. getLocalDateKey preserva o mesmo dia calendário local às 20:50 e 22:30 (sem virar às 21h BRT)', () => {
    const before21h = new Date(2026, 10, 11, 20, 50, 0);
    const after21h = new Date(2026, 10, 11, 22, 30, 0);
    assert.equal(getLocalDateKey(before21h), '2026-11-11');
    assert.equal(getLocalDateKey(after21h), '2026-11-11');
  });

  it('6. Fluxo real na store: diagnóstico + 5 lições + prática no mesmo dia mantêm streak === 1', () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response('Mock offline', { status: 503 })) as typeof fetch;

    try {
      useAppStore.getState().resetAllProgress();
      useAppStore.getState().logout();
      assert.equal(useAppStore.getState().login('Aluna Teste', 'streak.check@koda.app'), true);

      useAppStore.getState().completeDiagnostic('letramento-digital');
      assert.equal(useAppStore.getState().streak, 1);
      assert.equal(useAppStore.getState().streakLastCompletedDate, getLocalDateKey());

      for (const lessonId of ['ld-1-1', 'ld-1-2', 'ld-1-3', 'ld-2-1', 'ld-2-2']) {
        useAppStore.getState().completeLesson(lessonId, 20);
      }

      useAppStore.getState().recordPracticeAnswer('prac-1', 15);

      const state = useAppStore.getState();
      assert.equal(state.streak, 1);
      assert.equal(state.completedLessons.length, 5);
      assert.equal(state.xp, 165);
    } finally {
      globalThis.fetch = originalFetch;
      useAppStore.getState().resetAllProgress();
      useAppStore.getState().logout();
    }
  });
});
