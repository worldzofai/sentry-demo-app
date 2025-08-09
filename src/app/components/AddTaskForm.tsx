'use client';

import { useState } from 'react';

interface AddTaskFormProps {
  onAddTask: (title: string, priority: 'low' | 'medium' | 'high') => void;
}

export default function AddTaskForm({ onAddTask }: AddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Intentional error: Not validating input properly
    if (!title) {
      alert('Please enter a task title'); // Intentional error: Using alert instead of proper error handling
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Intentional error: Unnecessary async operation that might fail
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() > 0.9) {
            reject(new Error('Random submission failure'));
          } else {
            resolve(true);
          }
        }, 500);
      });

      onAddTask(title, priority);
      setTitle('');
      setPriority('medium');
    } catch (error) {
      // Intentional error: Poor error handling
      console.error('Failed to add task:', error);
      alert('Failed to add task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Intentional error: Not handling edge cases for title length
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Intentional error: No maximum length validation
    setTitle(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-gray-700 mb-1">
          Task Title
        </label>
        <input
          id="task-title"
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Enter task title..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isSubmitting}
          // Intentional error: Missing required attribute
        />
      </div>

      <div>
        <label htmlFor="task-priority" className="block text-sm font-medium text-gray-700 mb-1">
          Priority
        </label>
        <select
          id="task-priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={isSubmitting}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !title.trim()}
        className={`w-full py-2 px-4 rounded-md font-medium transition-colors ${
          isSubmitting || !title.trim()
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
        }`}
      >
        {isSubmitting ? (
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Adding Task...
          </div>
        ) : (
          'Add Task'
        )}
      </button>

      {/* Intentional error: Hardcoded development info that should be removed */}
      {process.env.NODE_ENV === 'development' && (
        <div className="text-xs text-gray-400 mt-2">
          Debug: Current title length: {title.length}
        </div>
      )}
    </form>
  );
}
