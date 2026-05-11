/**
 * Toast Service for non-React files
 * This allows api.js and other service files to show toast messages
 */

type ToastType = 'success' | 'error' | 'warning' | 'info';

let toastHandler: ((message: string, type: ToastType) => void) | null = null;

export const ToastService = {
  /**
   * Initialize the toast service with a toast handler function
   * Should be called from a React component that has access to useToast
   */
  init: (showToast: (message: string, type: ToastType) => void) => {
    toastHandler = showToast;
  },

  /**
   * Show a toast message
   * Falls back to console.error if toast handler is not initialized
   */
  showToast: (message: string, type: ToastType = 'error') => {
    if (toastHandler) {
      toastHandler(message, type);
    } else {
      // Fallback to console.error if toast is not initialized
      console.error(`[Toast] ${type.toUpperCase()}: ${message}`);
    }
  },

  /**
   * Show an error toast
   */
  showError: (message: string) => {
    ToastService.showToast(message, 'error');
  },

  /**
   * Show a success toast
   */
  showSuccess: (message: string) => {
    ToastService.showToast(message, 'success');
  },

  /**
   * Show a warning toast
   */
  showWarning: (message: string) => {
    ToastService.showToast(message, 'warning');
  },

  /**
   * Show an info toast
   */
  showInfo: (message: string) => {
    ToastService.showToast(message, 'info');
  },
};

