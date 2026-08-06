import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'students',
    pathMatch: 'full'
  },
  {
    path: 'students',
    loadComponent: () =>
      import('./components/student-list/student-list.component').then(
        (m) => m.StudentListComponent
      )
  },
  {
    path: 'students/new',
    loadComponent: () =>
      import('./components/student-form/student-form.component').then(
        (m) => m.StudentFormComponent
      )
  },
  {
    path: 'students/:id',
    loadComponent: () =>
      import('./components/student-detail/student-detail.component').then(
        (m) => m.StudentDetailComponent
      )
  },
  {
    path: 'students/:id/edit',
    loadComponent: () =>
      import('./components/student-form/student-form.component').then(
        (m) => m.StudentFormComponent
      )
  }
];
