import * as Sentry from "@sentry/nextjs";

// Error types for better categorization
export enum ErrorType {
  STATE_MUTATION = 'state_mutation',
  API_ERROR = 'api_error',
  VALIDATION_ERROR = 'validation_error',
  TYPE_ERROR = 'type_error',
  PERFORMANCE_ISSUE = 'performance_issue',
  ACCESSIBILITY_ISSUE = 'accessibility_issue',
  MEMORY_LEAK = 'memory_leak',
  USER_INPUT_ERROR = 'user_input_error',
  NETWORK_ERROR = 'network_error',
  UNKNOWN_ERROR = 'unknown_error'
}

// Error severity levels
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

// Interface for structured error logging
interface ErrorDetails {
  type: ErrorType;
  severity: ErrorSeverity;
  message: string;
  component?: string;
  action?: string;
  userId?: string;
  additionalData?: Record<string, any>;
  stackTrace?: string;
  timestamp?: Date;
}

// In-memory error store for demo purposes
class ErrorStore {
  private errors: (ErrorDetails & { id: string })[] = [];
  private maxErrors = 100; // Keep only last 100 errors

  addError(error: ErrorDetails): string {
    const errorWithId = {
      ...error,
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: error.timestamp || new Date()
    };

    this.errors.unshift(errorWithId);
    
    // Keep only the most recent errors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(0, this.maxErrors);
    }

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`🐛 Error Tracked: ${error.type}`);
      console.error('Message:', error.message);
      console.log('Component:', error.component);
      console.log('Action:', error.action);
      console.log('Severity:', error.severity);
      console.log('Additional Data:', error.additionalData);
      console.groupEnd();
    }

    return errorWithId.id;
  }

  getErrors(): (ErrorDetails & { id: string })[] {
    return [...this.errors];
  }

  getErrorsByType(type: ErrorType): (ErrorDetails & { id: string })[] {
    return this.errors.filter(error => error.type === type);
  }

  getErrorsBySeverity(severity: ErrorSeverity): (ErrorDetails & { id: string })[] {
    return this.errors.filter(error => error.severity === severity);
  }

  clearErrors(): void {
    this.errors = [];
  }

  getErrorStats() {
    const stats = {
      total: this.errors.length,
      byType: {} as Record<ErrorType, number>,
      bySeverity: {} as Record<ErrorSeverity, number>,
      recentErrors: this.errors.slice(0, 5)
    };

    // Count by type
    Object.values(ErrorType).forEach(type => {
      stats.byType[type] = this.errors.filter(e => e.type === type).length;
    });

    // Count by severity
    Object.values(ErrorSeverity).forEach(severity => {
      stats.bySeverity[severity] = this.errors.filter(e => e.severity === severity).length;
    });

    return stats;
  }
}

// Global error store instance
export const errorStore = new ErrorStore();

// Main error tracking function
export function trackError(errorDetails: ErrorDetails): string {
  try {
    // Add to our local store
    const errorId = errorStore.addError(errorDetails);

    // Send to Sentry with additional context
    Sentry.withScope((scope) => {
      scope.setTag('errorType', errorDetails.type);
      scope.setTag('severity', errorDetails.severity);
      scope.setTag('component', errorDetails.component || 'unknown');
      scope.setLevel(getSentryLevel(errorDetails.severity));
      
      if (errorDetails.userId) {
        scope.setUser({ id: errorDetails.userId });
      }

      if (errorDetails.additionalData) {
        scope.setContext('additionalData', errorDetails.additionalData);
      }

      if (errorDetails.action) {
        scope.setTag('action', errorDetails.action);
      }

      // Create error or message
      if (errorDetails.stackTrace) {
        const error = new Error(errorDetails.message);
        error.stack = errorDetails.stackTrace;
        Sentry.captureException(error);
      } else {
        Sentry.captureMessage(errorDetails.message, getSentryLevel(errorDetails.severity));
      }
    });

    return errorId;
  } catch (error) {
    console.error('Failed to track error:', error);
    return 'tracking_failed';
  }
}

// Convert our severity to Sentry level
function getSentryLevel(severity: ErrorSeverity): Sentry.SeverityLevel {
  switch (severity) {
    case ErrorSeverity.LOW:
      return 'info';
    case ErrorSeverity.MEDIUM:
      return 'warning';
    case ErrorSeverity.HIGH:
      return 'error';
    case ErrorSeverity.CRITICAL:
      return 'fatal';
    default:
      return 'error';
  }
}

// Convenience functions for common error types
export const trackStateError = (message: string, component: string, additionalData?: any) => {
  return trackError({
    type: ErrorType.STATE_MUTATION,
    severity: ErrorSeverity.HIGH,
    message,
    component,
    action: 'state_update',
    additionalData
  });
};

export const trackApiError = (message: string, endpoint: string, statusCode?: number, additionalData?: any) => {
  return trackError({
    type: ErrorType.API_ERROR,
    severity: ErrorSeverity.HIGH,
    message,
    component: 'api',
    action: `api_call_${endpoint}`,
    additionalData: { statusCode, endpoint, ...additionalData }
  });
};

export const trackValidationError = (message: string, component: string, field?: string, value?: any) => {
  return trackError({
    type: ErrorType.VALIDATION_ERROR,
    severity: ErrorSeverity.MEDIUM,
    message,
    component,
    action: 'validation',
    additionalData: { field, value }
  });
};

export const trackTypeError = (message: string, component: string, expectedType?: string, actualType?: string) => {
  return trackError({
    type: ErrorType.TYPE_ERROR,
    severity: ErrorSeverity.HIGH,
    message,
    component,
    action: 'type_check',
    additionalData: { expectedType, actualType }
  });
};

export const trackPerformanceIssue = (message: string, component: string, duration?: number, additionalData?: any) => {
  return trackError({
    type: ErrorType.PERFORMANCE_ISSUE,
    severity: ErrorSeverity.MEDIUM,
    message,
    component,
    action: 'performance_check',
    additionalData: { duration, ...additionalData }
  });
};

export const trackAccessibilityIssue = (message: string, component: string, element?: string, additionalData?: any) => {
  return trackError({
    type: ErrorType.ACCESSIBILITY_ISSUE,
    severity: ErrorSeverity.MEDIUM,
    message,
    component,
    action: 'accessibility_check',
    additionalData: { element, ...additionalData }
  });
};

// Performance monitoring wrapper
export function withPerformanceTracking<T extends (...args: any[]) => any>(
  fn: T,
  component: string,
  action: string,
  threshold: number = 1000
): T {
  return ((...args: any[]) => {
    const startTime = performance.now();
    
    try {
      const result = fn(...args);
      
      // Handle async functions
      if (result instanceof Promise) {
        return result.finally(() => {
          const duration = performance.now() - startTime;
          if (duration > threshold) {
            trackPerformanceIssue(
              `Slow ${action} in ${component}: ${duration.toFixed(2)}ms`,
              component,
              duration,
              { action, threshold, args: args.length }
            );
          }
        });
      } else {
        const duration = performance.now() - startTime;
        if (duration > threshold) {
          trackPerformanceIssue(
            `Slow ${action} in ${component}: ${duration.toFixed(2)}ms`,
            component,
            duration,
            { action, threshold, args: args.length }
          );
        }
        return result;
      }
    } catch (error) {
      const duration = performance.now() - startTime;
      trackError({
        type: ErrorType.UNKNOWN_ERROR,
        severity: ErrorSeverity.HIGH,
        message: `Error in ${action}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        component,
        action,
        additionalData: { duration, args: args.length },
        stackTrace: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  }) as T;
}

// React error boundary helper
export function createErrorBoundary(component: string) {
  return (error: Error, errorInfo: any) => {
    trackError({
      type: ErrorType.UNKNOWN_ERROR,
      severity: ErrorSeverity.CRITICAL,
      message: `React Error Boundary caught error in ${component}: ${error.message}`,
      component,
      action: 'render',
      additionalData: { errorInfo },
      stackTrace: error.stack
    });
  };
}
