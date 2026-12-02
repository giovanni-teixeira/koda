/**
 * Utilitários de contraste e paletas acessíveis para blocos de destaque e código.
 * Garante legibilidade WCAG AA (>= 4.5:1) tanto no modo claro quanto no modo escuro.
 */

export interface HighlightBlockPalette {
  cardBg: string;
  cardBorder: string;
  headerIcon: string;
  headerText: string;
  codeText: string;
  outputDivider: string;
  outputIcon: string;
  outputText: string;
  lineNumberText: string;
  rowDivider: string;
  selectedRowBg: string;
  inputBg: string;
  inputText: string;
  inputBorder: string;
  placeholderText: string;
}

export interface CalloutPalette {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  iconColor: string;
}

/**
 * Converte um hexadecimal RGB (#RRGGBB ou #RGB) para luminância relativa WCAG 2.1.
 */
export function getRelativeLuminance(hex: string): number {
  const normalized = hex.replace('#', '').trim();
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : normalized;

  if (!/^[0-9a-fA-F]{6}$/.test(fullHex)) {
    throw new Error(`Cor hexadecimal inválida: ${hex}`);
  }

  const r = parseInt(fullHex.slice(0, 2), 16) / 255;
  const g = parseInt(fullHex.slice(2, 4), 16) / 255;
  const b = parseInt(fullHex.slice(4, 6), 16) / 255;

  const toLinear = (channel: number) =>
    channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calcula a razão de contraste WCAG entre texto (foreground) e fundo (background).
 */
export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const lum1 = getRelativeLuminance(foregroundHex);
  const lum2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

/**
 * Retorna paleta com separação visual e contraste elevado para blocos de código e "EXEMPLO PRÁTICO".
 * No modo escuro, eleva o card (#1E293B + borda #334155) sobre o fundo #0F172A e clareia textos.
 */
export function getHighlightBlockPalette(isDark: boolean): HighlightBlockPalette {
  if (isDark) {
    return {
      cardBg: '#1E293B',
      cardBorder: '#334155',
      headerIcon: '#CBD5E1',
      headerText: '#CBD5E1',
      codeText: '#E0F2FE',
      outputDivider: '#334155',
      outputIcon: '#34D399',
      outputText: '#6EE7B7',
      lineNumberText: '#94A3B8',
      rowDivider: '#334155',
      selectedRowBg: '#1E3A5F',
      inputBg: '#0F172A',
      inputText: '#F8FAFC',
      inputBorder: '#38BDF8',
      placeholderText: '#94A3B8',
    };
  }

  return {
    cardBg: '#0F172A',
    cardBorder: '#1E293B',
    headerIcon: '#94A3B8',
    headerText: '#CBD5E1',
    codeText: '#7DD3FC',
    outputDivider: '#334155',
    outputIcon: '#34D399',
    outputText: '#6EE7B7',
    lineNumberText: '#94A3B8',
    rowDivider: '#1E293B',
    selectedRowBg: '#374151',
    inputBg: '#1E293B',
    inputText: '#F8FAFC',
    inputBorder: '#38BDF8',
    placeholderText: '#94A3B8',
  };
}

/**
 * Retorna paleta de contraste garantido para callouts de dica, jargão e alerta.
 */
export function getCalloutPalette(
  kind: 'tip' | 'jargon' | 'warning',
  isDark: boolean
): CalloutPalette {
  const table: Record<'tip' | 'jargon' | 'warning', { dark: CalloutPalette; light: CalloutPalette }> = {
    warning: {
      dark: {
        backgroundColor: '#2D1515',
        borderColor: '#7F1D1D',
        textColor: '#FECACA',
        iconColor: '#F87171',
      },
      light: {
        backgroundColor: '#FEF2F2',
        borderColor: '#FECACA',
        textColor: '#991B1B',
        iconColor: '#DC2626',
      },
    },
    jargon: {
      dark: {
        backgroundColor: '#271A12',
        borderColor: '#9A3412',
        textColor: '#FED7AA',
        iconColor: '#FB923C',
      },
      light: {
        backgroundColor: '#FFF7ED',
        borderColor: '#FED7AA',
        textColor: '#9A3412',
        iconColor: '#D97706',
      },
    },
    tip: {
      dark: {
        backgroundColor: '#1F1D14',
        borderColor: '#854D0E',
        textColor: '#FEF08A',
        iconColor: '#FBBF24',
      },
      light: {
        backgroundColor: '#FFFBEB',
        borderColor: '#FDE68A',
        textColor: '#92400E',
        iconColor: '#D97706',
      },
    },
  };

  return isDark ? table[kind].dark : table[kind].light;
}
