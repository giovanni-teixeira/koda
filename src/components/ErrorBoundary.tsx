import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, RotateCcw, Copy } from 'lucide-react-native';
import { appLogger } from '../services/logger';
import { KodaMascot } from './KodaMascot';

interface Props {
  children: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Exceção capturada:', error, errorInfo);
    appLogger.logError('ErrorBoundaryGlobal', error, {
      componentStack: errorInfo.componentStack,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleCopyDiagnostics = () => {
    const text = appLogger.exportLogsAsText();
    Alert.alert(
      'Diagnóstico de Erro',
      'Copie o texto abaixo para enviar no formulário de teste:\n\n' + text.slice(0, 300) + '...',
      [{ text: 'OK' }]
    );
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.mascotWrapper}>
              <KodaMascot size={90} color="amber" context="hint" />
            </View>

            <View style={styles.card}>
              <View style={styles.titleRow}>
                <AlertTriangle size={24} color="#EF4444" strokeWidth={2.5} />
                <Text style={styles.title}>Algo inesperado aconteceu</Text>
              </View>

              <Text style={styles.description}>
                Não se preocupe: seu progresso de estudo, ofensiva diária e notas do Caderno continuam 100% seguros no seu celular.
              </Text>

              {this.state.error && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText} numberOfLines={3}>
                    {this.state.error.message || 'Erro desconhecido de execução'}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={[styles.primaryBtn, styles.btnGreen]}
                onPress={this.handleReset}
                activeOpacity={0.85}
              >
                <RotateCcw size={18} color="#FFFFFF" />
                <Text style={styles.primaryBtnText}>REINICIAR TELA</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.secondaryBtn]}
                onPress={this.handleCopyDiagnostics}
                activeOpacity={0.8}
              >
                <Copy size={16} color="#64748B" />
                <Text style={styles.secondaryBtnText}>VER RELATÓRIO DO PROBLEMA</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    flexGrow: 1,
  },
  mascotWrapper: {
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: '#E2E8F0',
    padding: 24,
    width: '100%',
    maxWidth: 480,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  title: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
  },
  description: {
    fontFamily: 'Geomanist-Regular',
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  errorText: {
    fontFamily: 'Geomanist-Regular',
    fontSize: 12,
    color: '#991B1B',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 16,
    borderBottomWidth: 4,
    marginBottom: 12,
  },
  btnGreen: {
    backgroundColor: '#10B981',
    borderBottomColor: '#059669',
  },
  primaryBtnText: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
  },
  secondaryBtnText: {
    fontFamily: 'Geomanist-Medium',
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
  },
});
