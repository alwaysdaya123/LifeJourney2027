
import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '../../core/storage';
import { Subscription } from 'rxjs';


interface StoredRecord {
  id?: number;
  title?: string;
  name?: string;
  task?: string;
  category?: string;
  description?: string;
  progress?: number;
  status?: string;
  completed?: boolean;
  isCompleted?: boolean;
  completedDates?: string[];
  target?: number;
  actual?: number;
  month?: string;
  amount?: number;
  type?: string;
  date?: string;
  [key: string]: unknown;
}

interface DashboardGoal {
  id: number;
  name: string;
  category: string;
  progress: number;
  color: string;
}

interface DashboardHabit {
  id: number;
  name: string;
  completed: boolean;
  sourceId: number;
}

interface DashboardTask {
  id: number;
  name: string;
  completed: boolean;
  sourceId: number;
}

interface MonthlySaving {
  month: string;
  target: number;
  actual: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnDestroy {
private storageSubscription?: Subscription;
  // Dashboard statistics
  stats = [
    {
      title: 'Total Goals',
      value: '0',
      subtitle: 'Your personal goals',
      icon: '🎯',
      color: 'blue'
    },
    {
      title: 'Completed Goals',
      value: '0',
      subtitle: 'Goals achieved',
      icon: '🏆',
      color: 'green'
    },
    {
      title: 'Total Savings',
      value: '₹0',
      subtitle: 'Your savings progress',
      icon: '💰',
      color: 'orange'
    },
    {
      title: 'Daily Tasks',
      value: '0/0',
      subtitle: 'Tasks completed',
      icon: '📅',
      color: 'purple'
    }
  ];

  // Dashboard collections
  goals: DashboardGoal[] = [];
  habits: DashboardHabit[] = [];
  dailyTasks: DashboardTask[] = [];
  monthlySavings: MonthlySaving[] = [];

  // Finance values
  annualTarget = 100000;

  // Other module statistics
  totalApplications = 0;
  totalSkills = 0;
  totalWeightRecords = 0;
  totalAchievements = 0;

  private readonly monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr',
    'May', 'Jun', 'Jul', 'Aug',
    'Sep', 'Oct', 'Nov', 'Dec'
  ];

constructor(private storageService: StorageService) {

  // Initial dashboard loading
  this.refreshDashboard();

  // Listen for changes from every module
  this.storageSubscription = this.storageService.changes$
    .subscribe((changedKey: string) => {

      console.log(
        'Dashboard received data update:',
        changedKey
      );

      this.refreshDashboard();

    });
}

ngOnDestroy(): void {
  this.storageSubscription?.unsubscribe();
}

  // Refresh all dashboard data
  refreshDashboard(): void {
    this.loadGoals();
    this.loadFinance();
    this.loadHabits();
    this.loadDailyTasks();
    this.loadCareer();
    this.loadHealth();
    this.loadAchievements();
    this.updateStats();
  }

  // Safely read a text value
  private getText(
    value: unknown,
    fallback = ''
  ): string {
    return typeof value === 'string' ? value : fallback;
  }

  // Safely read a numeric value
  private getNumber(
    value: unknown,
    fallback = 0
  ): number {
    const numberValue = Number(value);

    return Number.isFinite(numberValue)
      ? numberValue
      : fallback;
  }

  // Get today's date in local YYYY-MM-DD format
  private getTodayKey(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Load goals
  private loadGoals(): void {
    const savedGoals = this.storageService.get<StoredRecord[]>(
      'goals',
      []
    );

    const colors = [
      '#2563eb',
      '#16a34a',
      '#f59e0b',
      '#8b5cf6',
      '#ec4899'
    ];

    this.goals = savedGoals.map((goal, index) => ({
      id: this.getNumber(goal.id, index + 1),
      name: this.getText(goal.title, 'Untitled Goal'),
      category: this.getText(goal.category, 'Personal'),
      progress: Math.min(
        100,
        Math.max(0, this.getNumber(goal.progress))
      ),
      color: colors[index % colors.length]
    }));
  }

  // Load finance and savings data
  private loadFinance(): void {
    this.annualTarget = this.storageService.get<number>(
      'finance_annualTarget',
      100000
    );

    const savedMonthlySavings =
      this.storageService.get<StoredRecord[]>(
        'finance_monthlySavings',
        []
      );

    this.monthlySavings = this.monthNames.map((month, index) => {
      const savedMonth = savedMonthlySavings.find(
        item => this.getText(item.month).toLowerCase() === month.toLowerCase()
      );

      return {
        month,
        target: this.getNumber(savedMonth?.target),
        actual: this.getNumber(savedMonth?.actual)
      };
    });
  }

  // Load habits
  private loadHabits(): void {
    const savedHabits = this.storageService.get<StoredRecord[]>(
      'habits',
      []
    );

    const today = this.getTodayKey();

    this.habits = savedHabits.map((habit, index) => {
      const completedDates = Array.isArray(habit.completedDates)
        ? habit.completedDates
        : [];

      return {
        id: this.getNumber(habit.id, index + 1),
        name: this.getText(habit.title, 'Untitled Habit'),
        completed: completedDates.includes(today),
        sourceId: this.getNumber(habit.id, index + 1)
      };
    });
  }

  // Load daily tasks
  private loadDailyTasks(): void {
    const savedTasks = this.storageService.get<StoredRecord[]>(
      'dailyTasks',
      []
    );

    this.dailyTasks = savedTasks.map((task, index) => {
      const status = this.getText(task.status).toLowerCase();

      const completed =
        task.completed === true ||
        task.isCompleted === true ||
        status === 'completed' ||
        status === 'done';

      return {
        id: this.getNumber(task.id, index + 1),
        name: this.getText(
          task.title,
          this.getText(task.name, this.getText(task.task, 'Untitled Task'))
        ),
        completed,
        sourceId: this.getNumber(task.id, index + 1)
      };
    });
  }

  // Load career statistics
  private loadCareer(): void {
    const applications = this.storageService.get<StoredRecord[]>(
      'career_applications',
      []
    );

    const skills = this.storageService.get<StoredRecord[]>(
      'career_skills',
      []
    );

    this.totalApplications = applications.length;
    this.totalSkills = skills.length;
  }

  // Load health statistics
  private loadHealth(): void {
    const weightRecords = this.storageService.get<StoredRecord[]>(
      'health_weightRecords',
      []
    );

    this.totalWeightRecords = weightRecords.length;
  }

  // Load achievements
  private loadAchievements(): void {
    const achievements = this.storageService.get<StoredRecord[]>(
      'achievements',
      []
    );

    this.totalAchievements = achievements.length;
  }

  // Completed daily tasks
  get completedTasks(): number {
    return this.dailyTasks.filter(task => task.completed).length;
  }

  // Completed habits today
  get completedHabits(): number {
    return this.habits.filter(habit => habit.completed).length;
  }

  // Total savings target
  get savingsTarget(): number {
    return this.annualTarget;
  }

  // Total actual savings
  get totalSavings(): number {
    return this.monthlySavings.reduce(
      (total, month) => total + month.actual,
      0
    );
  }

  // Savings percentage
  get savingsPercentage(): number {
    if (this.savingsTarget <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round((this.totalSavings / this.savingsTarget) * 100)
    );
  }

  // Daily task completion percentage
  get taskPercentage(): number {
    if (this.dailyTasks.length === 0) {
      return 0;
    }

    return Math.round(
      (this.completedTasks / this.dailyTasks.length) * 100
    );
  }

  // Habit completion percentage
  get habitPercentage(): number {
    if (this.habits.length === 0) {
      return 0;
    }

    return Math.round(
      (this.completedHabits / this.habits.length) * 100
    );
  }

  // Overall goal completion percentage
  get goalPercentage(): number {
    if (this.goals.length === 0) {
      return 0;
    }

    const totalProgress = this.goals.reduce(
      (total, goal) => total + goal.progress,
      0
    );

    return Math.round(totalProgress / this.goals.length);
  }

  // Completed goals count
  get completedGoals(): number {
    const savedGoals = this.storageService.get<StoredRecord[]>(
      'goals',
      []
    );

    return savedGoals.filter(
      goal => this.getText(goal.status).toLowerCase() === 'completed'
    ).length;
  }

  // Total goals count
  get totalGoals(): number {
    return this.goals.length;
  }

  // Total career applications
  get careerApplications(): number {
    return this.totalApplications;
  }

  // Total career skills
  get careerSkills(): number {
    return this.totalSkills;
  }

  // Update dashboard statistics
  private updateStats(): void {
    this.stats = [
      {
        title: 'Total Goals',
        value: String(this.totalGoals),
        subtitle: `${this.completedGoals} completed`,
        icon: '🎯',
        color: 'blue'
      },
      {
        title: 'Completed Goals',
        value: String(this.completedGoals),
        subtitle: `${this.goalPercentage}% overall progress`,
        icon: '🏆',
        color: 'green'
      },
      {
        title: 'Total Savings',
        value: this.formatCurrency(this.totalSavings),
        subtitle: `${this.savingsPercentage}% of annual target`,
        icon: '💰',
        color: 'orange'
      },
      {
        title: 'Daily Tasks',
        value: `${this.completedTasks}/${this.dailyTasks.length}`,
        subtitle: `${this.taskPercentage}% completed`,
        icon: '📅',
        color: 'purple'
      }
    ];
  }

  // Toggle daily task completion
  toggleTask(index: number): void {
    const task = this.dailyTasks[index];

    if (!task) {
      return;
    }

    const savedTasks = this.storageService.get<StoredRecord[]>(
      'dailyTasks',
      []
    );

    const originalTask = savedTasks.find(
      item => this.getNumber(item.id) === task.sourceId
    );

    if (!originalTask) {
      return;
    }

    task.completed = !task.completed;

    originalTask.completed = task.completed;
    originalTask.isCompleted = task.completed;
    originalTask.status = task.completed ? 'Completed' : 'Pending';

    const saved = this.storageService.save(
      'dailyTasks',
      savedTasks
    );

    if (!saved) {
      task.completed = !task.completed;
      alert('Unable to update task.');
      return;
    }

    this.updateStats();
  }

  // Toggle today's habit completion
  toggleHabit(index: number): void {
    const habit = this.habits[index];

    if (!habit) {
      return;
    }

    const savedHabits = this.storageService.get<StoredRecord[]>(
      'habits',
      []
    );

    const originalHabit = savedHabits.find(
      item => this.getNumber(item.id) === habit.sourceId
    );

    if (!originalHabit) {
      return;
    }

    const today = this.getTodayKey();

    const completedDates = Array.isArray(originalHabit.completedDates)
      ? [...originalHabit.completedDates]
      : [];

    if (habit.completed) {
      originalHabit.completedDates = completedDates.filter(
        date => date !== today
      );

      habit.completed = false;
    } else {
      if (!completedDates.includes(today)) {
        completedDates.push(today);
      }

      originalHabit.completedDates = completedDates;
      habit.completed = true;
    }

    const saved = this.storageService.save(
      'habits',
      savedHabits
    );

    if (!saved) {
      habit.completed = !habit.completed;
      alert('Unable to update habit.');
      return;
    }
  }

  // Format Indian currency
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }
  // Today's formatted date
get todayDate(): string {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
}

// Remaining annual savings target
get remainingSavings(): number {
  return Math.max(0, this.savingsTarget - this.totalSavings);
}

// Exercise sessions count
get totalExerciseSessions(): number {
  const records = this.storageService.get<StoredRecord[]>(
    'health_exerciseRecords',
    []
  );

  return records.length;
}

// Monthly savings percentage
getMonthlyPercentage(month: MonthlySaving): number {
  if (month.target <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.round((month.actual / month.target) * 100)
  );
}
}
