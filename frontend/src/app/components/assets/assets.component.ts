import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Asset, Project } from '../../types';

@Component({
  selector: 'app-assets',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './assets.component.html'
})
export class AssetsComponent implements OnInit {
  assetForm: FormGroup;
  assets: Asset[] = [];
  projects: Project[] = [];
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.assetForm = this.fb.group({
      project_id: [null, Validators.required],
      nome: ['', Validators.required],
      tipo: ['Dati'],
      descrizione: [''],
      proprietario: [''],
      criticita: [''],
      cia_profile: this.fb.group({
        livello_C: [''],
        livello_I: [''],
        livello_D: ['']
      })
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadAssets();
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
        if (res.length && !this.assetForm.value.project_id) {
          this.assetForm.patchValue({ project_id: res[0].id });
        }
      },
      error: err => this.setError(err)
    });
  }

  loadAssets(): void {
    this.api.listAssets().subscribe({
      next: res => (this.assets = res),
      error: err => this.setError(err)
    });
  }

  createAsset(): void {
    if (this.assetForm.invalid) return;
    const payload: Asset = { ...this.assetForm.value };
    this.api.createAsset(payload).subscribe({
      next: res => {
        this.assets.push(res);
        this.assetForm.reset({ project_id: payload.project_id, nome: '', tipo: 'Dati' });
        this.setSuccess('Asset creato');
      },
      error: err => this.setError(err)
    });
  }
}
