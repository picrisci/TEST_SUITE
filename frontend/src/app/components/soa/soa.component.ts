import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Control, Project, SoAEntry } from '../../types';

@Component({
  selector: 'app-soa',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './soa.component.html'
})
export class SoaComponent implements OnInit {
  soaForm: FormGroup;
  projects: Project[] = [];
  controls: Control[] = [];
  soaEntries: SoAEntry[] = [];
  selectedProjectId: number | null = null;
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.soaForm = this.fb.group({
      project_id: [null, Validators.required],
      control_id: [null, Validators.required],
      applicabile: [true],
      motivazione_inclusione: [''],
      motivazione_esclusione: [''],
      stato_implementazione: ['']
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadControls();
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
        if (res.length) {
          this.selectedProjectId = res[0].id || null;
          this.soaForm.patchValue({ project_id: this.selectedProjectId });
          this.loadSoA();
        }
      },
      error: err => this.setError(err)
    });
  }

  loadControls(): void {
    this.api.listControls().subscribe({
      next: res => (this.controls = res),
      error: err => this.setError(err)
    });
  }

  loadSoA(): void {
    if (!this.selectedProjectId) return;
    this.api.listProjectSoA(this.selectedProjectId).subscribe({
      next: res => (this.soaEntries = res),
      error: err => this.setError(err)
    });
  }

  changeProject(projectId: string): void {
    this.selectedProjectId = projectId ? Number(projectId) : null;
    this.soaForm.patchValue({ project_id: this.selectedProjectId });
    this.loadSoA();
  }

  createSoAEntry(): void {
    if (this.soaForm.invalid) return;
    this.api.createSoA(this.soaForm.value).subscribe({
      next: res => {
        this.soaEntries.push(res);
        this.soaForm.reset({ project_id: res.project_id, applicabile: true });
        this.setSuccess('Voce di SoA creata');
      },
      error: err => this.setError(err)
    });
  }
}
