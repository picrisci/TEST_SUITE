export interface RiskCriteriaSet {
  id?: number;
  nome: string;
  descrizione?: string | null;
  soglia_rischio_accettabile?: number | null;
}

export interface ScaleValue {
  id?: number;
  criteria_set_id: number;
  tipo: 'PROBABILITA' | 'IMPATTO';
  valore_numerico: number;
  etichetta: string;
  descrizione?: string | null;
}

export interface RiskMatrixCell {
  id?: number;
  criteria_set_id: number;
  prob_value_id: number;
  imp_value_id: number;
  livello_rischio: string;
  punteggio: number;
}

export interface Project {
  id?: number;
  nome: string;
  descrizione?: string | null;
  data_inizio?: string | null;
  data_fine?: string | null;
  stato?: string | null;
  criteria_set_id: number;
}

export interface AssetCIAProfile {
  livello_C?: string | null;
  livello_I?: string | null;
  livello_D?: string | null;
}

export interface Asset {
  id?: number;
  project_id: number;
  nome: string;
  tipo?: string | null;
  descrizione?: string | null;
  proprietario?: string | null;
  criticita?: string | null;
  cia_profile?: AssetCIAProfile;
}

export interface Threat {
  id?: number;
  nome: string;
  descrizione?: string | null;
  categoria?: string | null;
}

export interface Vulnerability {
  id?: number;
  nome: string;
  descrizione?: string | null;
  categoria?: string | null;
}

export interface Control {
  id?: number;
  codice: string;
  standard: string;
  descrizione?: string | null;
  categoria?: string | null;
}

export interface RiskScenario {
  id?: number;
  project_id: number;
  asset_id: number;
  threat_id: number;
  vulnerability_id: number;
  prob_inerente_id: number;
  imp_inerente_id: number;
  note?: string | null;
  punteggio_rischio_inerente?: number;
  livello_rischio_inerente?: string | null;
}

export interface RiskControlAssignment {
  id?: number;
  risk_scenario_id: number;
  control_id: number;
  stato_implementazione?: string | null;
  efficacia_attesa?: number | null;
  note?: string | null;
}

export type TreatmentStrategy = 'MITIGATE' | 'ACCEPT' | 'TRANSFER' | 'AVOID';

export interface RiskTreatmentPlan {
  id?: number;
  risk_scenario_id: number;
  strategia: TreatmentStrategy;
  responsabile?: string | null;
  scadenza?: string | null;
  stato?: string | null;
  prob_residua_id?: number | null;
  imp_residua_id?: number | null;
  punteggio_rischio_residuo?: number | null;
  livello_rischio_residuo?: string | null;
}

export interface SoAEntry {
  id?: number;
  project_id: number;
  control_id: number;
  applicabile: boolean;
  motivazione_inclusione?: string | null;
  motivazione_esclusione?: string | null;
  stato_implementazione?: string | null;
}

export interface ReportJob {
  id?: number;
  project_id: number;
  tipo_report: 'Assessment' | 'SoA' | 'Completo';
  stato?: string | null;
  data_avvio?: string | null;
  data_fine?: string | null;
  percorso_file?: string | null;
}
