import { Routes } from '@angular/router';



export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard')
        .then(m => m.Dashboard)
  },
  {
    path: 'goals',
    loadComponent: () =>
      import('./features/goals/goals')
        .then(m => m.Goals)
  },
  {
    path: 'finance',
    loadComponent: () =>
      import('./features/finance/finance')
        .then(m => m.Finance)
  },
  {
  path: 'habits',
  loadComponent: () =>
    import('./features/habits/habits')
      .then(m => m.Habits)
},
{
  path: 'daily-tasks',
  loadComponent: () =>
    import('./features/daily-tasks/daily-tasks')
      .then(m => m.DailyTasks)
},
{
  path: 'career',
  loadComponent: () =>
    import('./features/career/career')
      .then(m => m.Career)
},
{
  path: 'health',
  loadComponent: () =>
    import('./features/health/health')
      .then(m => m.Health)
},
{
  path: 'journal',
  loadComponent: () =>
    import('./features/journal/journal')
      .then(m => m.Journal)
},
{
  path: 'reviews',
  loadComponent: () =>
    import('./features/reviews/reviews')
      .then(m => m.Reviews)
},
{
  path: 'achievements',
  loadComponent: () =>
    import('./features/achievements/achievements')
      .then(m => m.Achievements)
},
{
  path: 'reports',
  loadComponent: () =>
    import('./features/reports/reports')
      .then(m => m.Reports)
},
{
  path: 'notifications',
  loadComponent: () =>
    import('./features/notifications/notifications')
      .then(m => m.Notifications)
},
{
  path: 'settings',
  loadComponent: () =>
    import('./features/settings/settings')
      .then(m => m.Settings)
},
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];