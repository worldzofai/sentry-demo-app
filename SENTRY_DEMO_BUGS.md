# Sentry Demo App - Intentional Bugs Documentation

This Next.js Task Manager app has been created with intentional bugs and errors for Sentry's Seer AI debugging agent to identify and fix. Below is a comprehensive list of all the intentional issues built into the application.

## App Overview
- **Framework**: Next.js 15.4.6 with TypeScript
- **Styling**: Tailwind CSS
- **Purpose**: Task management app with user profile and statistics
- **Components**: TaskList, AddTaskForm, UserProfile, Statistics
- **API Routes**: `/api/tasks` for task management

## Intentional Bugs and Issues

### 1. **State Management Issues** (Critical)

#### File: `src/app/page.tsx`
- **Line 54-56**: Direct state mutation in `addTask` function
  ```typescript
  // Intentional error: Direct state mutation
  tasks.push(newTask);
  setTasks(tasks);
  ```
  **Impact**: New tasks don't appear in the UI because React doesn't detect the state change

- **Line 67-69**: Direct array mutation in `deleteTask` function
  ```typescript
  // Intentional error: This might cause issues with array indices
  const taskIndex = tasks.findIndex(task => task.id === id);
  tasks.splice(taskIndex, 1);
  ```

### 2. **Error Handling Issues**

#### File: `src/app/page.tsx`
- **Line 44**: Improper error type handling
  ```typescript
  // Intentional error: Not properly handling error types
  setError(err.message);
  ```
  **Issue**: `err` is of type `unknown`, should be properly typed

#### File: `src/app/components/UserProfile.tsx`
- **Line 38**: Type assertion without proper checking
  ```typescript
  // Intentional error: Type assertion without proper checking
  setError((err as Error).message);
  ```

#### File: `src/app/components/AddTaskForm.tsx`
- **Line 18**: Using `alert()` instead of proper error handling
- **Line 37**: Poor error handling with generic messages

### 3. **API and Network Issues**

#### File: `src/app/page.tsx`
- **Line 28-30**: Random API failures (30% failure rate)
  ```typescript
  // Intentional error: Sometimes this will throw
  if (Math.random() > 0.7) {
    throw new Error('Failed to fetch tasks from API');
  }
  ```

#### File: `src/app/api/tasks/route.ts`
- **Line 12-14**: Random database connection failures
- **Line 21**: Accessing non-existent property
  ```typescript
  // Intentional error: Accessing property that might not exist
  lastUpdated: tasks[tasks.length - 1].updatedAt,
  ```
- **Line 70**: Not validating ID parameter properly
- **Line 73**: Not checking if task exists before deletion

### 4. **Type Safety Issues**

#### File: `src/app/components/UserProfile.tsx`
- **Lines 111, 113, 114, 119, 123, 124, 129, 135, 158**: Potential null reference errors
  ```typescript
  // Intentional error: Potential null reference
  getInitials(user.name) // user could be null
  ```

#### File: `src/app/api/tasks/route.ts`
- **Line 4**: No proper type definitions for task data
- **Line 70**: String | null not assignable to string parameter

### 5. **Input Validation Issues**

#### File: `src/app/components/AddTaskForm.tsx`
- **Line 50**: Missing `required` attribute on input field
- **Line 45**: No maximum length validation for task titles
- **Line 16**: Not validating input properly before submission

#### File: `src/app/api/tasks/route.ts`
- **Line 35**: No input validation on POST requests
- **Line 37**: Using timestamp as ID (can cause collisions)

### 6. **Performance and Memory Issues**

#### File: `src/app/components/Statistics.tsx`
- **Line 52-75**: Animation effect that might cause performance issues
- **Line 78**: Not cleaning up interval properly
- **Line 89**: Potential division by zero
- **Line 97**: Division by zero in priority distribution calculation

### 7. **Accessibility Issues**

#### File: `src/app/components/TaskList.tsx`
- **Line 75**: Missing `aria-label` for delete button
- **Line 26**: No default case in switch statement for priority colors

### 8. **Date Handling Issues**

#### File: `src/app/components/TaskList.tsx`
- **Line 30-33**: Not handling invalid dates properly
  ```typescript
  // Intentional error: Not handling invalid dates
  const date = new Date(dateString);
  return date.toLocaleDateString();
  ```

#### File: `src/app/components/UserProfile.tsx`
- **Line 50-56**: Not handling invalid date strings in `formatJoinDate`

### 9. **Development/Production Issues**

#### File: `src/app/components/AddTaskForm.tsx`
- **Line 85-89**: Hardcoded development info that should be removed

#### File: `src/app/components/UserProfile.tsx`
- **Line 155-159**: Debug info that should not be in production
- **Line 135-140**: Hardcoded localStorage usage without error handling

#### File: `src/app/components/Statistics.tsx`
- **Line 185-189**: Hardcoded debug information with random values

### 10. **Logic Errors**

#### File: `src/app/page.tsx`
- **Line 48**: Using `Date.now()` as ID can cause collisions
- **Line 47**: Not checking if title is empty before creating task

#### File: `src/app/components/Statistics.tsx`
- **Line 27**: Not handling empty or null tasks array properly

## How to Test the Bugs

1. **Start the app**: `npm run dev`
2. **API Failures**: Refresh the page multiple times to trigger random API failures
3. **State Mutation Bug**: Add a task - it won't appear in the list due to state mutation
4. **User Profile Error**: The user profile randomly fails to load
5. **Form Validation**: Try submitting empty forms or very long task titles
6. **Date Issues**: Tasks with invalid due dates will cause formatting errors

## Expected Sentry Seer Fixes

Sentry's Seer should be able to identify and suggest fixes for:
- Proper state management using immutable updates
- Better error handling with proper type checking
- Input validation and sanitization
- Accessibility improvements
- Performance optimizations
- Proper cleanup of side effects
- Type safety improvements
- Better API error handling

## Running the Demo

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:3000`

## Next Steps for Sentry Integration

1. Install Sentry SDK: `npm install @sentry/nextjs`
2. Configure Sentry with your DSN
3. Enable Sentry Seer for AI-powered debugging
4. Let Seer analyze and fix the intentional bugs!
