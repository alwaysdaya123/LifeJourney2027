import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StorageService } from '../../core/storage';

interface WeightRecord {
  id: number;
  weight: number;
  date: string;
  note: string;
}

interface ExerciseRecord {
  id: number;
  activity: string;
  duration: number;
  calories: number;
  date: string;
  note: string;
}

@Component({
  selector: 'app-health',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './health.html',
  styleUrl: './health.css'
})
export class Health {

  activeTab = 'overview';

  showWeightForm = false;
  showExerciseForm = false;
  showGoalForm = false;

  waterTarget = 2500;
  waterIntake = 0;

  targetWeight: number | null = null;
targetDate: string | null = '';


  weightRecords: WeightRecord[] = [];

  exerciseRecords: ExerciseRecord[] = [];

  newWeight: WeightRecord = this.emptyWeight();

  newExercise: ExerciseRecord = this.emptyExercise();

  activities = [
    'Walking',
    'Running',
    'Cycling',
    'Gym Workout',
    'Yoga',
    'Swimming',
    'Other'
  ];
  constructor(private storageService: StorageService) {
  this.loadHealthData();
}

loadHealthData(): void {
  this.weightRecords = this.storageService.get<WeightRecord[]>(
    'health_weightRecords',
    this.weightRecords
  );

  this.exerciseRecords = this.storageService.get<ExerciseRecord[]>(
    'health_exerciseRecords',
    this.exerciseRecords
  );

  this.waterTarget = this.storageService.get<number>(
    'health_waterTarget',
    this.waterTarget
  );

  this.targetWeight = this.storageService.get<number | null>(
    'health_targetWeight',
    this.targetWeight
  );

  this.targetDate = this.storageService.get<string | null>(
    'health_targetDate',
    this.targetDate
  );

  const savedWaterDate = this.storageService.get<string>(
    'health_waterIntakeDate',
    ''
  );

  const today = this.getTodayKey();

  if (savedWaterDate === today) {
    this.waterIntake = this.storageService.get<number>(
      'health_waterIntake',
      0
    );
  } else {
    this.waterIntake = 0;
    this.storageService.save('health_waterIntake', 0);
    this.storageService.save('health_waterIntakeDate', today);
  }
}

saveHealthData(): void {
  const results = [
    this.storageService.save('health_weightRecords', this.weightRecords),
    this.storageService.save('health_exerciseRecords', this.exerciseRecords),
    this.storageService.save('health_waterTarget', this.waterTarget),
    this.storageService.save('health_waterIntake', this.waterIntake),
    this.storageService.save('health_waterIntakeDate', this.getTodayKey()),
    this.storageService.save('health_targetWeight', this.targetWeight),
    this.storageService.save('health_targetDate', this.targetDate)
  ];

  if (results.some(result => !result)) {
    alert('Unable to save some health data. Browser storage may be full.');
  }
}

  get today(): string {
    return this.getTodayKey();
  }

  get latestWeight(): number | null {
    if (this.weightRecords.length === 0) return null;

    return [...this.weightRecords]
      .sort((a, b) => b.date.localeCompare(a.date))[0].weight;
  }

  get previousWeight(): number | null {
    const sorted = [...this.weightRecords]
      .sort((a, b) => b.date.localeCompare(a.date));

    return sorted.length > 1 ? sorted[1].weight : null;
  }

  get weightChange(): number | null {
    if (this.latestWeight === null || this.previousWeight === null) {
      return null;
    }

    return Number((this.latestWeight - this.previousWeight).toFixed(1));
  }

  get waterPercentage(): number {
    if (this.waterTarget <= 0) return 0;

    return Math.min(
      100,
      Math.round((this.waterIntake / this.waterTarget) * 100)
    );
  }

  get todayExercises(): ExerciseRecord[] {
    return this.exerciseRecords.filter(
      record => record.date === this.today
    );
  }

  get todayExerciseMinutes(): number {
    return this.todayExercises.reduce(
      (total, record) => total + record.duration,
      0
    );
  }

  get todayCalories(): number {
    return this.todayExercises.reduce(
      (total, record) => total + record.calories,
      0
    );
  }

  get totalExerciseSessions(): number {
    return this.exerciseRecords.length;
  }

  get latestWeightRecords(): WeightRecord[] {
    return [...this.weightRecords]
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  get latestExerciseRecords(): ExerciseRecord[] {
    return [...this.exerciseRecords]
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  get weightProgress(): number | null {
    if (
      this.latestWeight === null ||
      this.targetWeight === null ||
      !Number.isFinite(this.targetWeight) ||
      this.targetWeight <= 0
    ) {
      return null;
    }

    const firstWeight = this.weightRecords
      .reduce((oldest, record) => {
        return record.date < oldest.date ? record : oldest;
      }, this.weightRecords[0]);

    const startingWeight = firstWeight.weight;

    if (startingWeight === this.targetWeight) return 100;

    const totalChange = startingWeight - this.targetWeight;
    const achievedChange = startingWeight - this.latestWeight;

    return Math.max(
      0,
      Math.min(100, Math.round((achievedChange / totalChange) * 100))
    );
  }

  getTodayKey(): string {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  emptyWeight(): WeightRecord {
    return {
      id: 0,
      weight: 0,
      date: this.getTodayKey(),
      note: ''
    };
  }

  emptyExercise(): ExerciseRecord {
    return {
      id: 0,
      activity: 'Walking',
      duration: 30,
      calories: 0,
      date: this.getTodayKey(),
      note: ''
    };
  }

  setTab(tab: string): void {
    this.activeTab = tab;
  }

  // WEIGHT TRACKER

  openWeightForm(): void {
    this.newWeight = this.emptyWeight();
    this.showWeightForm = true;
  }

  saveWeight(): void {
    if (
      !Number.isFinite(this.newWeight.weight) ||
      this.newWeight.weight <= 0 ||
      !this.newWeight.date
    ) {
      alert('Enter a valid weight and date.');
      return;
    }

    this.weightRecords.unshift({
      ...this.newWeight,
      id: Date.now()
    });
this.saveHealthData();
    this.showWeightForm = false;
    this.newWeight = this.emptyWeight();
  }

  deleteWeight(id: number): void {
    if (confirm('Delete this weight record?')) {
      this.weightRecords = this.weightRecords.filter(
        record => record.id !== id
      );
    }
    this.saveHealthData();
  }

  // FITNESS GOALS

  openGoalForm(): void {
    this.showGoalForm = true;
  }

  saveGoal(): void {
    if (
      this.targetWeight !== null &&
      (!Number.isFinite(this.targetWeight) || this.targetWeight <= 0)
    ) {
      alert('Enter a valid target weight.');
      return;
    }

    if (
      this.targetDate &&
      this.targetDate < this.today
    ) {
      alert('Target date cannot be in the past.');
      return;
    }
    this.saveHealthData();

    this.showGoalForm = false;
  }

  // WATER TRACKER

  addWater(amount: number): void {
    if (amount <= 0) return;

    this.waterIntake += amount;
    this.saveHealthData();
  }

  resetWater(): void {
    if (confirm('Reset today’s water intake?')) {
      this.waterIntake = 0;
    }
    this.saveHealthData();
  }

  saveWaterTarget(): void {
    if (
      !Number.isFinite(this.waterTarget) ||
      this.waterTarget <= 0
    ) {
      alert('Enter a valid water target.');
      return;
    }
    this.saveHealthData();
  }

  // EXERCISE TRACKER

  openExerciseForm(): void {
    this.newExercise = this.emptyExercise();
    this.showExerciseForm = true;
  }

  saveExercise(): void {
    if (
      !this.newExercise.activity ||
      !Number.isFinite(this.newExercise.duration) ||
      this.newExercise.duration <= 0 ||
      !Number.isFinite(this.newExercise.calories) ||
      this.newExercise.calories < 0 ||
      !this.newExercise.date
    ) {
      alert('Enter valid exercise details.');
      return;
    }

    this.exerciseRecords.unshift({
      ...this.newExercise,
      id: Date.now()
    });
this.saveHealthData();
    this.showExerciseForm = false;
    this.newExercise = this.emptyExercise();
  }

  deleteExercise(id: number): void {
    if (confirm('Delete this exercise record?')) {
      this.exerciseRecords = this.exerciseRecords.filter(
        record => record.id !== id
      );
    }
    this.saveHealthData();
  }
}