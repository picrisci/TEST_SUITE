import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Control, RiskControlAssignment, RiskScenario, RiskTreatmentPlan, ScaleValue } from '../../types';

@Component({
  selector: 'app-treatment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './treatment.component.html'
})
export class TreatmentComponent implements OnInit {
  controlAssignmentForm: FormGroup;
  treatmentForm: FormGroup;
  riskScenarios: RiskScenario[] = [];
  controls: Control[] = [];
  scaleValues: ScaleValue[] = [];
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.controlAssignmentForm = this.fb.group({
      risk_scenario_id: [null, Validators.required],
      control_id: [null, Validators.required],
      stato_implementazione: ['pianificato'],
      efficacia_attesa: [null],
      note: ['']
    });

    this.treatmentForm = this.fb.group({
      risk_scenario_id: [null, Validators.required],
      strategia: ['MITIGATE', Validators.required],
      responsabile: [''],
      scadenza: [''],
      stato: ['pianificato'],
      prob_residua_id: [null],
      imp_residua_id: [null]
    });
  }

  ngOnInit(): void {
    this.loadRiskScenarios();
    this.loadControls();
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

  loadRiskScenarios(): void {
    this.api.listProjects().subscribe({
      next: projects => {
        if (!projects.length) return;
        const firstProject = projects[0];
        this.api.listProjectRisks(firstProject.id!).subscribe({
          next: res => {
            this.riskScenarios = res;
            if (res.length) {
              this.controlAssignmentForm.patchValue({ risk_scenario_id: res[0].id });
              this.treatmentForm.patchValue({ risk_scenario_id: res[0].id });
            }
          },
          error: err => this.setError(err)
        });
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

  loadScaleValues(): void {
    this.api.listScaleValues().subscribe({
      next: res => (this.scaleValues = res),
      error: err => this.setError(err)
    });
  }

  assignControl(): void {
    if (this.controlAssignmentForm.invalid) return;
    this.api.assignControl(this.controlAssignmentForm.value).subscribe({
      next: () => {
        this.controlAssignmentForm.reset({ stato_implementazione: 'pianificato' });
        this.setSuccess('Controllo associato');
      },
      error: err => this.setError(err)
    });
  }

  createTreatmentPlan(): void {
    if (this.treatmentForm.invalid) return;
    this.api.createTreatmentPlan(this.treatmentForm.value).subscribe({
      next: () => {
        this.treatmentForm.reset({ strategia: 'MITIGATE', stato: 'pianificato' });
        this.setSuccess('Piano di trattamento creato');
      },
      error: err => this.setError(err)
    });
  }

  scenarioLabel(id: number | null | undefined): string {
    const scenario = this.riskScenarios.find(r => r.id === id);
    return scenario ? `Scenario #${scenario.id}` : 'n/d';
  }

  scaleLabel(id: number | null | undefined): string {
    const scale = this.scaleValues.find(s => s.id === id);
    return scale ? `${scale.etichetta} (${scale.valore_numerico})` : 'n/d';
  }
}
