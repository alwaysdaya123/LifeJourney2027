
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';


interface Achievement {
  id: number;
  title: string;
  category: string;
  date: string;
  level: string;
  description: string;
  reflection: string;
}

@Component({
  selector: 'app-achievements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './achievements.html',
  styleUrl: './achievements.css'
})
export class Achievements {

  // Achievement categories
  categories: string[] = [
    'Career',
    'Education',
    'Finance',
    'Health',
    'Personal Development',
    'Family',
    'Travel',
    'Skills',
    'Other'
  ];

  // Achievement levels
  levels: string[] = [
    'Small Win',
    'Major Achievement',
    'Milestone',
    'Life-Changing'
  ];

  // Search and filters
  searchText = '';
  selectedCategory = 'All';
  selectedLevel = 'All';

  // Form state
  showForm = false;
  editingId: number | null = null;

  // Achievement collection
  achievements: Achievement[] = [];

  // New achievement form
  newAchievement: Achievement = this.emptyAchievement();

  constructor(private storageService: StorageService) {
    this.loadAchievements();
  }

  // Load achievements from browser storage
  loadAchievements(): void {
    this.achievements = this.storageService.get<Achievement[]>(
      'achievements',
      this.achievements
    );
  }

  // Save achievements to browser storage
  saveAchievements(): void {
    const saved = this.storageService.save(
      'achievements',
      this.achievements
    );

    if (!saved) {
      alert('Unable to save achievements. Browser storage may be full.');
    }
  }

  // Empty achievement template
  emptyAchievement(): Achievement {
    return {
      id: 0,
      title: '',
      category: 'Personal Development',
      date: new Date().toISOString().split('T')[0],
      level: 'Small Win',
      description: '',
      reflection: ''
    };
  }

  // Filter achievements
  get filteredAchievements(): Achievement[] {
    const search = this.searchText.trim().toLowerCase();

    return this.achievements
      .filter(achievement => {
        const matchesSearch =
          !search ||
          achievement.title.toLowerCase().includes(search) ||
          achievement.description.toLowerCase().includes(search) ||
          achievement.reflection.toLowerCase().includes(search);

        const matchesCategory =
          this.selectedCategory === 'All' ||
          achievement.category === this.selectedCategory;

        const matchesLevel =
          this.selectedLevel === 'All' ||
          achievement.level === this.selectedLevel;

        return (
          matchesSearch &&
          matchesCategory &&
          matchesLevel
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  // Total achievements
  get totalAchievements(): number {
    return this.achievements.length;
  }

  // Achievements in the current year
  get thisYearAchievements(): number {
    const currentYear = new Date().getFullYear();

    return this.achievements.filter(
      achievement =>
        new Date(achievement.date + 'T00:00:00').getFullYear() === currentYear
    ).length;
  }

  // Achievements in the current month
  get thisMonthAchievements(): number {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();

    return this.achievements.filter(achievement => {
      const achievementDate = new Date(
        achievement.date + 'T00:00:00'
      );

      return (
        achievementDate.getMonth() === currentMonth &&
        achievementDate.getFullYear() === currentYear
      );
    }).length;
  }

  // Major achievements
  get majorAchievements(): number {
    return this.achievements.filter(
      achievement =>
        achievement.level === 'Major Achievement' ||
        achievement.level === 'Life-Changing'
    ).length;
  }

  // Count achievements by category
 
get categoryCount(): string[] {
  return [
    ...new Set(
      this.achievements.map(item => item.category)
    )
  ];
}


  // Open add-achievement form
  openAddForm(): void {
    this.editingId = null;
    this.newAchievement = this.emptyAchievement();
    this.showForm = true;
  }

  // Edit achievement
  editAchievement(achievement: Achievement): void {
    this.editingId = achievement.id;

    this.newAchievement = {
      ...achievement
    };

    this.showForm = true;
  }

  // Save new or edited achievement
  saveAchievement(): void {
    if (!this.newAchievement.title.trim()) {
      alert('Please enter an achievement title.');
      return;
    }

    if (!this.newAchievement.date) {
      alert('Please select an achievement date.');
      return;
    }

    if (this.editingId !== null) {
      const index = this.achievements.findIndex(
        achievement => achievement.id === this.editingId
      );

      if (index !== -1) {
        this.achievements[index] = {
          ...this.newAchievement,
          id: this.editingId
        };
      }
    } else {
      const achievement: Achievement = {
        ...this.newAchievement,
        id: Date.now()
      };

      this.achievements.push(achievement);
    }

    this.saveAchievements();
    this.closeForm();
  }

  // Delete achievement
  deleteAchievement(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this achievement?'
    );

    if (!confirmed) {
      return;
    }

    this.achievements = this.achievements.filter(
      achievement => achievement.id !== id
    );

    this.saveAchievements();
  }

  // Close form
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newAchievement = this.emptyAchievement();
  }

  // Clear search and filters
  clearFilters(): void {
    this.searchText = '';
    this.selectedCategory = 'All';
    this.selectedLevel = 'All';
  }

  // Format date for display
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
}
