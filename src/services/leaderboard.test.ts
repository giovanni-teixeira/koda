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
  buildLeaderboardRanking,
  DEFAULT_LEADERBOARD_PERIOD,
} from './leaderboard';
import type { LeaderboardUser } from './dbService';
import { useAppStore } from '../store/useAppStore';
import { useProgressStore } from '../state/progress';

const SAMPLE_COMPETITORS: LeaderboardUser[] = [
  { id: 'u1', name: 'Ana', xp: 500, weeklyXP: 500, avatarColor: 'green' },
  { id: 'u2', name: 'Bruno', xp: 400, weeklyXP: 400, avatarColor: 'blue' },
  { id: 'u3', name: 'Carla', xp: 300, weeklyXP: 300, avatarColor: 'purple' },
  { id: 'u4', name: 'Diego', xp: 200, weeklyXP: 200, avatarColor: 'amber' },
  { id: 'u5', name: 'Elena', xp: 100, weeklyXP: 100, avatarColor: 'coral' },
];

describe('Ranking e Persistência de XP após Login/Pontuação', () => {
  it('1. Usuário com 0 XP fica sem classificação (não recebe 6º lugar artificial)', () => {
    const result = buildLeaderboardRanking({
      cloudUsers: SAMPLE_COMPETITORS,
      user: { name: 'João', email: 'joao@gmail.com' },
      xp: 0,
      weeklyXP: 0,
      period: 'semanal',
      isAdminUser: false,
    });

    assert.equal(result.effectiveCurrentUserXP, 0);
    assert.equal(result.userRank, 0);
    assert.equal(result.competitors.length, 5);
    assert.equal(result.competitors.some((c) => c.isCurrentUser), false);
  });

  it('2. Usuário recupera XP salvo na nuvem ao abrir Ranking mesmo se store local iniciou em 0', () => {
    const cloudWithMe: LeaderboardUser[] = [
      ...SAMPLE_COMPETITORS,
      {
        id: 'joao@gmail.com',
        name: 'João',
        xp: 350,
        weeklyXP: 350,
        avatarColor: 'green',
        isCurrentUser: true,
      },
    ];

    const result = buildLeaderboardRanking({
      cloudUsers: cloudWithMe,
      user: { name: 'João', email: 'joao@gmail.com' },
      xp: 0,
      weeklyXP: 0,
      period: 'semanal',
      isAdminUser: false,
    });

    assert.equal(result.effectiveCurrentUserXP, 350);
    assert.equal(result.userRank, 3, 'Com 350 XP deve ocupar o 3º lugar');
  });

  it('3. Após ganhar pontuação local acima da nuvem, Ranking exibe o XP novo e posição real', () => {
    const cloudWithOldMe: LeaderboardUser[] = [
      ...SAMPLE_COMPETITORS,
      {
        id: 'joao_gmail_com',
        name: 'João',
        xp: 120,
        weeklyXP: 120,
        avatarColor: 'green',
        isCurrentUser: true,
      },
    ];

    const result = buildLeaderboardRanking({
      cloudUsers: cloudWithOldMe,
      user: { name: 'João', email: 'joao@gmail.com' },
      xp: 450,
      weeklyXP: 450,
      period: 'geral',
      isAdminUser: false,
    });

    assert.equal(result.effectiveCurrentUserXP, 450);
    assert.equal(result.userRank, 2, 'Com 450 XP deve subir para 2º lugar');
  });

  it('4. recordPracticeAnswer atualiza xp e weeklyXP juntos e logout/login restaura XP da nuvem sem zerar', async () => {
    useAppStore.getState().logout();
    const originalFetch = globalThis.fetch;
    let patchBodies: any[] = [];

    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (init?.method === 'PATCH') {
        patchBodies.push(JSON.parse(String(init.body || '{}')));
        return new Response(JSON.stringify({}), { status: 200 });
      }
      if (url.includes('/users/aluno_teste_gmail_com')) {
        return new Response(
          JSON.stringify({
            name: 'projects/koda-app-v0/databases/(default)/documents/users/aluno_teste_gmail_com',
            fields: {
              id: { stringValue: 'aluno.teste@gmail.com' },
              email: { stringValue: 'aluno.teste@gmail.com' },
              name: { stringValue: 'Aluno Teste' },
              xp: { integerValue: '240' },
              weeklyXP: { integerValue: '240' },
              streak: { integerValue: '3' },
            },
          }),
          { status: 200 }
        );
      }
      return new Response('{}', { status: 404 });
    }) as typeof fetch;

    try {
      // Login e hidratação da nuvem: não deve sobrescrever o Firestore com 0 XP
      useAppStore.getState().login('Aluno Teste', 'aluno.teste@gmail.com');
      await useAppStore.getState().hydrateUserFromCloud('aluno.teste@gmail.com');

      assert.equal(useAppStore.getState().xp, 240);
      assert.equal(useAppStore.getState().weeklyXP, 240);
      assert.equal(useAppStore.getState().streak, 3);
      assert.equal(patchBodies.length, 0, 'Não deve enviar PATCH com 0 XP ao restaurar conta existente');

      // Ganho de XP na prática diária atualiza xp e weeklyXP juntos
      const practiceRes = useAppStore.getState().recordPracticeAnswer('pq-test-1', 25);
      assert.equal(practiceRes.success, true);
      assert.equal(useAppStore.getState().xp, 265);
      assert.equal(useAppStore.getState().weeklyXP, 265);

      // Logout zera estado local antes de próxima conta
      useAppStore.getState().logout();
      assert.equal(useAppStore.getState().xp, 0);
      assert.equal(useAppStore.getState().weeklyXP, 0);
    } finally {
      globalThis.fetch = originalFetch;
      useAppStore.getState().logout();
    }
  });

  it('5. Ranking abre no período geral por padrão exibindo o XP total idêntico ao Início e Perfil', () => {
    assert.equal(DEFAULT_LEADERBOARD_PERIOD, 'geral');

    const result = buildLeaderboardRanking({
      cloudUsers: SAMPLE_COMPETITORS,
      user: { name: 'João', email: 'joao@gmail.com' },
      xp: 545,
      weeklyXP: 440,
      period: DEFAULT_LEADERBOARD_PERIOD,
      isAdminUser: false,
    });

    assert.equal(result.effectiveCurrentUserXP, 545);
    assert.equal(result.userRank, 1, 'Com 545 XP totais deve aparecer em 1º lugar (acima de 500)');
  });

  it('6. Refazer login após logout offline preserva 365 XP, ofensiva e lições concluídas no mesmo dispositivo', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response('Service Unavailable', { status: 503 })) as typeof fetch;

    try {
      useAppStore.getState().resetAllProgress();
      useAppStore.getState().logout();

      assert.equal(useAppStore.getState().login('Aluna Offline', 'relogin.365@koda.app'), true);
      useProgressStore.getState().completeLesson('ld-1-1', 100);
      useAppStore.getState().completeLesson('ld-1-1', 165);
      useProgressStore.getState().completeLesson('ld-1-2', 100);
      useAppStore.getState().completeLesson('ld-1-2', 200);

      assert.equal(useAppStore.getState().xp, 365);
      assert.ok(useAppStore.getState().streak >= 1);
      assert.deepEqual(useAppStore.getState().completedLessons, ['ld-1-1', 'ld-1-2']);

      // Faz logout: sessão ativa zera para não vazar entre contas
      useAppStore.getState().logout();
      assert.equal(useAppStore.getState().xp, 0);
      assert.equal(useAppStore.getState().streak, 0);
      assert.deepEqual(useAppStore.getState().completedLessons, []);
      assert.deepEqual(useProgressStore.getState().lessons, {});

      // Refaz login na mesma conta sem conexão com Firestore
      assert.equal(useAppStore.getState().login('', 'relogin.365@koda.app'), true);
      await useAppStore.getState().hydrateUserFromCloud('relogin.365@koda.app');

      assert.equal(useAppStore.getState().xp, 365);
      assert.equal(useAppStore.getState().weeklyXP, 365);
      assert.ok(useAppStore.getState().streak >= 1);
      assert.deepEqual(useAppStore.getState().completedLessons, ['ld-1-1', 'ld-1-2']);
      assert.equal(useProgressStore.getState().lessons['ld-1-1']?.status, 'completed');
      assert.equal(useProgressStore.getState().lessons['ld-1-2']?.status, 'completed');
    } finally {
      globalThis.fetch = originalFetch;
      useAppStore.getState().resetAllProgress();
      useAppStore.getState().logout();
    }
  });

  it('7. Hidratação em nuvem restaura também completedLessons e streakLastCompletedDate além de XP e ofensiva', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          name: 'projects/coditech-841ed/databases/(default)/documents/users/cloud_365_koda_app',
          fields: {
            id: { stringValue: 'cloud.365@koda.app' },
            name: { stringValue: 'Aluna Nuvem' },
            email: { stringValue: 'cloud.365@koda.app' },
            xp: { integerValue: '365' },
            weeklyXP: { integerValue: '365' },
            streak: { integerValue: '4' },
            streakLastCompletedDate: { stringValue: '2026-11-10' },
            completedLessons: {
              arrayValue: {
                values: [
                  { stringValue: 'ld-1-1' },
                  { stringValue: 'ld-1-2' },
                  { stringValue: 'ld-1-3' },
                ],
              },
            },
          },
        }),
        { status: 200 }
      )) as typeof fetch;

    try {
      useAppStore.getState().resetAllProgress();
      useAppStore.getState().logout();

      assert.equal(useAppStore.getState().login('', 'cloud.365@koda.app'), true);
      await useAppStore.getState().hydrateUserFromCloud('cloud.365@koda.app');

      assert.equal(useAppStore.getState().xp, 365);
      assert.equal(useAppStore.getState().streak, 4);
      assert.equal(useAppStore.getState().streakLastCompletedDate, '2026-11-10');
      assert.deepEqual(useAppStore.getState().completedLessons, ['ld-1-1', 'ld-1-2', 'ld-1-3']);
      assert.equal(useProgressStore.getState().lessons['ld-1-3']?.status, 'completed');
    } finally {
      globalThis.fetch = originalFetch;
      useAppStore.getState().resetAllProgress();
      useAppStore.getState().logout();
    }
  });
});
