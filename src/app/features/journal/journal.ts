
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';


interface JournalEntry {
  id: number;
  title: string;
  content: string;
  date: string;
  mood: string;
  category: string;
  tags: string[];
}

@Component({
  selector: 'app-journal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './journal.html',
  styleUrl: './journal.css'
})
export class Journal {

  // Form properties
  showForm = false;
  editingId: number | null = null;

  // Search and filter properties
  searchText = '';
  selectedCategory = 'All';
  selectedMood = 'All';

  // Journal categories
  categories: string[] = [
    'Personal',
    'Career',
    'Health',
    'Family',
    'Friends',
    'Travel',
    'Learning',
    'Achievements',
    'Other'
  ];

  // Available moods
  moods: string[] = [
    '😊 Happy',
    '😌 Calm',
    '💪 Motivated',
    '🤩 Excited',
    '😐 Neutral',
    '😔 Sad',
    '😣 Stressed',
    '😴 Tired'
  ];

  // Journal entries
  entries: JournalEntry[] = [];

  // New journal entry
  newEntry: JournalEntry = this.emptyEntry();

  constructor(private storageService: StorageService) {
    this.loadEntries();
  }

  // Today's date
  get today(): string {
    return new Date().toISOString().split('T')[0];
  }

  // Load entries from browser storage
  loadEntries(): void {
    this.entries = this.storageService.get<JournalEntry[]>(
      'journal_entries',
      this.entries
    );
  }

  // Save entries to browser storage
  saveEntries(): void {
    const saved = this.storageService.save(
      'journal_entries',
      this.entries
    );

    if (!saved) {
      alert('Unable to save journal entries. Browser storage may be full.');
    }
  }

  // Filter journal entries
  get filteredEntries(): JournalEntry[] {
    const search = this.searchText.trim().toLowerCase();

    return this.entries
      .filter(entry => {
        const matchesSearch =
          !search ||
          entry.title.toLowerCase().includes(search) ||
          entry.content.toLowerCase().includes(search) ||
          entry.tags.some(tag => tag.toLowerCase().includes(search));

        const matchesCategory =
          this.selectedCategory === 'All' ||
          entry.category === this.selectedCategory;

        const matchesMood =
          this.selectedMood === 'All' ||
          entry.mood === this.selectedMood;

        return matchesSearch && matchesCategory && matchesMood;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  // Total number of entries
  get totalEntries(): number {
    return this.entries.length;
  }

  // Entries created today
  get todayEntries(): number {
    return this.entries.filter(
      entry => entry.date === this.today
    ).length;
  }

  // Entries created during the current month
  get currentMonthEntries(): number {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    return this.entries.filter(entry => {
      const entryDate = new Date(entry.date + 'T00:00:00');

      return (
        entryDate.getMonth() === currentMonth &&
        entryDate.getFullYear() === currentYear
      );
    }).length;
  }

  // Get all unique tags
  get uniqueTags(): string[] {
    return [
      ...new Set(
        this.entries.flatMap(entry => entry.tags)
      )
    ];
  }

  // Get latest journal entry
  get latestEntry(): JournalEntry | null {
    if (this.entries.length === 0) {
      return null;
    }

    return [...this.entries].sort(
      (a, b) => b.date.localeCompare(a.date)
    )[0];
  }

  // Get the most frequently selected mood
  get mostCommonMood(): string {
    if (this.entries.length === 0) {
      return 'No mood recorded';
    }

    const moodCounts: Record<string, number> = {};

    this.entries.forEach(entry => {
      moodCounts[entry.mood] =
        (moodCounts[entry.mood] || 0) + 1;
    });

    return Object.keys(moodCounts).sort(
      (a, b) => moodCounts[b] - moodCounts[a]
    )[0];
  }

  // Empty entry template
  emptyEntry(): JournalEntry {
    return {
      id: 0,
      title: '',
      content: '',
      date: this.today,
      mood: '😊 Happy',
      category: 'Personal',
      tags: []
    };
  }

  // Open add-entry form
  openAddForm(): void {
    this.editingId = null;
    this.newEntry = this.emptyEntry();
    this.showForm = true;
  }

  // Edit existing entry
  editEntry(entry: JournalEntry): void {
    this.editingId = entry.id;

    this.newEntry = {
      ...entry,
      tags: [...entry.tags]
    };

    this.showForm = true;
  }

  // Save new or edited entry
  saveEntry(): void {
    if (!this.newEntry.title.trim()) {
      alert('Please enter a journal title.');
      return;
    }

    if (!this.newEntry.content.trim()) {
      alert('Please enter your journal content.');
      return;
    }

    if (!this.newEntry.date) {
      alert('Please select a journal date.');
      return;
    }

    if (this.editingId !== null) {
      const index = this.entries.findIndex(
        entry => entry.id === this.editingId
      );

      if (index !== -1) {
        this.entries[index] = {
          ...this.newEntry,
          id: this.editingId,
          tags: [...this.newEntry.tags]
        };
      }
    } else {
      const entry: JournalEntry = {
        ...this.newEntry,
        id: Date.now(),
        tags: [...this.newEntry.tags]
      };

      this.entries.push(entry);
    }

    this.saveEntries();
    this.closeForm();
  }

  // Delete journal entry
  deleteEntry(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this journal entry?'
    );

    if (!confirmed) {
      return;
    }

    this.entries = this.entries.filter(
      entry => entry.id !== id
    );

    this.saveEntries();
  }

  // Close the form
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newEntry = this.emptyEntry();
  }

  // Clear search and filters
  clearFilters(): void {
    this.searchText = '';
    this.selectedCategory = 'All';
    this.selectedMood = 'All';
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
