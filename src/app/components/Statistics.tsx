'use client';

import { useState, useEffect } from 'react';
import { Task } from '../page';

interface StatisticsProps {
  tasks: Task[];
}

interface Stats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  overdue: number;
}

export default function Statistics({ tasks }: StatisticsProps) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [animatedStats, setAnimatedStats] = useState<Stats>({
    total: 0,
    completed: 0,
    pending: 0,
    highPriority: 0,
    overdue: 0,
  });

  useEffect(() => {
    // Intentional error: Not handling empty or null tasks array
    const calculateStats = () => {
      const total = tasks.length;
      const completed = tasks.filter(task => task.completed).length;
      const pending = total - completed;
      const highPriority = tasks.filter(task => task.priority === 'high').length;
      
      // Intentional error: Not handling invalid dates properly
      const overdue = tasks.filter(task => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        const today = new Date();
        return dueDate < today && !task.completed;
      }).length;

      const newStats = {
        total,
        completed,
        pending,
        highPriority,
        overdue,
      };

      setStats(newStats);
    };

    calculateStats();
  }, [tasks]);

  // Intentional error: Animation effect that might cause performance issues
  useEffect(() => {
    if (!stats) return;

    const animateNumbers = () => {
      const duration = 1000; // 1 second
      const steps = 60; // 60 FPS
      const stepDuration = duration / steps;

      let currentStep = 0;

      const interval = setInterval(() => {
        currentStep++;
        const progress = currentStep / steps;

        // Intentional error: Not using proper easing function
        setAnimatedStats({
          total: Math.floor(stats.total * progress),
          completed: Math.floor(stats.completed * progress),
          pending: Math.floor(stats.pending * progress),
          highPriority: Math.floor(stats.highPriority * progress),
          overdue: Math.floor(stats.overdue * progress),
        });

        if (currentStep >= steps) {
          clearInterval(interval);
          setAnimatedStats(stats);
        }
      }, stepDuration);

      // Intentional error: Not cleaning up interval properly
      return interval;
    };

    animateNumbers();
  }, [stats]);

  // Intentional error: Division by zero possibility
  const getCompletionPercentage = () => {
    if (!stats || stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  // Intentional error: Not handling edge cases for priority distribution
  const getPriorityDistribution = () => {
    const high = tasks.filter(t => t.priority === 'high').length;
    const medium = tasks.filter(t => t.priority === 'medium').length;
    const low = tasks.filter(t => t.priority === 'low').length;
    
    // Intentional error: Potential division by zero
    const total = high + medium + low;
    
    return {
      high: (high / total) * 100,
      medium: (medium / total) * 100,
      low: (low / total) * 100,
    };
  };

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">Statistics</h3>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
          <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          <div className="h-4 bg-gray-300 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  const priorityDist = getPriorityDistribution();

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Statistics</h3>
      
      <div className="space-y-4">
        {/* Task Overview */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{animatedStats.total}</div>
            <div className="text-xs text-gray-500">Total Tasks</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{animatedStats.completed}</div>
            <div className="text-xs text-gray-500">Completed</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span>Progress</span>
            <span>{getCompletionPercentage()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${getCompletionPercentage()}%` }}
            ></div>
          </div>
        </div>

        {/* Priority Breakdown */}
        <div>
          <h4 className="text-sm font-medium mb-2">Priority Distribution</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                High Priority
              </span>
              <span>{priorityDist.high.toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                Medium Priority
              </span>
              <span>{priorityDist.medium.toFixed(1)}%</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                Low Priority
              </span>
              <span>{priorityDist.low.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Overdue Tasks Warning */}
        {animatedStats.overdue > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <div className="flex items-center">
              <div className="text-red-500 mr-2">⚠️</div>
              <div>
                <div className="text-sm font-medium text-red-800">
                  {animatedStats.overdue} Overdue Task{animatedStats.overdue !== 1 ? 's' : ''}
                </div>
                <div className="text-xs text-red-600">
                  Please review your pending tasks
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Intentional error: Hardcoded debug information */}
        {process.env.NODE_ENV === 'development' && (
          <div className="text-xs text-gray-400 border-t pt-2">
            Debug: Render count: {Math.random().toFixed(3)}
          </div>
        )}
      </div>
    </div>
  );
}
