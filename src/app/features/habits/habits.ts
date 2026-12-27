import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

type Frequency = 'Daily' | 'Weekly' | 'Monthly';

interface Habit {
  id: number;
  title: string;
  category: string;
  frequency: Frequency;
  targetCount: number;
  createdDate: string;
  completedDates: string[];
}

@Component({
  selector: 'app-habits',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './habits.html',
  styleUrl: './habits.css'
})
export class Habits {

  
  showForm = false;
  editingId: number | null = null;

  categories = [
    'Health',
    'Fitness',
    'Learning',
    'Career',
    'Finance',
    'Personal'
  ];

  frequencies: Frequency[] = ['Daily', 'Weekly', 'Monthly'];

  newHabit: Habit = this.emptyHabit();

  habits: Habit[] = [
    {
      id: 1,
      title: 'Walk for 30 minutes',
      category: 'Fitness',
      frequency: 'Daily',
      targetCount: 1,
      createdDate: this.getTodayKey(),
      completedDates: []
    },
    {
      id: 2,
      title: 'Learn Angular',
      category: 'Learning',
      frequency: 'Daily',
      targetCount: 1,
      createdDate: this.getTodayKey(),
      completedDates: []
    },
    {
      id: 3,
      title: 'Read a book',
      category: 'Personal',
      frequency: 'Weekly',
      targetCount: 4,
      createdDate: this.getTodayKey(),
      completedDates: []
    }
  ];

  constructor(
  private storageService: StorageService
) {
  this.loadHabits();
}

// Load saved habits
loadHabits(): void {
  this.habits = this.storageService.get<Habit[]>(
    'habits',
    this.habits
  );
}

// Save habits
saveHabits(): void {
  const saved = this.storageService.save(
    'habits',
    this.habits
  );

  if (!saved) {
    alert('Unable to save habits. Browser storage may be full.');
  }
}
  get today(): string {
    return this.getTodayKey();
  }

  get completedToday(): number {
    return this.habits.filter(h => this.isCompletedToday(h)).length;
  }

  get totalHabits(): number {
    return this.habits.length;
  }

  get completionPercentage(): number {
    if (this.totalHabits === 0) return 0;
    return Math.round((this.completedToday / this.totalHabits) * 100);
  }

  emptyHabit(): Habit {
    return {
      id: 0,
      title: '',
      category: 'Health',
      frequency: 'Daily',
      targetCount: 1,
      createdDate: this.getTodayKey(),
      completedDates: []
    };
  }

  getTodayKey(): string {
    const date = new Date();
    return this.formatDate(date);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  openAddForm(): void {
    this.editingId = null;
    this.newHabit = this.emptyHabit();
    this.showForm = true;
  }

  editHabit(habit: Habit): void {
    this.editingId = habit.id;
    this.newHabit = {
      ...habit,
      completedDates: [...habit.completedDates]
    };
    this.showForm = true;
  }

  saveHabit(): void {
    if (!this.newHabit.title.trim()) {
      alert('Please enter a habit name.');
      return;
    }

    if (this.newHabit.targetCount < 1) {
      alert('Target count must be at least 1.');
      return;
    }

    if (this.editingId !== null) {
      const index = this.habits.findIndex(
        h => h.id === this.editingId
      );

      if (index !== -1) {
        this.habits[index] = {
          ...this.newHabit,
          id: this.editingId
        };
      }
    } else {
      this.habits.unshift({
        ...this.newHabit,
        id: Date.now(),
        createdDate: this.getTodayKey(),
        completedDates: []
      });
      
    }
    this.saveHabits();

    this.closeForm();
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newHabit = this.emptyHabit();
  }

  deleteHabit(id: number): void {

  if (confirm('Are you sure you want to delete this habit?')) {

    this.habits = this.habits.filter(
      habit => habit.id !== id
    );

    this.saveHabits();
  }
}

  isCompletedToday(habit: Habit): boolean {
    return habit.completedDates.includes(this.today);
  }

toggleToday(habit: Habit): void {

  const today = this.getTodayKey();

  if (this.isCompletedToday(habit)) {

    habit.completedDates = habit.completedDates.filter(
      date => date !== today
    );

  } else {

    habit.completedDates.push(today);

  }

  this.saveHabits();
}

  getPeriodCompletions(habit: Habit): number {
    const now = new Date();

    if (habit.frequency === 'Daily') {
      return this.isCompletedToday(habit) ? 1 : 0;
    }

    if (habit.frequency === 'Weekly') {
      const day = now.getDay();
      const mondayOffset = day === 0 ? -6 : 1 - day;

      const monday = new Date(now);
      monday.setDate(now.getDate() + mondayOffset);
      monday.setHours(0, 0, 0, 0);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      return habit.completedDates.filter(date => {
        const completedDate = new Date(`${date}T12:00:00`);
        return completedDate >= monday && completedDate <= sunday;
      }).length;
    }

    return habit.completedDates.filter(date => {
      const completedDate = new Date(`${date}T12:00:00`);

      return (
        completedDate.getFullYear() === now.getFullYear() &&
        completedDate.getMonth() === now.getMonth()
      );
    }).length;
  }

  getProgress(habit: Habit): number {
    const completed = this.getPeriodCompletions(habit);

    return Math.min(
      100,
      Math.round((completed / habit.targetCount) * 100)
    );
  }

  getCurrentStreak(habit: Habit): number {
    if (habit.frequency !== 'Daily') {
      return 0;
    }

    const completedDates = new Set(habit.completedDates);
    const cursor = new Date();

    // If today is not completed, allow the streak to continue
    // from yesterday until the user completes today's habit.
    if (!completedDates.has(this.formatDate(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let streak = 0;

    while (completedDates.has(this.formatDate(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    return streak;
  }

  getFrequencyLabel(habit: Habit): string {
    if (habit.frequency === 'Daily') return 'Today';
    if (habit.frequency === 'Weekly') return 'This week';
    return 'This month';
  }
}