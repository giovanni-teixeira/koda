import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveFeedbackModalDismissHandler } from './kodaFeedbackModalHelpers';

describe('KodaFeedbackModal dismissal behavior', () => {
  it('prefers onDismiss over onCancel and onConfirm when clicking outside the modal', () => {
    let dismissed = false;
    let cancelled = false;
    let confirmed = false;

    const handler = resolveFeedbackModalDismissHandler({
      onDismiss: () => {
        dismissed = true;
      },
      onCancel: () => {
        cancelled = true;
      },
      onConfirm: () => {
        confirmed = true;
      },
    });

    assert.ok(handler);
    handler();

    assert.equal(dismissed, true);
    assert.equal(cancelled, false);
    assert.equal(confirmed, false);
  });

  it('falls back to onCancel then onConfirm when onDismiss is omitted', () => {
    let cancelled = false;
    let confirmed = false;

    const withCancel = resolveFeedbackModalDismissHandler({
      onCancel: () => {
        cancelled = true;
      },
      onConfirm: () => {
        confirmed = true;
      },
    });
    withCancel?.();
    assert.equal(cancelled, true);
    assert.equal(confirmed, false);

    const confirmOnly = resolveFeedbackModalDismissHandler({
      onConfirm: () => {
        confirmed = true;
      },
    });
    confirmOnly?.();
    assert.equal(confirmed, true);
  });

  it('disables backdrop dismissal when dismissOnBackdropPress is false', () => {
    const handler = resolveFeedbackModalDismissHandler({
      dismissOnBackdropPress: false,
      onDismiss: () => {},
      onConfirm: () => {},
    });

    assert.equal(handler, undefined);
  });
});
