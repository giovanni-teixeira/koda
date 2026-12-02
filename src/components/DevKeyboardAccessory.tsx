import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Sparkles, Check } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';

interface DevKeyboardAccessoryProps {
  onInsertChar: (char: string) => void;
  onPressAiHint?: () => void;
  onSubmit?: () => void;
  canSubmit?: boolean;
}

const DEV_SYMBOLS = ['=', '"', "'", '.', ';', '(', ')', '<', '>', '/', '{', '}', '_', '$', '!'];

export const DevKeyboardAccessory: React.FC<DevKeyboardAccessoryProps> = ({
  onInsertChar,
  onPressAiHint,
  onSubmit,
  canSubmit = true,
}) => {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDark ? '#18242B' : '#E5E7EB',
          borderTopColor: isDark ? '#2E3F4B' : '#D1D5DB',
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* AI Tutor Assistant Quick Trigger Button */}
        {onPressAiHint && (
          <TouchableOpacity
            style={[styles.keyBtn, styles.aiKeyBtn]}
            onPress={() => {
              onPressAiHint();
            }}
            activeOpacity={0.7}
            accessibilityLabel="Pedir Dica da IA"
          >
            <Sparkles size={16} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.aiKeyText}>IA</Text>
          </TouchableOpacity>
        )}

        {/* Coding Special Characters Keys */}
        {DEV_SYMBOLS.map((sym) => (
          <TouchableOpacity
            key={sym}
            style={[
              styles.keyBtn,
              {
                backgroundColor: isDark ? '#283842' : '#FFFFFF',
                borderColor: isDark ? '#384D59' : '#D1D5DB',
              },
            ]}
            onPress={() => {
              onInsertChar(sym);
            }}
            activeOpacity={0.7}
          >
            <Text style={[styles.symbolText, { color: isDark ? '#E2E8F0' : '#1F2937' }]}>
              {sym}
            </Text>
          </TouchableOpacity>
        ))}

        {/* Fast Check / Confirm Key */}
        {onSubmit && (
          <TouchableOpacity
            style={[
              styles.keyBtn,
              styles.checkKeyBtn,
              !canSubmit && styles.checkKeyBtnDisabled,
            ]}
            onPress={() => {
              onSubmit();
            }}
            disabled={!canSubmit}
            activeOpacity={0.8}
            accessibilityLabel="Verificar Resposta"
          >
            <Check size={18} color="#FFFFFF" strokeWidth={3} />
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 52,
    borderTopWidth: 1,
    paddingVertical: 6,
  },
  scrollContent: {
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  keyBtn: {
    minWidth: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  symbolText: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  aiKeyBtn: {
    backgroundColor: '#8B5CF6',
    borderColor: '#7C3AED',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
  },
  aiKeyText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  checkKeyBtn: {
    backgroundColor: '#58CC02',
    borderColor: '#46A302',
    paddingHorizontal: 14,
  },
  checkKeyBtnDisabled: {
    opacity: 0.45,
  },
});
