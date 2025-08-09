'use client';

import { useState, useEffect } from 'react';
import TaskList from './components/TaskList';
import AddTaskForm from './components/AddTaskForm';
import UserProfile from './components/UserProfile';
import Statistics from './components/Statistics';
import ErrorDashboard from './components/ErrorDashboard';
import { trackError, trackApiError, trackStateError, ErrorType, ErrorSeverity } from '../lib/errorTracking';

export interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showErrorDashboard, setShowErrorDashboard] = useState(false);

  // Intentional error: This will cause a runtime error when tasks is undefined
  useEffect(() => {
    // Simulate API call with potential failure
    const fetchTasks = async () => {
      try {
        setLoading(true);
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Intentional error: Sometimes this will throw
        if (Math.random() > 0.7) {
          throw new Error('Failed to fetch tasks from API');
        }
        
        const mockTasks: Task[] = [
          { id: 1, title: 'Complete project setup', completed: false, priority: 'high', dueDate: '2025-01-15' },
          { id: 2, title: 'Write documentation', completed: false, priority: 'medium' },
          { id: 3, title: 'Review code', completed: true, priority: 'low' },
        ];
        
        setTasks(mockTasks);
      } catch (err) {
        // Intentional error: Not properly handling error types
        const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
        setError(errorMessage);
        
        // Track the error
        trackApiError(
          `Failed to fetch tasks: ${errorMessage}`,
          '/api/tasks',
          undefined,
          { randomFailure: true, fetchAttempt: Date.now() }
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const addTask = (title: string, priority: 'low' | 'medium' | 'high') => {
    // Intentional error: Not checking if title is empty
    if (!title.trim()) {
      trackError({
        type: ErrorType.VALIDATION_ERROR,
        severity: ErrorSeverity.MEDIUM,
        message: 'Attempted to add task with empty title',
        component: 'Home',
        action: 'addTask',
        additionalData: { title, priority }
      });
    }
    
    const newTask: Task = {
      id: Date.now(), // Intentional error: Using timestamp as ID can cause collisions
      title,
      completed: false,
      priority,
    };
    
    // Track the state mutation error
    trackStateError(
      'Direct state mutation detected in addTask - tasks array modified directly',
      'Home',
      { 
        taskId: newTask.id, 
        title: newTask.title, 
        currentTasksLength: tasks.length,
        mutationType: 'array.push'
      }
    );
    
    // Intentional error: Direct state mutation
    tasks.push(newTask);
    setTasks(tasks);
  };

  const toggleTask = (id: number) => {
    // Intentional error: Not handling case where task might not exist
    const updatedTasks = tasks.map(task => {
      if (task.id === id) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });
    setTasks(updatedTasks);
  };

  const deleteTask = (id: number) => {
    // Intentional error: This might cause issues with array indices
    const taskIndex = tasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      trackError({
        type: ErrorType.TYPE_ERROR,
        severity: ErrorSeverity.HIGH,
        message: 'Attempted to delete non-existent task',
        component: 'Home',
        action: 'deleteTask',
        additionalData: { taskId: id, availableTaskIds: tasks.map(t => t.id) }
      });
    }
    
    // Track the state mutation error
    trackStateError(
      'Direct state mutation detected in deleteTask - tasks array modified with splice',
      'Home',
      { 
        taskId: id, 
        taskIndex,
        currentTasksLength: tasks.length,
        mutationType: 'array.splice'
      }
    );
    
    tasks.splice(taskIndex, 1);
    setTasks([...tasks]);
  };

  // Intentional error: Not handling loading and error states properly
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <header className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Task Manager Demo</h1>
              <p className="text-gray-600">A demo app with intentional bugs for Sentry Seer to fix</p>
            </div>
            <button
              onClick={() => setShowErrorDashboard(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
            >
              <span>🐛</span>
              <span>Error Dashboard</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Add New Task</h2>
              <AddTaskForm onAddTask={addTask} />
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Tasks ({tasks.length})</h2>
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                  Error: {error}
                </div>
              )}
              <TaskList 
                tasks={tasks} 
                onToggleTask={toggleTask} 
                onDeleteTask={deleteTask} 
              />
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <UserProfile />
            <Statistics tasks={tasks} />
          </div>
        </div>
      </div>

      {/* Error Dashboard */}
      <ErrorDashboard 
        isOpen={showErrorDashboard} 
        onClose={() => setShowErrorDashboard(false)} 
      />
    </div>
  );
}
