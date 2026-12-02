import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getCalloutPalette,
  getContrastRatio,
  getHighlightBlockPalette,
} from './contrast';

describe('theme contrast & dark mode highlight palettes', () => {
  it('ensures dark mode highlight/example card separates cleanly from #0F172A screen bg', () => {
    const darkPalette = getHighlightBlockPalette(true);
    const screenBg = '#0F172A';

    assert.notEqual(darkPalette.cardBg, screenBg);
    assert.notEqual(darkPalette.cardBorder, darkPalette.cardBg);
    assert.ok(
      getContrastRatio(darkPalette.codeText, darkPalette.cardBg) >= 7,
      'codeText on dark cardBg should meet WCAG AAA (>= 7:1)'
    );
    assert.ok(
      getContrastRatio(darkPalette.headerText, darkPalette.cardBg) >= 4.5,
      'headerText on dark cardBg should meet WCAG AA (>= 4.5:1)'
    );
    assert.ok(
      getContrastRatio(darkPalette.outputText, darkPalette.cardBg) >= 4.5,
      'outputText on dark cardBg should meet WCAG AA (>= 4.5:1)'
    );
    assert.ok(
      getContrastRatio(darkPalette.lineNumberText, darkPalette.cardBg) >= 4.5,
      'lineNumberText on dark cardBg should meet WCAG AA (>= 4.5:1)'
    );
    assert.ok(
      getContrastRatio(darkPalette.inputText, darkPalette.inputBg) >= 7,
      'inputText on dark inputBg should meet WCAG AAA (>= 7:1)'
    );
    assert.ok(
      getContrastRatio(darkPalette.placeholderText, darkPalette.inputBg) >= 4.5,
      'placeholderText on dark inputBg should meet WCAG AA (>= 4.5:1)'
    );
  });

  it('ensures light mode highlight/example card maintains readable terminal contrast', () => {
    const lightPalette = getHighlightBlockPalette(false);

    assert.ok(getContrastRatio(lightPalette.codeText, lightPalette.cardBg) >= 7);
    assert.ok(getContrastRatio(lightPalette.headerText, lightPalette.cardBg) >= 7);
    assert.ok(getContrastRatio(lightPalette.outputText, lightPalette.cardBg) >= 4.5);
  });

  it('ensures callout palettes satisfy >= 4.5:1 text contrast in both dark and light modes', () => {
    const kinds = ['tip', 'jargon', 'warning'] as const;
    for (const kind of kinds) {
      for (const isDark of [false, true]) {
        const palette = getCalloutPalette(kind, isDark);
        const ratio = getContrastRatio(palette.textColor, palette.backgroundColor);
        assert.ok(
          ratio >= 4.5,
          `${kind} callout (isDark=${isDark}) ratio ${ratio} must be >= 4.5`
        );
      }
    }
  });
});
