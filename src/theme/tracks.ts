/**
 * Identidade Visual Oficial por Trilha (00-VISAO-GERAL.md §5)
 * Contraste mínimo 4.5:1 (WCAG AA).
 */
export const trackTheme = {
  'letramento-digital': {
    id: 'letramento-digital',
    primary: '#1CB0F6',      // Azul oficial Koda
    primaryDark: '#1899D6',  // Tom de sombra e borda inferior
    soft: '#DDF4FF',         // Fundo suave de badge e cards
    contrastText: '#FFFFFF', // Texto de alto contraste
    name: 'Letramento Digital',
  },
  'programacao-do-zero': {
    id: 'programacao-do-zero',
    primary: '#7C4DFF',      // Roxo oficial Koda
    primaryDark: '#5E35B1',  // Tom de sombra e borda inferior
    soft: '#EDE7FF',         // Fundo suave de badge e cards
    contrastText: '#FFFFFF', // Texto de alto contraste
    name: 'Programação do Zero',
  },
} as const;

export type TrackThemeId = keyof typeof trackTheme;

export function getTrackTheme(trackId?: string | null) {
  if (trackId === 'programacao-do-zero') {
    return trackTheme['programacao-do-zero'];
  }
  return trackTheme['letramento-digital'];
}
