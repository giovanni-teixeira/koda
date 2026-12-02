import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';

export type ButtonVariant = 'primary' | 'success' | 'error' | 'disabled' | 'secondary';

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  color?: string; // Cor customizada (ex: cor da trilha)
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
  icon?: React.ReactNode;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  color,
  style,
  textStyle,
  accessibilityLabel,
  icon,
}) => {
  const isDisabled = disabled || loading || variant === 'disabled';

  let backgroundColor = color || '#1CB0F6';
  let borderBottomColor = '#1899D6';
  let textColor = '#FFFFFF';

  if (variant === 'success') {
    backgroundColor = '#58CC02';
    borderBottomColor = '#46A302';
  } else if (variant === 'error') {
    backgroundColor = '#FF4B4B';
    borderBottomColor = '#D33131';
  } else if (variant === 'secondary') {
    backgroundColor = '#FFFFFF';
    borderBottomColor = '#E5E5E5';
    textColor = '#4B4B4B';
  } else if (isDisabled) {
    backgroundColor = '#E5E5E5';
    borderBottomColor = '#D0D0D0';
    textColor = '#AFAFAF';
  }

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={isDisabled}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.container,
        {
          backgroundColor,
          borderBottomColor,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, { color: textColor }, textStyle]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    minHeight: 56,
    borderRadius: 16,
    borderBottomWidth: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 10,
    width: '100%',
  },
  text: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
