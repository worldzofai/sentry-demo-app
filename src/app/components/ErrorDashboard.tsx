'use client';

import { useState, useEffect } from 'react';
import { errorStore, ErrorType, ErrorSeverity } from '../../lib/errorTracking';

interface ErrorDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ErrorDashboard({ isOpen, onClose }: ErrorDashboardProps) {
  const [errors, setErrors] = useState(errorStore.getErrors());
  const [selectedType, setSelectedType] = useState<ErrorType | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<ErrorSeverity | 'all'>('all');
  const [stats, setStats] = useState(errorStore.getErrorStats());

  useEffect(() => {
    const interval = setInterval(() => {
      setErrors(errorStore.getErrors());
      setStats(errorStore.getErrorStats());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const filteredErrors = errors.filter(error => {
    const typeMatch = selectedType === 'all' || error.type === selectedType;
    const severityMatch = selectedSeverity === 'all' || error.severity === selectedSeverity;
    return typeMatch && severityMatch;
  });

  const getSeverityColor = (severity: ErrorSeverity) => {
    switch (severity) {
      case ErrorSeverity.LOW:
        return 'text-blue-600 bg-blue-100';
      case ErrorSeverity.MEDIUM:
        return 'text-yellow-600 bg-yellow-100';
      case ErrorSeverity.HIGH:
        return 'text-orange-600 bg-orange-100';
      case ErrorSeverity.CRITICAL:
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeColor = (type: ErrorType) => {
    const colors = {
      [ErrorType.STATE_MUTATION]: 'text-purple-600 bg-purple-100',
      [ErrorType.API_ERROR]: 'text-red-600 bg-red-100',
      [ErrorType.VALIDATION_ERROR]: 'text-yellow-600 bg-yellow-100',
      [ErrorType.TYPE_ERROR]: 'text-orange-600 bg-orange-100',
      [ErrorType.PERFORMANCE_ISSUE]: 'text-blue-600 bg-blue-100',
      [ErrorType.ACCESSIBILITY_ISSUE]: 'text-green-600 bg-green-100',
      [ErrorType.MEMORY_LEAK]: 'text-red-600 bg-red-100',
      [ErrorType.USER_INPUT_ERROR]: 'text-yellow-600 bg-yellow-100',
      [ErrorType.NETWORK_ERROR]: 'text-red-600 bg-red-100',
      [ErrorType.UNKNOWN_ERROR]: 'text-gray-600 bg-gray-100',
    };
    return colors[type] || 'text-gray-600 bg-gray-100';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-red-600 text-white p-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">🐛 Error Dashboard</h2>
            <p className="text-red-100">Real-time error tracking and monitoring</p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-red-200 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Errors</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{stats.bySeverity[ErrorSeverity.CRITICAL] || 0}</div>
              <div className="text-sm text-red-600">Critical</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{stats.bySeverity[ErrorSeverity.HIGH] || 0}</div>
              <div className="text-sm text-orange-600">High Priority</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{stats.byType[ErrorType.STATE_MUTATION] || 0}</div>
              <div className="text-sm text-purple-600">State Issues</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as ErrorType | 'all')}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Types</option>
                {Object.values(ErrorType).map(type => (
                  <option key={type} value={type}>
                    {type.replace('_', ' ').toUpperCase()} ({stats.byType[type] || 0})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Severity</label>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value as ErrorSeverity | 'all')}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
              >
                <option value="all">All Severities</option>
                {Object.values(ErrorSeverity).map(severity => (
                  <option key={severity} value={severity}>
                    {severity.toUpperCase()} ({stats.bySeverity[severity] || 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  errorStore.clearErrors();
                  setErrors([]);
                  setStats(errorStore.getErrorStats());
                }}
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm hover:bg-red-700"
              >
                Clear All Errors
              </button>
            </div>
          </div>

          {/* Error List */}
          <div className="space-y-3">
            {filteredErrors.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {errors.length === 0 ? 'No errors tracked yet' : 'No errors match the current filters'}
              </div>
            ) : (
              filteredErrors.map((error) => (
                <div key={error.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(error.severity)}`}>
                        {error.severity.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(error.type)}`}>
                        {error.type.replace('_', ' ').toUpperCase()}
                      </span>
                      {error.component && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full text-gray-600 bg-gray-100">
                          {error.component}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500">
                      {error.timestamp?.toLocaleTimeString()}
                    </div>
                  </div>

                  <div className="mb-2">
                    <h4 className="font-medium text-gray-900 mb-1">{error.message}</h4>
                    {error.action && (
                      <p className="text-sm text-gray-600">Action: {error.action}</p>
                    )}
                  </div>

                  {error.additionalData && Object.keys(error.additionalData).length > 0 && (
                    <details className="mt-2">
                      <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                        Additional Data
                      </summary>
                      <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                        {JSON.stringify(error.additionalData, null, 2)}
                      </pre>
                    </details>
                  )}

                  {error.stackTrace && (
                    <details className="mt-2">
                      <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                        Stack Trace
                      </summary>
                      <pre className="mt-2 text-xs bg-gray-50 p-2 rounded overflow-x-auto font-mono">
                        {error.stackTrace}
                      </pre>
                    </details>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Recent Errors Summary */}
          {stats.recentErrors.length > 0 && (
            <div className="mt-8 border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Recent Error Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Most Common Types</h4>
                  <div className="space-y-1">
                    {Object.entries(stats.byType)
                      .filter(([_, count]) => count > 0)
                      .sort(([_, a], [__, b]) => b - a)
                      .slice(0, 5)
                      .map(([type, count]) => (
                        <div key={type} className="flex justify-between text-sm">
                          <span>{type.replace('_', ' ')}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Severity Distribution</h4>
                  <div className="space-y-1">
                    {Object.entries(stats.bySeverity)
                      .filter(([_, count]) => count > 0)
                      .sort(([_, a], [__, b]) => b - a)
                      .map(([severity, count]) => (
                        <div key={severity} className="flex justify-between text-sm">
                          <span className="capitalize">{severity}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
