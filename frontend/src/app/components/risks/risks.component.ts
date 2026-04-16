import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Asset, Project, RiskScenario, ScaleValue, Threat, Vulnerability } from '../../types';

@Component({
  selector: 'app-risks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './risks.component.html'
})
export class RisksComponent implements OnInit {
  scenarioForm: FormGroup;
  projects: Project[] = [];
  assets: Asset[] = [];
  threats: Threat[] = [];
  vulnerabilities: Vulnerability[] = [];
  scaleValues: ScaleValue[] = [];
  riskScenarios: RiskScenario[] = [];
  selectedProjectId: number | null = null;
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.scenarioForm = this.fb.group({
      project_id: [null, Validators.required],
      asset_id: [null, Validators.required],
      threat_id: [null, Validators.required],
      vulnerability_id: [null, Validators.required],
      prob_inerente_id: [null, Validators.required],
      imp_inerente_id: [null, Validators.required],
      note: ['']
    });
  }

  ngOnInit(): void {
    this.loadProjects();
    this.loadAssets();
    this.loadThreats();
    this.loadVulnerabilities();
    this.loadScaleValues();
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
          if (!this.selectedProjectId) this.selectedProjectId = res[0].id || null;
          this.scenarioForm.patchValue({ project_id: this.selectedProjectId });
          this.loadRisks();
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

  loadThreats(): void {
    this.api.listThreats().subscribe({
      next: res => (this.threats = res),
      error: err => this.setError(err)
    });
  }

  loadVulnerabilities(): void {
    this.api.listVulnerabilities().subscribe({
      next: res => (this.vulnerabilities = res),
      error: err => this.setError(err)
    });
  }

  loadScaleValues(): void {
    this.api.listScaleValues().subscribe({
      next: res => (this.scaleValues = res),
      error: err => this.setError(err)
    });
  }

  loadRisks(): void {
    if (!this.selectedProjectId) return;
    this.api.listProjectRisks(this.selectedProjectId).subscribe({
      next: res => (this.riskScenarios = res),
      error: err => this.setError(err)
    });
  }

  changeProject(projectId: string): void {
    this.selectedProjectId = projectId ? Number(projectId) : null;
    this.scenarioForm.patchValue({ project_id: this.selectedProjectId });
    this.loadRisks();
  }

  createRiskScenario(): void {
    if (this.scenarioForm.invalid) return;
    this.api.createRiskScenario(this.scenarioForm.value).subscribe({
      next: res => {
        this.riskScenarios.push(res);
        this.scenarioForm.reset({ project_id: res.project_id, note: '' });
        this.setSuccess('Scenario di rischio creato');
      },
      error: err => this.setError(err)
    });
  }

  scaleLabel(id: number | null | undefined): string {
    const scale = this.scaleValues.find(s => s.id === id);
    return scale ? `${scale.etichetta} (${scale.valore_numerico})` : 'n/d';
  }

  assetsForProject(): Asset[] {
    if (!this.selectedProjectId) return [];
    return this.assets.filter(a => a.project_id === this.selectedProjectId);
  }
}
