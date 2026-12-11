// Global error and unhandled rejection guard:
// Handles benign Firebase Auth network/offline glitches silently from the browser console
// while ensuring 100% of errors, rejections, network issues, and suppressed warnings are logged into devLogger.
import { installGlobalDevTelemetry, isBenignAuthOrQuotaError } from './devLogger';

if (typeof window !== 'undefined') {
  // Prevent benign auth/quota spam from crashing the browser error overlay while devLogger captures all
  window.addEventListener(
    'error',
    (event) => {
      if (isBenignAuthOrQuotaError(event.error) || isBenignAuthOrQuotaError(event.message)) {
        event.preventDefault();
      }
    },
    true
  );

  window.addEventListener('unhandledrejection', (event) => {
    if (isBenignAuthOrQuotaError(event.reason)) {
      event.preventDefault();
    }
  });

  installGlobalDevTelemetry();
}

export {};
