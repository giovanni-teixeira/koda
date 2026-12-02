import AsyncStorage from '@react-native-async-storage/async-storage';
import { useProgressStore } from '../state/progress';

export const MIGRATION_V1_KEY = '@koda_migration_v1_completed';

/**
 * Executa a migração transparente dos dados legados (pathlearn-offline-storage)
 * para a nova arquitetura do Koda (koda-progress-storage-v1).
 *
 * Garante que:
 * 1. Lições já completadas pelo usuário sejam migradas para o novo ProgressStore.
 * 2. Lógica e chaves de download obsoletas sejam purgadas.
 * 3. Chaves antigas de simulação de IA e timers de vida sejam limpas.
 */
export async function runStorageMigration(): Promise<boolean> {
  try {
    const alreadyMigrated = await AsyncStorage.getItem(MIGRATION_V1_KEY);
    if (alreadyMigrated === 'true') {
      return false; // Já migrado
    }

    const legacyRaw = await AsyncStorage.getItem('pathlearn-offline-storage');
    if (legacyRaw) {
      try {
        const parsed = JSON.parse(legacyRaw);
        const legacyState = parsed?.state;

        // Migrar progresso de lições completadas
        if (Array.isArray(legacyState?.completedLessons) && legacyState.completedLessons.length > 0) {
          useProgressStore.getState().migrateFromLegacy(legacyState.completedLessons);
        }

        // Limpeza: remover flags e chaves obsoletas de download do objeto legado
        delete legacyState?.downloadedCourses;
        delete legacyState?.doubtQueue;
        delete legacyState?.pendingAiQuestions;
        delete legacyState?.hearts;
        delete legacyState?.lastHeartLostAt;
        delete legacyState?.maxHearts;

        // Regravar versão sanitizada
        await AsyncStorage.setItem('pathlearn-offline-storage', JSON.stringify({ state: legacyState }));
      } catch (err) {
        console.warn('[Migration] Erro ao interpretar armazenamento legado:', err);
      }
    }

    // Marcar migração como concluída
    await AsyncStorage.setItem(MIGRATION_V1_KEY, 'true');
    return true;
  } catch (error) {
    console.error('[Migration] Falha durante a migração de armazenamento:', error);
    return false;
  }
}
