import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

interface MonthlySaving {
  month: string;
  target: number;
  actual: number;
}

interface Transaction {
  id: number;
  type: 'Income' | 'Expense' | 'Saving';
  title: string;
  amount: number;
  date: string;
  category: string;
}

@Component({
  selector: 'app-finance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './finance.html',
  styleUrl: './finance.css'
})
export class Finance {
  monthlySavings: any;

  constructor(
  private storageService: StorageService
) {
  this.loadFinanceData();
}
// Load financial information
loadFinanceData(): void {

  this.annualTarget = this.storageService.get<number>(
    'finance_annualTarget',
    this.annualTarget
  );

  this.monthlySavings = this.storageService.get(
    'finance_monthlySavings',
    this.monthlySavings
  );

  this.transactions = this.storageService.get(
    'finance_transactions',
    this.transactions
  );

}

// Save all financial information
saveFinanceData(): void {

  const targetSaved = this.storageService.save(
    'finance_annualTarget',
    this.annualTarget
  );

  const monthlySaved = this.storageService.save(
    'finance_monthlySavings',
    this.monthlySavings
  );

  const transactionsSaved = this.storageService.save(
    'finance_transactions',
    this.transactions
  );

  if (!targetSaved || !monthlySaved || !transactionsSaved) {
    alert('Unable to save financial data. Browser storage may be full.');
  }

}

  annualTarget = 100000;
  showTargetForm = false;
  showTransactionForm = false;

  months: MonthlySaving[] = [
    { month: 'January', target: 5000, actual: 0 },
    { month: 'February', target: 5000, actual: 0 },
    { month: 'March', target: 7000, actual: 0 },
    { month: 'April', target: 7000, actual: 0 },
    { month: 'May', target: 8000, actual: 0 },
    { month: 'June', target: 8000, actual: 0 },
    { month: 'July', target: 9000, actual: 0 },
    { month: 'August', target: 9000, actual: 0 },
    { month: 'September', target: 10000, actual: 0 },
    { month: 'October', target: 10000, actual: 0 },
    { month: 'November', target: 11000, actual: 0 },
    { month: 'December', target: 11000, actual: 0 }
  ];

  transactions: Transaction[] = [];

  newTransaction: Transaction = this.emptyTransaction();


  get totalSaved(): number {
    return this.months.reduce((sum, month) => sum + month.actual, 0);
  }

  get totalIncome(): number {
    return this.transactions
      .filter(t => t.type === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  get totalExpenses(): number {
    return this.transactions
      .filter(t => t.type === 'Expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }

  get remainingTarget(): number {
    return Math.max(0, this.annualTarget - this.totalSaved);
  }

  get savingsPercentage(): number {
    return this.annualTarget > 0
      ? Math.min(100, Math.round((this.totalSaved / this.annualTarget) * 100))
      : 0;
  }

  get totalMonthlyTarget(): number {
    return this.months.reduce((sum, month) => sum + month.target, 0);
  }

  emptyTransaction(): Transaction {
    return {
      id: 0,
      type: 'Income',
      title: '',
      amount: 0,
      date: new Date().toISOString().slice(0, 10),
      category: 'Other'
    };
  }

  openTransactionForm(): void {
    this.newTransaction = this.emptyTransaction();
    this.showTransactionForm = true;
  }

  saveTransaction(): void {
    if (
      !this.newTransaction.title.trim() ||
      this.newTransaction.amount <= 0 ||
      !this.newTransaction.date
    ) {
      alert('Enter a title, valid amount and date.');
      return;
    }

    const transaction = { ...this.newTransaction };
    transaction.id = Date.now();

    this.transactions.unshift(transaction);

    if (transaction.type === 'Saving') {
      const monthIndex = new Date(transaction.date).getMonth();
      this.months[monthIndex].actual += transaction.amount;
    }
this.saveFinanceData();
    this.showTransactionForm = false;
    this.newTransaction = this.emptyTransaction();
  }

 deleteTransaction(id: number): void {

  const transaction = this.transactions.find(
    item => item.id === id
  );

  if (!transaction) {
    return;
  }

  if (confirm('Delete this transaction?')) {

    if (transaction.type === 'Saving') {
      const month = new Date(
        transaction.date + 'T00:00:00'
      ).getMonth();

      this.monthlySavings[month].actual = Math.max(
        0,
        this.monthlySavings[month].actual - transaction.amount
      );
    }

    this.transactions = this.transactions.filter(
      item => item.id !== id
    );

    this.saveFinanceData();
  }
}


updateMonthlyTarget(month: MonthlySaving, value: number): void {
  const target = Number(value);

  if (!Number.isFinite(target) || target < 0) {
    return;
  }

  month.target = target;

  this.saveFinanceData();
}


  saveTargetSettings(): void {
    if (this.annualTarget <= 0) {
      alert('Annual savings target must be greater than zero.');
      return;
    }
this.saveFinanceData();
    this.showTargetForm = false;
  }

  getMonthProgress(month: MonthlySaving): number {
    if (month.target <= 0) {
      return month.actual > 0 ? 100 : 0;
    }

    return Math.min(100, Math.round((month.actual / month.target) * 100));
  }
}