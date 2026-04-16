from datetime import date, datetime
from decimal import Decimal
from typing import List, Optional

from pydantic import BaseModel, Field

from .models import ReportType, ScaleType, TreatmentStrategy


class PermissionBase(BaseModel):
    codice_funzione: str


class PermissionRead(PermissionBase):
    id: int

    class Config:
        orm_mode = True


class RoleBase(BaseModel):
    nome: str
    descrizione: Optional[str] = None


class RoleRead(RoleBase):
    id: int
    permissions: List[PermissionRead] = []

    class Config:
        orm_mode = True


class RiskCriteriaSetBase(BaseModel):
    nome: str
    descrizione: Optional[str] = None
    soglia_rischio_accettabile: Optional[Decimal] = Field(default=None, description="Soglia accettabile")


class RiskCriteriaSetCreate(RiskCriteriaSetBase):
    pass


class RiskCriteriaSetRead(RiskCriteriaSetBase):
    id: int
    scale_values: List["ScaleValueRead"] = []
    matrix_cells: List["RiskMatrixCellRead"] = []

    class Config:
        orm_mode = True


class ScaleValueBase(BaseModel):
    tipo: ScaleType
    valore_numerico: Decimal
    etichetta: str
    descrizione: Optional[str] = None


class ScaleValueCreate(ScaleValueBase):
    criteria_set_id: int


class ScaleValueRead(ScaleValueBase):
    id: int

    class Config:
        orm_mode = True


class RiskMatrixCellBase(BaseModel):
    prob_value_id: int
    imp_value_id: int
    livello_rischio: str
    punteggio: Decimal


class RiskMatrixCellCreate(RiskMatrixCellBase):
    criteria_set_id: int


class RiskMatrixCellRead(RiskMatrixCellBase):
    id: int

    class Config:
        orm_mode = True


class ProjectBase(BaseModel):
    nome: str
    descrizione: Optional[str] = None
    data_inizio: Optional[date] = None
    data_fine: Optional[date] = None
    stato: Optional[str] = "draft"
    criteria_set_id: int


class ProjectCreate(ProjectBase):
    pass


class ProjectRead(ProjectBase):
    id: int

    class Config:
        orm_mode = True


class AssetCIAProfileBase(BaseModel):
    livello_C: str
    livello_I: str
    livello_D: str


class AssetCIAProfileCreate(AssetCIAProfileBase):
    pass


class AssetBase(BaseModel):
    project_id: int
    nome: str
    tipo: str
    descrizione: Optional[str] = None
    proprietario: Optional[str] = None
    criticita: Optional[str] = None


class AssetCreate(AssetBase):
    cia_profile: Optional[AssetCIAProfileCreate] = None


class AssetRead(AssetBase):
    id: int
    cia_profile: Optional[AssetCIAProfileBase] = None

    class Config:
        orm_mode = True


class ThreatBase(BaseModel):
    nome: str
    descrizione: Optional[str] = None
    categoria: Optional[str] = None


class ThreatCreate(ThreatBase):
    pass


class ThreatRead(ThreatBase):
    id: int

    class Config:
        orm_mode = True


class VulnerabilityBase(BaseModel):
    nome: str
    descrizione: Optional[str] = None
    categoria: Optional[str] = None


class VulnerabilityCreate(VulnerabilityBase):
    pass


class VulnerabilityRead(VulnerabilityBase):
    id: int

    class Config:
        orm_mode = True


class ControlBase(BaseModel):
    codice: str
    standard: str
    descrizione: Optional[str] = None
    categoria: Optional[str] = None


class ControlCreate(ControlBase):
    pass


class ControlRead(ControlBase):
    id: int

    class Config:
        orm_mode = True


class RiskScenarioBase(BaseModel):
    project_id: int
    asset_id: int
    threat_id: int
    vulnerability_id: int
    prob_inerente_id: int
    imp_inerente_id: int
    note: Optional[str] = None


class RiskScenarioCreate(RiskScenarioBase):
    pass


class RiskScenarioRead(RiskScenarioBase):
    id: int
    punteggio_rischio_inerente: Optional[Decimal] = None
    livello_rischio_inerente: Optional[str] = None

    class Config:
        orm_mode = True


class RiskControlAssignmentBase(BaseModel):
    risk_scenario_id: int
    control_id: int
    stato_implementazione: Optional[str] = "pianificato"
    efficacia_attesa: Optional[Decimal] = None
    note: Optional[str] = None


class RiskControlAssignmentCreate(RiskControlAssignmentBase):
    pass


class RiskControlAssignmentRead(RiskControlAssignmentBase):
    id: int
    control: ControlRead

    class Config:
        orm_mode = True


class RiskTreatmentPlanBase(BaseModel):
    risk_scenario_id: int
    strategia: TreatmentStrategy
    responsabile: Optional[str] = None
    scadenza: Optional[date] = None
    stato: Optional[str] = "pianificato"
    prob_residua_id: Optional[int] = None
    imp_residua_id: Optional[int] = None


class RiskTreatmentPlanCreate(RiskTreatmentPlanBase):
    pass


class RiskTreatmentPlanRead(RiskTreatmentPlanBase):
    id: int
    punteggio_rischio_residuo: Optional[Decimal] = None
    livello_rischio_residuo: Optional[str] = None

    class Config:
        orm_mode = True


class SoAEntryBase(BaseModel):
    project_id: int
    control_id: int
    applicabile: bool = True
    motivazione_inclusione: Optional[str] = None
    motivazione_esclusione: Optional[str] = None
    stato_implementazione: Optional[str] = None


class SoAEntryCreate(SoAEntryBase):
    pass


class SoAEntryRead(SoAEntryBase):
    id: int

    class Config:
        orm_mode = True


class ReportJobBase(BaseModel):
    project_id: int
    tipo_report: ReportType


class ReportJobCreate(ReportJobBase):
    pass


class ReportJobRead(ReportJobBase):
    id: int
    stato: str
    data_avvio: datetime
    data_fine: Optional[datetime] = None
    percorso_file: Optional[str] = None

    class Config:
        orm_mode = True


RiskCriteriaSetRead.update_forward_refs()
ScaleValueRead.update_forward_refs()
RiskMatrixCellRead.update_forward_refs()
