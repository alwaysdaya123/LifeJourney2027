import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface MonthlyReport {
  month: string;
  goals: number;
  savings: number;
  habits: number;
  tasks: number;
}

interface ReportSummary {
  totalGoals: number;
  completedGoals: number;
  savingsTarget: number;
  actualSavings: number;
  totalHabits: number;
  completedHabits: number;
  totalTasks: number;
  completedTasks: number;
  achievements: number;
  careerMilestones: number;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css'
})
export class Reports {

  selectedYear = '2027';
  selectedPeriod = 'Annual';

  years = ['2026', '2027', '2028'];

  periods = [
    'Monthly',
    'Quarterly',
    'Annual'
  ];

  /*
   * Demonstration data.
   * These values will later come from the shared backend API.
   */
  summary: ReportSummary = {
    totalGoals: 25,
    completedGoals: 0,
    savingsTarget: 100000,
    actualSavings: 0,
    totalHabits: 5,
    completedHabits: 0,
    totalTasks: 5,
    completedTasks: 0,
    achievements: 0,
    careerMilestones: 0
  };

  monthlyReports: MonthlyReport[] = [
    { month: 'Jan', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Feb', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Mar', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Apr', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'May', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Jun', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Jul', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Aug', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Sep', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Oct', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Nov', goals: 0, savings: 0, habits: 0, tasks: 0 },
    { month: 'Dec', goals: 0, savings: 0, habits: 0, tasks: 0 }
  ];

  get goalPercentage(): number {
    if (!this.summary.totalGoals) return 0;

    return Math.round(
      this.summary.completedGoals /
      this.summary.totalGoals * 100
    );
  }

  get savingsPercentage(): number {
    if (!this.summary.savingsTarget) return 0;

    return Math.min(
      100,
      Math.round(
        this.summary.actualSavings /
        this.summary.savingsTarget * 100
      )
    );
  }

  get habitPercentage(): number {
    if (!this.summary.totalHabits) return 0;

    return Math.round(
      this.summary.completedHabits /
      this.summary.totalHabits * 100
    );
  }

  get taskPercentage(): number {
    if (!this.summary.totalTasks) return 0;

    return Math.round(
      this.summary.completedTasks /
      this.summary.totalTasks * 100
    );
  }

  get remainingSavings(): number {
    return Math.max(
      0,
      this.summary.savingsTarget - this.summary.actualSavings
    );
  }

  get totalMonthlySavings(): number {
    return this.monthlyReports.reduce(
      (sum, item) => sum + item.savings,
      0
    );
  }

  get averageMonthlySavings(): number {
    return this.totalMonthlySavings / 12;
  }

  get selectedPeriodLabel(): string {
    return `${this.selectedPeriod} Report - ${this.selectedYear}`;
  }

  get overallScore(): number {
    const scores = [
      this.goalPercentage,
      this.savingsPercentage,
      this.habitPercentage,
      this.taskPercentage
    ];

    return Math.round(
      scores.reduce((sum, value) => sum + value, 0) /
      scores.length
    );
  }

  get monthlySavingsMax(): number {
    return Math.max(
      1,
      ...this.monthlyReports.map(item => item.savings)
    );
  }

  getMonthlyBarHeight(value: number): number {
    if (!value) return 0;

    return Math.max(
      3,
      Math.round(value / this.monthlySavingsMax * 100)
    );
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }

  exportCSV(): void {
    const rows = [
      ['LifeJourney2027 Progress Report'],
      ['Year', this.selectedYear],
      ['Period', this.selectedPeriod],
      [],
      ['Metric', 'Completed', 'Total', 'Progress'],
      [
        'Goals',
        String(this.summary.completedGoals),
        String(this.summary.totalGoals),
        `${this.goalPercentage}%`
      ],
      [
        'Savings',
        String(this.summary.actualSavings),
        String(this.summary.savingsTarget),
        `${this.savingsPercentage}%`
      ],
      [
        'Habits',
        String(this.summary.completedHabits),
        String(this.summary.totalHabits),
        `${this.habitPercentage}%`
      ],
      [
        'Tasks',
        String(this.summary.completedTasks),
        String(this.summary.totalTasks),
        `${this.taskPercentage}%`
      ],
      [],
      ['Achievements', String(this.summary.achievements)],
      ['Career Milestones', String(this.summary.careerMilestones)],
      [],
      ['Month', 'Goals', 'Savings', 'Habits', 'Tasks'],
      ...this.monthlyReports.map(item => [
        item.month,
        String(item.goals),
        String(item.savings),
        String(item.habits),
        String(item.tasks)
      ])
    ];

    const csv = rows
      .map(row =>
        row.map(value =>
          `"${String(value).replace(/"/g, '""')}"`
        ).join(',')
      )
      .join('\n');

    const blob = new Blob(
      ['\uFEFF' + csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `LifeJourney2027_Report_${this.selectedYear}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }
} 