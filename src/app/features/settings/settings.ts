
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

interface UserSettings {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  occupation: string;
  careerGoal: string;

  theme: string;

  currency: string;
  dateFormat: string;
  language: string;

  emailNotifications: boolean;
  browserNotifications: boolean;
  goalReminders: boolean;
  taskReminders: boolean;
  habitReminders: boolean;
  financeReminders: boolean;
  weeklySummary: boolean;
  monthlySummary: boolean;

  dashboardWelcome: boolean;
  showCompletedGoals: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings {

  // Active settings tab
  activeTab = 'profile';

  // Storage key
  private readonly storageKey = 'settings';

  // Success and error messages
  message = '';
  messageType = '';

  // Settings object
  settings: UserSettings = this.getDefaultSettings();

  // Available settings tabs
  tabs = [
    { id: 'profile', label: 'Profile', icon: '👤' },
    { id: 'appearance', label: 'Appearance', icon: '🎨' },
    { id: 'regional', label: 'Regional', icon: '🌐' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'data', label: 'Data Management', icon: '💾' }
  ];

  // Dropdown options
  themes = ['Light', 'Dark'];

  currencies = [
    'INR',
    'USD',
    'EUR',
    'GBP'
  ];

  dateFormats = [
    'DD-MM-YYYY',
    'MM-DD-YYYY',
    'YYYY-MM-DD'
  ];

  languages = [
    'English',
    'Telugu',
    'Hindi'
  ];
saveMessage: any;

  constructor(private storageService: StorageService) {
    this.loadSettings();
    this.applyTheme();
  }

  // Default settings
  getDefaultSettings(): UserSettings {
    return {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      occupation: '',
      careerGoal: 'Become a Full Stack Developer',

      theme: 'Light',

      currency: 'INR',
      dateFormat: 'DD-MM-YYYY',
      language: 'English',

      emailNotifications: true,
      browserNotifications: true,
      goalReminders: true,
      taskReminders: true,
      habitReminders: true,
      financeReminders: true,
      weeklySummary: true,
      monthlySummary: true,

      dashboardWelcome: true,
      showCompletedGoals: true
    };
  }

  // Load settings from browser storage
  loadSettings(): void {
    this.settings = this.storageService.get<UserSettings>(
      this.storageKey,
      this.getDefaultSettings()
    );
  }

  // Save settings
  saveSettings(): void {
    const saved = this.storageService.save(
      this.storageKey,
      this.settings
    );

    if (saved) {
      this.applyTheme();
      this.message = 'Settings saved successfully.';
      this.messageType = 'success';
    } else {
      this.message = 'Unable to save settings. Browser storage may be full.';
      this.messageType = 'error';
    }
  }

  // Apply selected theme
  applyTheme(): void {
    if (typeof document === 'undefined') {
      return;
    }

    document.body.classList.remove('dark-theme');

    if (this.settings.theme === 'Dark') {
      document.body.classList.add('dark-theme');
    }
  }

  // Change active tab
  changeTab(tab: string): void {
    this.activeTab = tab;
    this.message = '';
  }

  // Reset settings to defaults
  resetSettings(): void {
    const confirmed = confirm(
      'Are you sure you want to reset all settings to their default values?'
    );

    if (!confirmed) {
      return;
    }

    this.settings = this.getDefaultSettings();

    this.saveSettings();

    this.message = 'Settings have been reset successfully.';
    this.messageType = 'success';
  }

  // Export all LifeJourney2027 application data
  exportSettings(): void {
    try {
      const backupData = this.storageService.exportAll();

      const blob = new Blob(
        [backupData],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement('a');

      link.href = url;
      link.download = 'lifejourney2027-backup.json';

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      this.message = 'Application data exported successfully.';
      this.messageType = 'success';

    } catch (error) {
      console.error('Data export failed:', error);

      this.message = 'Unable to export application data.';
      this.messageType = 'error';
    }
  }
}
