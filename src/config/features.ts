/**
 * Feature Flags Centrais do Koda
 * Controlam visibilidade de recursos conforme decisões D1, D4 e D-001/D-004.
 */
export const FEATURES = {
  /**
   * D4: Trilhas legadas (Python, Full Stack) ocultas por padrão.
   * O código e lições são mantidos, mas não entram na Home nem no fluxo de teste.
   */
  ENABLE_LEGACY_TRACKS: false,

  /**
   * D-004 / S2 §4.3: Prática Livre oculta até haver curadoria de conteúdo completa.
   */
  ENABLE_FREE_PRACTICE: false,

  /**
   * D-001 / S1 §2 (Opção A): Gerenciador de downloads removido.
   * Todas as trilhas oficiais são embutidas diretamente no bundle.
   */
  ENABLE_DOWNLOAD_MANAGER: false,
} as const;
