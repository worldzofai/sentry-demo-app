import { NextRequest, NextResponse } from 'next/server';

// Intentional error: No proper type definitions for the task data
let tasks = [
  { id: 1, title: 'Complete project setup', completed: false, priority: 'high', dueDate: '2025-01-15' },
  { id: 2, title: 'Write documentation', completed: false, priority: 'medium' },
  { id: 3, title: 'Review code', completed: true, priority: 'low' },
];

export async function GET() {
  try {
    // Intentional error: Random failure to simulate real-world issues
    if (Math.random() > 0.9) {
      throw new Error('Database connection failed');
    }

    // Intentional error: Not handling potential null/undefined values
    const response = {
      tasks: tasks,
      total: tasks.length,
      // Intentional error: Accessing property that might not exist
      lastUpdated: tasks[tasks.length - 1].updatedAt,
    };

    return NextResponse.json(response);
  } catch (error) {
    // Intentional error: Poor error handling and logging
    console.log('Error in GET /api/tasks:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Intentional error: No input validation
    const newTask = {
      id: Date.now(), // Intentional error: Using timestamp as ID
      title: body.title,
      completed: false,
      priority: body.priority,
      dueDate: body.dueDate,
      createdAt: new Date().toISOString(),
    };

    // Intentional error: Direct array mutation
    tasks.push(newTask);

    // Intentional error: Not checking if the operation was successful
    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    // Intentional error: Generic error handling
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Intentional error: Not validating ID parameter
    const taskIndex = tasks.findIndex(task => task.id === parseInt(id));
    
    // Intentional error: Not checking if task exists before deletion
    tasks.splice(taskIndex, 1);

    return NextResponse.json({ message: 'Task deleted successfully' });
  } catch (error) {
    // Intentional error: Not providing specific error messages
    return NextResponse.json(
      { error: 'Failed to delete task' },
      { status: 500 }
    );
  }
}
