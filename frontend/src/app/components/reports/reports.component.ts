import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Project, ReportJob } from '../../types';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reports.component.html'
})
export class ReportsComponent implements OnInit {
  reportForm: FormGroup;
  projects: Project[] = [];
  reportJobs: ReportJob[] = [];
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.reportForm = this.fb.group({
      project_id: [null, Validators.required],
      tipo_report: ['Assessment', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadReportJobs();
  }

  private setSuccess(message: string): void {
    this.successMessage = message;
    this.lastError = '';
    setTimeout(() => (this.successMessage = ''), 3000);
  }

  private setError(err: any): void {
    this.lastError = err?.detail || err?.message || 'Errore inatteso';
    this.successMessage = '';
  }

  loadProjects(): void {
    this.api.listProjects().subscribe({
      next: res => {
        this.projects = res;
        if (res.length && !this.reportForm.value.project_id) {
          this.reportForm.patchValue({ project_id: res[0].id });
        }
      },
      error: err => this.setError(err)
    });
  }

  loadReportJobs(): void {
    this.api.listReportJobs().subscribe({
      next: res => (this.reportJobs = res),
      error: err => this.setError(err)
    });
  }

  createReportJob(): void {
    if (this.reportForm.invalid) return;
    this.api.createReportJob(this.reportForm.value).subscribe({
      next: res => {
        this.reportJobs.push(res);
        this.setSuccess('Job di report creato');
      },
      error: err => this.setError(err)
    });
  }
}
