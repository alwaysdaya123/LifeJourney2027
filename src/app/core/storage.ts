
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private readonly prefix = 'lifeJourney2027_';

  // Announces changes made to application data
  private dataChangedSubject = new Subject<string>();

  readonly changes$ = this.dataChangedSubject.asObservable();

  private getKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  // Save data and notify subscribers
  save<T>(key: string, data: T): boolean {
    try {
      localStorage.setItem(
        this.getKey(key),
        JSON.stringify(data)
      );

      this.dataChangedSubject.next(key);

      return true;
    } catch (error) {
      console.error('Storage save failed:', error);
      return false;
    }
  }

  // Retrieve data
  get<T>(key: string, defaultValue: T): T {
    try {
      const savedData = localStorage.getItem(
        this.getKey(key)
      );

      if (savedData === null) {
        return defaultValue;
      }

      return JSON.parse(savedData) as T;

    } catch (error) {
      console.error('Storage retrieval failed:', error);
      return defaultValue;
    }
  }

  // Check whether data exists
  exists(key: string): boolean {
    return localStorage.getItem(this.getKey(key)) !== null;
  }

  // Remove data and notify subscribers
  remove(key: string): void {
    localStorage.removeItem(this.getKey(key));
    this.dataChangedSubject.next(key);
  }

  // Clear all LifeJourney2027 data
  clearAll(): void {
    const keys = Object.keys(localStorage);

    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        localStorage.removeItem(key);
      }
    });

    this.dataChangedSubject.next('*');
  }

  // Export all application data
  exportAll(): string {
    const result: Record<string, unknown> = {};

    Object.keys(localStorage).forEach(key => {
      if (key.startsWith(this.prefix)) {
        const originalKey = key.substring(this.prefix.length);

        try {
          result[originalKey] = JSON.parse(
            localStorage.getItem(key) || 'null'
          );
        } catch {
          result[originalKey] = null;
        }
      }
    });

    return JSON.stringify(result, null, 2);
  }

  // Import application data
  importAll(jsonData: string): boolean {
    try {
      const parsedData = JSON.parse(jsonData);

      if (
        parsedData === null ||
        typeof parsedData !== 'object' ||
        Array.isArray(parsedData)
      ) {
        return false;
      }

      Object.entries(parsedData).forEach(([key, value]) => {
        if (typeof key === 'string' && key.trim()) {
          this.save(key, value);
        }
      });

      this.dataChangedSubject.next('*');

      return true;

    } catch (error) {
      console.error('Data import failed:', error);
      return false;
    }
  }
}
