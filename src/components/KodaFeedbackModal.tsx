import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';
import { CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';
import { KodaMascot } from './KodaMascot';
import { resolveFeedbackModalDismissHandler } from './kodaFeedbackModalHelpers';

export interface KodaFeedbackModalProps {
  visible: boolean;
  title: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'info';
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  onDismiss?: () => void;
  dismissOnBackdropPress?: boolean;
  showMascot?: boolean;
}

export const KodaFeedbackModal: React.FC<KodaFeedbackModalProps> = ({
  visible,
  title,
  message,
  type = 'success',
  confirmText = 'OK, ENTENDI',
  cancelText,
  onConfirm,
  onCancel,
  onDismiss,
  dismissOnBackdropPress = true,
  showMascot = true,
}) => {
  const { isDark, colors } = useTheme();

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
  };

  const getBadgeIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={32} color="#10B981" strokeWidth={2.5} />;
      case 'error':
        return <XCircle size={32} color="#EF4444" strokeWidth={2.5} />;
      case 'warning':
        return <AlertTriangle size={32} color="#F59E0B" strokeWidth={2.5} />;
      case 'info':
      default:
        return <Info size={32} color="#6366F1" strokeWidth={2.5} />;
    }
  };

  const getPrimaryBtnColor = () => {
    switch (type) {
      case 'error':
        return { bg: '#EF4444', border: '#DC2626' };
      case 'warning':
        return { bg: '#F59E0B', border: '#D97706' };
      case 'info':
        return { bg: '#6366F1', border: '#4F46E5' };
      case 'success':
      default:
        return { bg: '#10B981', border: '#059669' };
    }
  };

  const btnColors = getPrimaryBtnColor();
  const backdropDismissHandler = resolveFeedbackModalDismissHandler({
    dismissOnBackdropPress,
    onDismiss,
    onCancel,
    onConfirm,
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss || onCancel || onConfirm}
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={backdropDismissHandler}
          accessible={false}
        />
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              borderBottomColor: colors.cardShadow,
            },
          ]}
        >
          {/* Top Mascot / Hero Header */}
          <View style={styles.heroWrap}>
            {showMascot ? (
              <KodaMascot
                size={72}
                color="green"
                context={type === 'error' ? 'default' : 'success'}
                accessory="none"
              />
            ) : (
              <View style={styles.iconCircle}>{getBadgeIcon()}</View>
            )}
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

          {/* Message Description */}
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {message}
          </Text>

          {/* Action Buttons */}
          <View style={styles.actionsWrap}>
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                { backgroundColor: btnColors.bg, borderBottomColor: btnColors.border },
              ]}
              onPress={handleConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>{confirmText.toUpperCase()}</Text>
            </TouchableOpacity>

            {cancelText && onCancel && (
              <TouchableOpacity
                style={[
                  styles.cancelBtn,
                  {
                    backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                    borderColor: isDark ? '#334155' : '#CBD5E1',
                    borderBottomColor: isDark ? '#0F172A' : '#94A3B8',
                  },
                ]}
                onPress={handleCancel}
                activeOpacity={0.8}
              >
                <Text style={[styles.cancelBtnText, { color: colors.textSecondary }]}>
                  {cancelText.toUpperCase()}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 22,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
      },
    }),
  },
  heroWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 8,
  },
  message: {
    fontFamily: 'Geomanist-Regular',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  actionsWrap: {
    width: '100%',
    gap: 10,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  cancelBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 13,
    fontWeight: '700',
  },
});
