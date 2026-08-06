import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.scss'
})
export class StudentFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  studentId?: number;
  loading = false;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.buildForm();

    this.studentId = this.route.snapshot.params['id']
      ? Number(this.route.snapshot.params['id'])
      : undefined;

    this.isEditMode = !!this.studentId && this.route.snapshot.url.some(s => s.path === 'edit');

    if (this.isEditMode && this.studentId) {
      this.loading = true;
      this.studentService.getById(this.studentId).subscribe({
        next: (student) => {
          this.form.patchValue({
            ...student,
            dateOfBirth: student.dateOfBirth ? new Date(student.dateOfBirth) : null
          });
          this.loading = false;
        },
        error: () => {
          this.snackBar.open('Failed to load student', 'Close', { duration: 3000 });
          this.loading = false;
          this.router.navigate(['/students']);
        }
      });
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      firstName: ['', [Validators.required, Validators.maxLength(100)]],
      lastName: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      dateOfBirth: [null],
      major: ['', Validators.maxLength(100)]
    });
  }

  get f() {
    return this.form.controls;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const value = this.form.value;
    const student: Student = {
      ...value,
      dateOfBirth: value.dateOfBirth
        ? this.formatDate(value.dateOfBirth)
        : undefined
    };

    const request$ = this.isEditMode && this.studentId
      ? this.studentService.update(this.studentId, student)
      : this.studentService.create(student);

    request$.subscribe({
      next: (saved) => {
        this.snackBar.open(
          `Student ${this.isEditMode ? 'updated' : 'created'} successfully`,
          'Close',
          { duration: 3000 }
        );
        this.router.navigate(['/students', saved.id]);
      },
      error: (err) => {
        const msg = err?.error?.message || `Failed to ${this.isEditMode ? 'update' : 'create'} student`;
        this.snackBar.open(msg, 'Close', { duration: 5000 });
        this.saving = false;
      }
    });
  }

  onCancel(): void {
    if (this.isEditMode && this.studentId) {
      this.router.navigate(['/students', this.studentId]);
    } else {
      this.router.navigate(['/students']);
    }
  }

  private formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
