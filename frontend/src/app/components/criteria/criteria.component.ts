import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { RiskCriteriaSet, ScaleValue, RiskMatrixCell } from '../../types';

@Component({
  selector: 'app-criteria',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './criteria.component.html'
})
export class CriteriaComponent implements OnInit {
  criteriaForm: FormGroup;
  scaleForm: FormGroup;
  matrixCellForm: FormGroup;

  criteriaSets: RiskCriteriaSet[] = [];
  scaleValues: ScaleValue[] = [];
  matrixCells: RiskMatrixCell[] = [];
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.criteriaForm = this.fb.group({
      nome: ['', Validators.required],
      descrizione: [''],
      soglia_rischio_accettabile: [null]
    });

    this.scaleForm = this.fb.group({
      criteria_set_id: [null, Validators.required],
      tipo: ['PROBABILITA', Validators.required],
      valore_numerico: [1, Validators.required],
      etichetta: ['', Validators.required],
      descrizione: ['']
    });

    this.matrixCellForm = this.fb.group({
      criteria_set_id: [null, Validators.required],
      prob_value_id: [null, Validators.required],
      imp_value_id: [null, Validators.required],
      livello_rischio: ['Basso', Validators.required],
      punteggio: [1, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCriteria();
    this.loadScaleValues();
    this.loadMatrixCells();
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
        if (res.length && !this.scaleForm.value.criteria_set_id) {
          this.scaleForm.patchValue({ criteria_set_id: res[0].id });
          this.matrixCellForm.patchValue({ criteria_set_id: res[0].id });
        }
      },
      error: err => this.setError(err)
    });
  }

  loadScaleValues(): void {
    this.api.listScaleValues().subscribe({
      next: res => (this.scaleValues = res),
      error: err => this.setError(err)
    });
  }

  loadMatrixCells(): void {
    this.api.listMatrixCells().subscribe({
      next: res => (this.matrixCells = res),
      error: err => this.setError(err)
    });
  }

  createCriteria(): void {
    if (this.criteriaForm.invalid) return;
    this.api.createCriteria(this.criteriaForm.value).subscribe({
      next: res => {
        this.criteriaSets.push(res);
        this.criteriaForm.reset({ nome: '', descrizione: '', soglia_rischio_accettabile: null });
        this.setSuccess('Criterio di rischio creato');
      },
      error: err => this.setError(err)
    });
  }

  createScaleValue(): void {
    if (this.scaleForm.invalid) return;
    this.api.createScaleValue(this.scaleForm.value).subscribe({
      next: res => {
        this.scaleValues.push(res);
        this.scaleForm.patchValue({ valore_numerico: 1, etichetta: '', descrizione: '' });
        this.setSuccess('Valore di scala creato');
      },
      error: err => this.setError(err)
    });
  }

  createMatrixCell(): void {
    if (this.matrixCellForm.invalid) return;
    this.api.createMatrixCell(this.matrixCellForm.value).subscribe({
      next: res => {
        this.matrixCells.push(res);
        this.matrixCellForm.patchValue({ livello_rischio: 'Basso', punteggio: 1 });
        this.setSuccess('Cella di matrice salvata');
      },
      error: err => this.setError(err)
    });
  }

  scaleLabel(id: number | null | undefined): string {
    const scale = this.scaleValues.find(s => s.id === id);
    return scale ? `${scale.etichetta} (${scale.valore_numerico})` : 'n/d';
  }
}
