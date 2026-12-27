import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

interface Goal {
  id: number;
  title: string;
  category: string;
  description: string;
  targetDate: string;
  progress: number;
  status: string;
}

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './goals.html',
  styleUrl: './goals.css'
})
export class Goals {

  constructor(
  private storageService: StorageService
) {
  this.loadGoals();
}

// Load saved goals
loadGoals(): void {
  this.goals = this.storageService.get(
    'goals',
    this.goals
  );
}

// Save goals
saveGoalsToStorage(): void {
  const saved = this.storageService.save(
    'goals',
    this.goals
  );

  if (!saved) {
    alert('Unable to save goals. Browser storage may be full.');
  }
}
  showForm = false;
  editingId: number | null = null;

  categories = [
    'Career',
    'Finance',
    'Health',
    'Education',
    'Personal Development',
    'Relationships',
    'Travel',
    'Business',
    'Other'
  ];

  newGoal: Goal = this.emptyGoal();

  goals: Goal[] = [
    {
      id: 1,
      title: 'Improve Angular Skills',
      category: 'Career',
      description: 'Learn advanced Angular and build projects.',
      targetDate: '2027-03-31',
      progress: 0,
      status: 'Not Started'
    },
    {
      id: 2,
      title: 'Save ₹1,00,000',
      category: 'Finance',
      description: 'Build annual savings throughout 2027.',
      targetDate: '2027-12-31',
      progress: 0,
      status: 'Not Started'
    },
    {
      id: 3,
      title: 'Reach Fitness Target',
      category: 'Health',
      description: 'Maintain a consistent fitness routine.',
      targetDate: '2027-12-31',
      progress: 0,
      status: 'Not Started'
    }
  ];

  emptyGoal(): Goal {
    return {
      id: 0,
      title: '',
      category: 'Personal Development',
      description: '',
      targetDate: '2027-12-31',
      progress: 0,
      status: 'Not Started'
    };
  }

  get completedGoals(): number {
    return this.goals.filter(g => g.status === 'Completed').length;
  }

  get activeGoals(): number {
    return this.goals.filter(g => g.status !== 'Completed').length;
  }

  openAddForm(): void {
    this.editingId = null;
    this.newGoal = this.emptyGoal();
    this.showForm = true;
  }

  editGoal(goal: Goal): void {
    this.editingId = goal.id;
    this.newGoal = { ...goal };
    this.showForm = true;
  }

 saveGoal(): void {

  if (!this.newGoal.title.trim()) {
    alert('Please enter a goal title.');
    return;
  }

  if (this.editingId !== null) {

    const index = this.goals.findIndex(
      goal => goal.id === this.editingId
    );

    if (index !== -1) {
      this.goals[index] = {
        ...this.newGoal,
        id: this.editingId
      };
    }

  } else {

    this.goals.push({
      ...this.newGoal,
      id: Date.now()
    });

  }

  this.saveGoalsToStorage();

  this.showForm = false;
  this.editingId = null;
  this.newGoal = this.emptyGoal();
}

deleteGoal(id: number): void {

  if (confirm('Are you sure you want to delete this goal?')) {

    this.goals = this.goals.filter(
      goal => goal.id !== id
    );

    this.saveGoalsToStorage();
  }
}

 updateProgress(goal: Goal, progress: number): void {

  goal.progress = Math.max(0, Math.min(100, progress));

  goal.status = goal.progress === 100
    ? 'Completed'
    : 'In Progress';

  this.saveGoalsToStorage();
}

}