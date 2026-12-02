/**
 * Resolve qual callback deve ser executado ao dispensar o KodaFeedbackModal
 * clicando fora do cartão (backdrop) ou no botão voltar do sistema.
 */
export function resolveFeedbackModalDismissHandler(options: {
  dismissOnBackdropPress?: boolean;
  onDismiss?: () => void;
  onCancel?: () => void;
  onConfirm: () => void;
}): (() => void) | undefined {
  if (options.dismissOnBackdropPress === false) {
    return undefined;
  }

  return options.onDismiss || options.onCancel || options.onConfirm;
}
