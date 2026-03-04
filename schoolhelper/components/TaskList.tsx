import React from 'react';
import { Task } from '../types';
import TaskItem from './TaskItem';
import EmptyState from './EmptyState';

interface TaskListProps {
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onEditTask: (id: string, newText: string, newDueDate: string, newPriority: Task['priority']) => void;
  onAddSubtask: (taskId: string, text: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onToggleSubtaskComplete: (taskId: string, subtaskId: string) => void;
  onGenerateSubtasks: (taskId: string) => void;
  generatingTaskId: string | null;
  emptyStateTitle?: string;
  emptyStateMessage?: string;
}

const TaskList: React.FC<TaskListProps> = ({ 
  tasks, 
  onDeleteTask, 
  onToggleComplete, 
  onEditTask, 
  onAddSubtask, 
  onDeleteSubtask, 
  onToggleSubtaskComplete,
  onGenerateSubtasks,
  generatingTaskId,
  emptyStateTitle,
  emptyStateMessage
}) => {
  if (tasks.length === 0) {
    return <EmptyState title={emptyStateTitle} message={emptyStateMessage} />;
  }

  return (
    <ul className="space-y-4">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onDelete={onDeleteTask}
          onToggleComplete={onToggleComplete}
          onEdit={onEditTask}
          onAddSubtask={onAddSubtask}
          onDeleteSubtask={onDeleteSubtask}
          onToggleSubtaskComplete={onToggleSubtaskComplete}
          onGenerateSubtasks={onGenerateSubtasks}
          generatingTaskId={generatingTaskId}
        />
      ))}
    </ul>
  );
};

export default TaskList;
