import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Threat, Vulnerability, Control } from '../../types';

@Component({
  selector: 'app-catalogs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './catalogs.component.html'
})
export class CatalogsComponent implements OnInit {
  threatForm: FormGroup;
  vulnerabilityForm: FormGroup;
  controlForm: FormGroup;

  threats: Threat[] = [];
  vulnerabilities: Vulnerability[] = [];
  controls: Control[] = [];
  successMessage = '';
  lastError = '';

  constructor(private fb: FormBuilder, private api: ApiService) {
    this.threatForm = this.fb.group({
      nome: ['', Validators.required],
      descrizione: [''],
      categoria: ['']
    });

    this.vulnerabilityForm = this.fb.group({
      nome: ['', Validators.required],
      descrizione: [''],
      categoria: ['']
    });

    this.controlForm = this.fb.group({
      codice: ['', Validators.required],
      standard: ['ISO27001', Validators.required],
      descrizione: [''],
      categoria: ['']
    });
  }

  ngOnInit(): void {
    this.loadThreats();
    this.loadVulnerabilities();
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

  loadControls(): void {
    this.api.listControls().subscribe({
      next: res => (this.controls = res),
      error: err => this.setError(err)
    });
  }

  createThreat(): void {
    if (this.threatForm.invalid) return;
    this.api.createThreat(this.threatForm.value).subscribe({
      next: res => {
        this.threats.push(res);
        this.threatForm.reset({ nome: '', descrizione: '', categoria: '' });
        this.setSuccess('Minaccia creata');
      },
      error: err => this.setError(err)
    });
  }

  createVulnerability(): void {
    if (this.vulnerabilityForm.invalid) return;
    this.api.createVulnerability(this.vulnerabilityForm.value).subscribe({
      next: res => {
        this.vulnerabilities.push(res);
        this.vulnerabilityForm.reset({ nome: '', descrizione: '', categoria: '' });
        this.setSuccess('Vulnerabilità creata');
      },
      error: err => this.setError(err)
    });
  }

  createControl(): void {
    if (this.controlForm.invalid) return;
    this.api.createControl(this.controlForm.value).subscribe({
      next: res => {
        this.controls.push(res);
        this.controlForm.reset({ codice: '', standard: 'ISO27001', descrizione: '', categoria: '' });
        this.setSuccess('Controllo registrato');
      },
      error: err => this.setError(err)
    });
  }
}
