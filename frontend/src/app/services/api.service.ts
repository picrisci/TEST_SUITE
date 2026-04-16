import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  Asset,
  Control,
  Project,
  ReportJob,
  RiskControlAssignment,
  RiskCriteriaSet,
  RiskMatrixCell,
  RiskScenario,
  RiskTreatmentPlan,
  ScaleValue,
  SoAEntry,
  Threat,
  Vulnerability
} from '../types';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  health(): Observable<{ status: string }> {
    return this.http.get<{ status: string }>(`${this.baseUrl}/health`);
  }

  listCriteria(): Observable<RiskCriteriaSet[]> {
    return this.http.get<RiskCriteriaSet[]>(`${this.baseUrl}/risk-criteria`);
  }

  createCriteria(dto: RiskCriteriaSet): Observable<RiskCriteriaSet> {
    return this.http.post<RiskCriteriaSet>(`${this.baseUrl}/risk-criteria`, dto);
  }

  listScaleValues(): Observable<ScaleValue[]> {
    return this.http.get<ScaleValue[]>(`${this.baseUrl}/scale-values`);
  }

  createScaleValue(dto: ScaleValue): Observable<ScaleValue> {
    return this.http.post<ScaleValue>(`${this.baseUrl}/scale-values`, dto);
  }

  listMatrixCells(): Observable<RiskMatrixCell[]> {
    return this.http.get<RiskMatrixCell[]>(`${this.baseUrl}/matrix-cells`);
  }

  createMatrixCell(dto: RiskMatrixCell): Observable<RiskMatrixCell> {
    return this.http.post<RiskMatrixCell>(`${this.baseUrl}/matrix-cells`, dto);
  }

  createProject(dto: Project): Observable<Project> {
    return this.http.post<Project>(`${this.baseUrl}/projects`, dto);
  }

  listProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.baseUrl}/projects`);
  }

  listAssets(): Observable<Asset[]> {
    return this.http.get<Asset[]>(`${this.baseUrl}/assets`);
  }

  createAsset(dto: Asset): Observable<Asset> {
    return this.http.post<Asset>(`${this.baseUrl}/assets`, dto);
  }

  listThreats(): Observable<Threat[]> {
    return this.http.get<Threat[]>(`${this.baseUrl}/threats`);
  }

  createThreat(dto: Threat): Observable<Threat> {
    return this.http.post<Threat>(`${this.baseUrl}/threats`, dto);
  }

  listVulnerabilities(): Observable<Vulnerability[]> {
    return this.http.get<Vulnerability[]>(`${this.baseUrl}/vulnerabilities`);
  }

  createVulnerability(dto: Vulnerability): Observable<Vulnerability> {
    return this.http.post<Vulnerability>(`${this.baseUrl}/vulnerabilities`, dto);
  }

  listControls(): Observable<Control[]> {
    return this.http.get<Control[]>(`${this.baseUrl}/controls`);
  }

  createControl(dto: Control): Observable<Control> {
    return this.http.post<Control>(`${this.baseUrl}/controls`, dto);
  }

  createRiskScenario(dto: RiskScenario): Observable<RiskScenario> {
    return this.http.post<RiskScenario>(`${this.baseUrl}/risk-scenarios`, dto);
  }

  listProjectRisks(projectId: number): Observable<RiskScenario[]> {
    return this.http.get<RiskScenario[]>(`${this.baseUrl}/projects/${projectId}/risks`);
  }

  assignControl(dto: RiskControlAssignment): Observable<RiskControlAssignment> {
    return this.http.post<RiskControlAssignment>(`${this.baseUrl}/risk-controls`, dto);
  }

  createTreatmentPlan(dto: RiskTreatmentPlan): Observable<RiskTreatmentPlan> {
    return this.http.post<RiskTreatmentPlan>(`${this.baseUrl}/treatment-plans`, dto);
  }

  createSoA(dto: SoAEntry): Observable<SoAEntry> {
    return this.http.post<SoAEntry>(`${this.baseUrl}/soa`, dto);
  }

  listProjectSoA(projectId: number): Observable<SoAEntry[]> {
    return this.http.get<SoAEntry[]>(`${this.baseUrl}/projects/${projectId}/soa`);
  }

  createReportJob(dto: ReportJob): Observable<ReportJob> {
    return this.http.post<ReportJob>(`${this.baseUrl}/reports`, dto);
  }

  listReportJobs(): Observable<ReportJob[]> {
    return this.http.get<ReportJob[]>(`${this.baseUrl}/reports`);
  }
}
