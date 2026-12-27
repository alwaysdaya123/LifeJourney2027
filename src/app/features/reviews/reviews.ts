
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';


interface Review {
  id: number;
  type: string;
  title: string;
  periodStart: string;
  periodEnd: string;
  rating: number;
  achievements: string;
  challenges: string;
  lessons: string;
  nextActions: string;
  createdAt: string;
}

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css'
})
export class Reviews {

  // Review types
  types: string[] = [
    'Daily',
    'Weekly',
    'Monthly',
    'Quarterly'
  ];

  // Search and filter
  searchText = '';
  selectedFilter = 'All';
  selectedType = 'All';

  // Form state
  showForm = false;
  editingId: number | null = null;

  // Reviews collection
  reviews: Review[] = [];

  // New review form
  newReview: Review = this.emptyReview();
reviewTypes: any;
selectType: any;

  constructor(private storageService: StorageService) {
    this.loadReviews();
  }

  // Load saved reviews
  loadReviews(): void {
    this.reviews = this.storageService.get<Review[]>(
      'reviews',
      this.reviews
    );
  }

  // Save reviews
  saveReviews(): void {
    const saved = this.storageService.save(
      'reviews',
      this.reviews
    );

    if (!saved) {
      alert('Unable to save reviews. Browser storage may be full.');
    }
  }

  // Empty review template
  emptyReview(): Review {
    return {
      id: 0,
      type: 'Daily',
      title: '',
      periodStart: new Date().toISOString().split('T')[0],
      periodEnd: new Date().toISOString().split('T')[0],
      rating: 5,
      achievements: '',
      challenges: '',
      lessons: '',
      nextActions: '',
      createdAt: new Date().toISOString()
    };
  }

  // Filtered reviews
  get filteredReviews(): Review[] {
    const search = this.searchText.trim().toLowerCase();

    return this.reviews
      .filter(review => {
        const matchesSearch =
          !search ||
          review.title.toLowerCase().includes(search) ||
          review.achievements.toLowerCase().includes(search) ||
          review.challenges.toLowerCase().includes(search) ||
          review.lessons.toLowerCase().includes(search) ||
          review.nextActions.toLowerCase().includes(search);

        const matchesType =
          this.selectedFilter === 'All' ||
          review.type === this.selectedFilter;

        const matchesSelectedType =
          this.selectedType === 'All' ||
          review.type === this.selectedType;

        return (
          matchesSearch &&
          matchesType &&
          matchesSelectedType
        );
      })
      .sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );
  }

  // Total reviews
  get totalReviews(): number {
    return this.reviews.length;
  }

  // Daily reviews
  get dailyReviews(): number {
    return this.reviews.filter(
      review => review.type === 'Daily'
    ).length;
  }

  // Weekly reviews
  get weeklyReviews(): number {
    return this.reviews.filter(
      review => review.type === 'Weekly'
    ).length;
  }

  // Monthly reviews
  get monthlyReviews(): number {
    return this.reviews.filter(
      review => review.type === 'Monthly'
    ).length;
  }

  // Quarterly reviews
  get quarterlyReviews(): number {
    return this.reviews.filter(
      review => review.type === 'Quarterly'
    ).length;
  }

  // Average review rating
  get averageRating(): number {
    if (this.reviews.length === 0) {
      return 0;
    }

    const total = this.reviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    return Number((total / this.reviews.length).toFixed(1));
  }

  // Open add-review form
  openAddForm(): void {
    this.editingId = null;
    this.newReview = this.emptyReview();
    this.showForm = true;
  }

  // Edit review
  editReview(review: Review): void {
    this.editingId = review.id;

    this.newReview = {
      ...review
    };

    this.showForm = true;
  }

  // Save new or edited review
  saveReview(): void {
    if (!this.newReview.title.trim()) {
      alert('Please enter a review title.');
      return;
    }

    if (!this.newReview.periodStart || !this.newReview.periodEnd) {
      alert('Please select the review period.');
      return;
    }

    if (this.newReview.periodStart > this.newReview.periodEnd) {
      alert('Review start date cannot be after the end date.');
      return;
    }

    if (
      this.newReview.rating < 1 ||
      this.newReview.rating > 10
    ) {
      alert('Rating must be between 1 and 10.');
      return;
    }

    if (this.editingId !== null) {
      const index = this.reviews.findIndex(
        review => review.id === this.editingId
      );

      if (index !== -1) {
        this.reviews[index] = {
          ...this.newReview,
          id: this.editingId
        };
      }
    } else {
      const review: Review = {
        ...this.newReview,
        id: Date.now(),
        createdAt: new Date().toISOString()
      };

      this.reviews.push(review);
    }

    this.saveReviews();
    this.closeForm();
  }

  // Delete review
  deleteReview(id: number): void {
    const confirmed = confirm(
      'Are you sure you want to delete this review?'
    );

    if (!confirmed) {
      return;
    }

    this.reviews = this.reviews.filter(
      review => review.id !== id
    );

    this.saveReviews();
  }

  // Close review form
  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.newReview = this.emptyReview();
  }

  // Clear search and filters
  clearFilters(): void {
    this.searchText = '';
    this.selectedFilter = 'All';
    this.selectedType = 'All';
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
}
