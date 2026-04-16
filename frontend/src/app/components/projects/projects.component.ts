import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Project, RiskCriteriaSet } from '../../types';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './projects.component.html'
})
export class ProjectsComponent implements OnInit {
  projectForm: FormGroup;
  projects: Project[] = [];
  criteriaSets: RiskCriteriaSet[] = [];
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.projectForm = this.fb.group({
      nome: ['', Validators.required],
      descrizione: [''],
      data_inizio: [''],
      data_fine: [''],
      stato: [''],
      criteria_set_id: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCriteria();
    this.loadProjects();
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

  loadCriteria(): void {
    this.api.listCriteria().subscribe({
      next: res => {
        this.criteriaSets = res;
        if (res.length && !this.projectForm.value.criteria_set_id) {
          this.projectForm.patchValue({ criteria_set_id: res[0].id });
        }
      },
      error: err => this.setError(err)
    });
  }

  loadProjects(): void {
    this.api.listProjects().subscribe({
      next: res => (this.projects = res),
      error: err => this.setError(err)
    });
  }

  createProject(): void {
    if (this.projectForm.invalid) return;
    this.api.createProject(this.projectForm.value).subscribe({
      next: res => {
        this.projects.push(res);
        this.projectForm.reset({ nome: '', descrizione: '', stato: '', criteria_set_id: res.criteria_set_id });
        this.setSuccess('Progetto creato');
      },
      error: err => this.setError(err)
    });
  }
}
