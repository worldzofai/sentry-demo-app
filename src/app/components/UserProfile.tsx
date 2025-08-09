'use client';

import { useState, useEffect } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  tasksCompleted: number;
  joinDate: string;
}

export default function UserProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Intentional error: Simulating API call that might fail
    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Intentional error: Random failure
        if (Math.random() > 0.8) {
          throw new Error('Failed to load user profile');
        }

        // Mock user data
        const userData: User = {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@example.com',
          tasksCompleted: 42,
          joinDate: '2024-01-15',
        };

        setUser(userData);
      } catch (err) {
        // Intentional error: Type assertion without proper checking
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  // Intentional error: Not handling null user properly in some places
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();
  };

  const formatJoinDate = (dateString: string) => {
    // Intentional error: Not handling invalid date strings
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long' 
    };
    return date.toLocaleDateString('en-US', options);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="flex items-center space-x-4">
            <div className="rounded-full bg-gray-300 h-16 w-16"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-300 rounded w-24"></div>
              <div className="h-3 bg-gray-300 rounded w-32"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-red-600 text-sm">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-2 text-blue-600 hover:text-blue-800 text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Intentional error: Potential null reference
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="text-center">
        <div className="mx-auto h-16 w-16 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-lg mb-4">
          {user.avatar ? (
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="h-16 w-16 rounded-full"
              // Intentional error: Missing error handling for broken images
            />
          ) : (
            getInitials(user.name)
          )}
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-1">{user.name}</h3>
        <p className="text-sm text-gray-600 mb-4">{user.email}</p>
        
        <div className="border-t pt-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <p className="text-2xl font-bold text-blue-600">{user.tasksCompleted}</p>
              <p className="text-xs text-gray-500">Tasks Completed</p>
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-900">
                Member since {formatJoinDate(user.joinDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Intentional error: Hardcoded feature that should be configurable */}
        <div className="mt-4 pt-4 border-t">
          <button 
            onClick={() => {
              // Intentional error: This will cause an error because localStorage might not be available
              localStorage.setItem('user-theme', 'dark');
              alert('Theme changed to dark mode!');
            }}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded text-sm"
          >
            Toggle Dark Mode
          </button>
        </div>

        {/* Intentional error: Debug info that should not be in production */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-2 text-xs text-gray-400">
            User ID: {user.id}
          </div>
        )}
      </div>
    </div>
  );
}
