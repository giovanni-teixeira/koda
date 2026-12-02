import React, { useState } from 'react';
import { View, Text, Modal, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KodaMascot } from './KodaMascot';
import { PrimaryButton } from './PrimaryButton';
import { STRINGS } from '../i18n/ptBR';
import { useTheme } from '../theme/useTheme';

interface OnboardingModalProps {
  visible: boolean;
  onFinish: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  visible,
  onFinish,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();

  const steps = STRINGS.onboarding.steps;
  const isLast = currentStep === steps.length - 1;

  const handleNext = () => {
    if (isLast) {
      onFinish();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const currentData = steps[currentStep];

  return (
    <Modal visible={visible} animationType="fade" transparent={false}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            paddingTop: insets.top + 20,
            paddingBottom: Math.max(insets.bottom, 24),
          },
        ]}
      >
        {/* Top Header: Skip */}
        <View style={styles.topRow}>
          {!isLast ? (
            <TouchableOpacity
              onPress={onFinish}
              accessibilityRole="button"
              accessibilityLabel="Pular introdução"
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={[styles.skipText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                {STRINGS.onboarding.skip}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={{ height: 20 }} />
          )}
        </View>

        {/* Content Body */}
        <View style={styles.body}>
          <View style={styles.mascotWrapper}>
            <KodaMascot
              size={120}
              color={currentStep === 0 ? 'green' : currentStep === 1 ? 'blue' : 'amber'}
              context="success"
            />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>
            {currentData.title}
          </Text>

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {currentData.description}
          </Text>

          {/* Dots Indicator */}
          <View style={styles.dotsRow}>
            {steps.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      idx === currentStep
                        ? '#1CB0F6'
                        : isDark
                        ? '#334155'
                        : '#E2E8F0',
                    width: idx === currentStep ? 24 : 8,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <PrimaryButton
            title={isLast ? STRINGS.onboarding.start : STRINGS.onboarding.next}
            onPress={handleNext}
            color="#1CB0F6"
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    height: 40,
    alignItems: 'center',
  },
  skipText: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  mascotWrapper: {
    marginBottom: 32,
  },
  title: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 26,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 12,
  },
  description: {
    fontFamily: 'Geomanist-Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 36,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footer: {
    paddingTop: 16,
    width: '100%',
  },
});
