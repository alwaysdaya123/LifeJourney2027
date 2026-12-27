
import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';


interface Reminder {
  id: number;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  completed: boolean;
  read: boolean;
  notificationSent: boolean;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.css'
})
export class Notifications implements OnDestroy {

  // Reminder categories
  categories: string[] = [
    'Goals',
    'Finance',
    'Career',
    'Health',
    'Habits',
    'Tasks',
    'Reviews',
    'Personal',
    'Other'
  ];

  // Search and filter properties
  searchText = '';
  selectedFilter = 'All';
  selectedStatus = 'All';

  // Form properties
  showForm = false;
  editingId: number | null = null;

  // Reminder collection
  reminders: Reminder[] = [];

  // Browser notification permission
  browserPermission: NotificationPermission | 'unsupported' = 'default';

  // Reminder checking interval
  private reminderTimer: ReturnType<typeof setInterval> | undefined;

  // New reminder
  newReminder: Reminder = this.emptyReminder();

  constructor(private storageService: StorageService) {
    this.loadReminders();
    this.checkBrowserPermission();

    // Check reminders every 30 seconds
    this.reminderTimer = setInterval(() => {
      this.checkReminders();
    }, 30000);

    // Check immediately when the page opens
    this.checkReminders();
  }

  // Local date in YYYY-MM-DD format
  get today(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  // Create empty reminder
  emptyReminder(): Reminder {
    return {
      id: 0,
      title: '',
      description: '',
      category: 'Personal',
      date: this.today,
      time: '09:00',
      completed: false,
      read: false,
      notificationSent: false
    };
  }

  // Load reminders from browser storage
  loadReminders(): void {
    this.reminders = this.storageService.get<Reminder[]>(
      'notifications_reminders',
      this.reminders
    );
  }

  // Save reminders to browser storage
  saveReminders(): void {
    const saved = this.storageService.save(
      'notifications_reminders',
      this.reminders
    );

    if (!saved) {
      alert('Unable to save reminders. Browser storage may be full.');
    }
  }

  // Filter reminders
  get filteredReminders(): Reminder[] {
    const search = this.searchText.trim().toLowerCase();

    return this.reminders
      .filter(reminder => {
        const matchesSearch =
          !search ||
          reminder.title.toLowerCase().includes(search) ||
          reminder.description.toLowerCase().includes(search) ||
          reminder.category.toLowerCase().includes(search);

        const matchesCategory =
          this.selectedFilter === 'All' ||
          reminder.category === this.selectedFilter;

        let matchesStatus = true;

        if (this.selectedStatus === 'Pending') {
          matchesStatus = !reminder.completed;
        } else if (this.selectedStatus === 'Completed') {
          matchesStatus = reminder.completed;
        }

        return (
          matchesSearch &&
          matchesCategory &&
          matchesStatus
        );
      })
      .sort((a, b) => {
        const dateA = `${a.date}T${a.time || '00:00'}`;
        const dateB = `${b.date}T${b.time || '00:00'}`;

        return dateA.localeCompare(dateB);
      });
  }

  // Total reminders
  get totalReminders(): number {
    return this.reminders.length;
  }

  // Unread reminders
  get unreadCount(): number {
    return this.reminders.filter(
      reminder => !reminder.read
    ).length;
  }

  // Pending reminders
  get pendingCount(): number {
    return this.reminders.filter(
      reminder => !reminder.completed
    ).length;
  }

  // Completed reminders
  get completedCount(): number {
    return this.reminders.filter(
      reminder => reminder.completed
    ).length;
  }

  // Overdue reminders
  get overdueCount(): number {
    return this.reminders.filter(
      reminder => this.isOverdue(reminder)
    ).length;
  }

  // Check whether a reminder is overdue
  isOverdue(reminder: Reminder): boolean {
    if (reminder.completed) {
      return false;
    }

    const reminderDate = this.getReminderDate(reminder);

    return reminderDate.getTime() < Date.now();
  }

  // Check whether a reminder is upcoming within 7 days
  isUpcoming(reminder: Reminder): boolean {
    if (reminder.completed) {
      return false;
    }

    const reminderDate = this.getReminderDate(reminder);
    const now = Date.now();
    const sevenDaysFromNow = now + (7 * 24 * 60 * 60 * 1000);

    return (
      reminderDate.getTime() >= now &&
      reminderDate.getTime() <= sevenDaysFromNow
    );
  }

  // Convert reminder date and time into a Date object
  private getReminderDate(reminder: Reminder): Date {
    return new Date(
      `${reminder.date}T${reminder.time || '00:00'}:00`
    );
  }

  // Open add-reminder form
  openAddForm(): void {
    this.editingId = null;
    this.newReminder = this.emptyReminder();
    this.showForm = true;
  }

  // Edit reminder
  editReminder(reminder: Reminder): void {
    this.editingId = reminder.id;

    this.newReminder = {
      ...reminder
    };

    this.showForm = true;
  }

  // Save new or edited reminder
  saveReminder(): void {
    if (!this.newReminder.title.trim()) {
      alert('Please enter a reminder title.');
      return;
    }

    if (!this.newReminder.date || !this.newReminder.time) {
      alert('Please select a reminder date and time.');
      return;
    }

    if (isNaN(this.getReminderDate(this.newReminder).getTime())) {
      alert('Please enter a valid reminder date and time.');
      return;
    }

    if (this.editingId !== null) {
      const index = this.reminders.findIndex(
        reminder => reminder.id === this.editingId
      );

      if (index !== -1) {
        const existingReminder = this.reminders[index];

        this.reminders[index] = {
          ...this.newReminder,
          id: this.editingId,
          read: existingReminder.read,
          completed: existingReminder.completed,
          notificationSent: false
        };
      }
    } else {
      const reminder: Reminder = {
        ...this.newReminder,
        id: Date.now(),
        read: false,
        completed: false,
        notificationSent: false
      };

      this.reminders.push(reminder);
    }

    this.saveReminders();
    this.closeForm();
  }

  // Close form
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newReminder = this.emptyReminder();
  }

  // Toggle completed status
  toggleCompleted(reminder: Reminder): void {
    reminder.completed = !reminder.completed;

    if (reminder.completed) {
      reminder.read = true;
    }

    this.saveReminders();
  }

  // Mark one reminder as read
  markAsRead(reminder: Reminder): void {
    reminder.read = true;
    this.saveReminders();
  }

  // Mark all reminders as read
  markAllAsRead(): void {
    this.reminders.forEach(reminder => {
      reminder.read = true;
    });

    this.saveReminders();
  }

  // Delete reminder
  deleteReminder(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this reminder?'
    );

    if (!confirmed) {
      return;
    }

    this.reminders = this.reminders.filter(
      reminder => reminder.id !== id
    );

    this.saveReminders();
  }

  // Clear filters
  clearFilters(): void {
    this.searchText = '';
    this.selectedFilter = 'All';
    this.selectedStatus = 'All';
  }

  // Format date
  formatDate(date: string): string {
    if (!date) {
      return '';
    }

    return new Date(date + 'T00:00:00').toLocaleDateString(
      'en-IN',
      {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }
    );
  }

  // Check browser notification permission
  checkBrowserPermission(): void {
    if (typeof Notification === 'undefined') {
      this.browserPermission = 'unsupported';
      return;
    }

    this.browserPermission = Notification.permission;
  }

  // Request browser notification permission
  async enableBrowserNotifications(): Promise<void> {
    if (typeof Notification === 'undefined') {
      alert('Browser notifications are not supported in this browser.');
      this.browserPermission = 'unsupported';
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      this.browserPermission = permission;

      if (permission === 'granted') {
        alert('Browser notifications enabled successfully.');
        this.checkReminders();
      } else if (permission === 'denied') {
        alert(
          'Browser notifications are blocked. Please allow them in browser settings.'
        );
      }
    } catch (error) {
      console.error('Notification permission error:', error);
    }
  }

  // Check reminders and display browser notifications
  checkReminders(): void {
    if (
      typeof Notification === 'undefined' ||
      Notification.permission !== 'granted'
    ) {
      return;
    }

    const now = Date.now();
    let dataChanged = false;

    this.reminders.forEach(reminder => {
      if (reminder.completed || reminder.notificationSent) {
        return;
      }

      const reminderDate = this.getReminderDate(reminder);

      if (
        !isNaN(reminderDate.getTime()) &&
        reminderDate.getTime() <= now
      ) {
        try {
          const notification = new Notification(
            reminder.title,
            {
              body: reminder.description ||
                `Reminder category: ${reminder.category}`,
              tag: `lifejourney-reminder-${reminder.id}`
            }
          );

          reminder.notificationSent = true;
          dataChanged = true;

          notification.onclick = () => {
            window.focus();
            notification.close();
          };
        } catch (error) {
          console.error('Unable to display notification:', error);
        }
      }
    });

    if (dataChanged) {
      this.saveReminders();
    }
  }

  // Clean up interval when component is destroyed
  ngOnDestroy(): void {
    if (this.reminderTimer) {
      clearInterval(this.reminderTimer);
    }
  }
}
