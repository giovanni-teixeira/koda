export type MascotContextType =
  | 'default'
  | 'ai_tutor'
  | 'bug_hunter'
  | 'theory'
  | 'hint'
  | 'success'
  | 'avatar';

export interface ResolveMascotPresentationParams {
  context?: MascotContextType;
  color?: string;
  accessory?: string;
  use2DAvatar?: boolean;
  background?: string;
  userColor?: string;
  userAccessory?: string;
}

export interface MascotPresentation {
  isAvatar: boolean;
  activeAccessory: string;
  colorOverride?: string;
}

/**
 * Resolve se o componente deve renderizar o avatar 2D customizado do usuário
 * ou o mascote ilustrativo padrão do sistema (sem acessórios ou cor customizada sobreposta).
 */
export function resolveMascotPresentation({
  context = 'default',
  color,
  accessory,
  use2DAvatar = false,
  background,
  userColor,
  userAccessory,
}: ResolveMascotPresentationParams): MascotPresentation {
  const isAvatar = Boolean(use2DAvatar || context === 'avatar' || background !== undefined);

  if (!isAvatar) {
    return {
      isAvatar: false,
      activeAccessory: 'none',
      colorOverride: color,
    };
  }

  return {
    isAvatar: true,
    activeAccessory: accessory !== undefined ? accessory : userAccessory || 'none',
    colorOverride: color || userColor,
  };
}
