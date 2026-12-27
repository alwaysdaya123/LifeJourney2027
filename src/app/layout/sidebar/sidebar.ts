
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css'
})
export class Sidebar {

  @Output() navigationSelected = new EventEmitter<void>();

  menuItems = [
    { icon: '🏠', name: 'Dashboard', route: '/dashboard' },
    { icon: '🎯', name: 'My Goals', route: '/goals' },
    { icon: '💰', name: 'Finance', route: '/finance' },
    { icon: '🔥', name: 'Habits', route: '/habits' },
    { icon: '📅', name: 'Daily Tasks', route: '/daily-tasks' },
    { icon: '💼', name: 'Career', route: '/career' },
    { icon: '❤️', name: 'Health', route: '/health' },
    { icon: '📔', name: 'Journal', route: '/journal' },
    { icon: '📊', name: 'Reviews', route: '/reviews' },
    { icon: '🏆', name: 'Achievements', route: '/achievements' },
    { icon: '📈', name: 'Reports', route: '/reports' },
    { icon: '🔔', name: 'Notifications', route: '/notifications' },
    { icon: '⚙️', name: 'Settings', route: '/settings' }
  ];

  closeSidebar(): void {
    this.navigationSelected.emit();
  }
}
