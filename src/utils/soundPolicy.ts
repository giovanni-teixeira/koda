/**
 * Política de reprodução de efeitos sonoros de recompensa no Koda.
 * O som de recompensa/sucesso deve tocar apenas em conclusões reais de estudo/tarefa
 * (lições, verificação de exercícios, execução válida de código ou ganho de XP/conquistas),
 * nunca em ações triviais como editar perfil, alterar avatar, salvar notas ou downloads.
 */
export type SoundActionContext =
  | 'exercise_check'
  | 'lesson_complete'
  | 'code_execution'
  | 'xp_earned'
  | 'achievement_unlocked'
  | 'profile_save'
  | 'avatar_save'
  | 'script_save'
  | 'snippet_apply'
  | 'note_save'
  | 'module_download'
  | 'auth';

export const ALLOWED_REWARD_SOUND_CONTEXTS: ReadonlySet<SoundActionContext> = new Set([
  'exercise_check',
  'lesson_complete',
  'code_execution',
  'xp_earned',
  'achievement_unlocked',
]);

export function shouldPlayRewardSound(context: SoundActionContext): boolean {
  return ALLOWED_REWARD_SOUND_CONTEXTS.has(context);
}
