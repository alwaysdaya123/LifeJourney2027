import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
type TaskPriority = 'Low' | 'Medium' | 'High';

interface DailyTask {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
}

@Component({
  selector: 'app-daily-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './daily-tasks.html',
  styleUrl: './daily-tasks.css'
})
export class DailyTasks {
  showForm = false;
  editingId: number | null = null;

  selectedStatus = 'All';
  selectedPriority = 'All';

  statuses: TaskStatus[] = [
    'Pending',
    'In Progress',
    'Completed'
  ];

  priorities: TaskPriority[] = [
    'Low',
    'Medium',
    'High'
  ];

  categories = [
    'Personal',
    'Career',
    'Health',
    'Learning',
    'Finance',
    'Other'
  ];

  newTask: DailyTask = this.emptyTask();

  tasks: DailyTask[] = [
    {
      id: 1,
      title: 'Complete Angular practice',
      description: 'Practice components, routing and services.',
      category: 'Learning',
      priority: 'High',
      status: 'In Progress',
      dueDate: this.getTodayKey()
    },
    {
      id: 2,
      title: 'Go for a 30-minute walk',
      description: 'Complete the daily walking target.',
      category: 'Health',
      priority: 'Medium',
      status: 'Pending',
      dueDate: this.getTodayKey()
    },
    {
      id: 3,
      title: 'Review monthly savings',
      description: 'Check savings progress against the monthly target.',
      category: 'Finance',
      priority: 'Low',
      status: 'Completed',
      dueDate: this.getTodayKey()
    }
  ];

  constructor(private storageService: StorageService) {
  this.loadTasks();
}

loadTasks(): void {
  this.tasks = this.storageService.get<DailyTask[]>(
    'dailyTasks',
    this.tasks
  );
}

saveTasks(): void {
  const saved = this.storageService.save(
    'dailyTasks',
    this.tasks
  );

  if (!saved) {
    alert('Unable to save tasks. Browser storage may be full.');
  }
}
  get totalTasks(): number {
    return this.tasks.length;
  }

  get completedTasks(): number {
    return this.tasks.filter(t => t.status === 'Completed').length;
  }

  get pendingTasks(): number {
    return this.tasks.filter(t => t.status === 'Pending').length;
  }

  get inProgressTasks(): number {
    return this.tasks.filter(t => t.status === 'In Progress').length;
  }

  get overdueTasks(): number {
    return this.tasks.filter(t =>
      t.status !== 'Completed' && t.dueDate < this.getTodayKey()
    ).length;
  }

  get completionPercentage(): number {
    if (this.totalTasks === 0) return 0;

    return Math.round(
      (this.completedTasks / this.totalTasks) * 100
    );
  }

  get filteredTasks(): DailyTask[] {
    return this.tasks.filter(task => {
      const statusMatches =
        this.selectedStatus === 'All' ||
        task.status === this.selectedStatus;

      const priorityMatches =
        this.selectedPriority === 'All' ||
        task.priority === this.selectedPriority;

      return statusMatches && priorityMatches;
    }).sort((a, b) => {
      const priorityOrder: Record<TaskPriority, number> = {
        High: 1,
        Medium: 2,
        Low: 3
      };

      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  emptyTask(): DailyTask {
    return {
      id: 0,
      title: '',
      description: '',
      category: 'Personal',
      priority: 'Medium',
      status: 'Pending',
      dueDate: this.getTodayKey()
    };
  }

  getTodayKey(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  openAddForm(): void {
    this.editingId = null;
    this.newTask = this.emptyTask();
    this.showForm = true;
  }

  editTask(task: DailyTask): void {
    this.editingId = task.id;
    this.newTask = { ...task };
    this.showForm = true;
  }

  saveTask(): void {
    if (!this.newTask.title.trim()) {
      alert('Please enter a task title.');
      return;
    }

    if (!this.newTask.dueDate) {
      alert('Please select a due date.');
      return;
    }

    if (this.editingId !== null) {
      const index = this.tasks.findIndex(
        t => t.id === this.editingId
      );

      if (index !== -1) {
        this.tasks[index] = {
          ...this.newTask,
          id: this.editingId
        };
      }
    } else {
      this.tasks.unshift({
        ...this.newTask,
        id: Date.now()
      });
    }
    this.saveTasks();

    this.closeForm();
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newTask = this.emptyTask();
  }

  deleteTask(id: number): void {
    if (confirm('Are you sure you want to delete this task?')) {
     this.tasks = this.tasks.filter(task => task.id !== id);
this.saveTasks();
    }
  
  }

  updateStatus(task: DailyTask, status: TaskStatus): void {
    task.status = status;
    this.saveTasks();
  }

  isOverdue(task: DailyTask): boolean {
    return task.status !== 'Completed' &&
      task.dueDate < this.getTodayKey();
  }

  getPriorityClass(priority: TaskPriority): string {
    return priority.toLowerCase();
  }

  getStatusClass(status: TaskStatus): string {
    return status.toLowerCase().replace(' ', '-');
  }
}