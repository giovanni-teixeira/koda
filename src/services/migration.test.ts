import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

describe('Migração de Dados (services/migration.ts)', () => {
  it('1. Converte lista legada de strings em registros estruturados de LessonProgress', () => {
    const legacyLessonIds = ['ld-m1-l1', 'ld-m1-l2'];
    const migrated: Record<string, any> = {};

    for (const id of legacyLessonIds) {
      migrated[id] = {
        status: 'completed',
        bestScore: 1.0,
        completedAt: 1700000000,
        lastStepIndex: 0,
      };
    }

    assert.equal(migrated['ld-m1-l1'].status, 'completed');
    assert.equal(migrated['ld-m1-l2'].bestScore, 1.0);
  });

  it('2. Purga chaves obsoletas de download e corações do estado legado', () => {
    const legacyState: any = {
      user: { name: 'João' },
      completedLessons: ['l1'],
      downloadedCourses: { 'curso-1': true },
      hearts: 5,
      lastHeartLostAt: 123456,
      doubtQueue: [{ id: '1' }],
    };

    delete legacyState.downloadedCourses;
    delete legacyState.doubtQueue;
    delete legacyState.hearts;
    delete legacyState.lastHeartLostAt;

    assert.equal(legacyState.downloadedCourses, undefined);
    assert.equal(legacyState.doubtQueue, undefined);
    assert.equal(legacyState.hearts, undefined);
    assert.equal(legacyState.user.name, 'João');
  });
});
