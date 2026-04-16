from datetime import date, datetime
from enum import Enum

from sqlalchemy import (
    Boolean,
    Column,
    Date,
    DateTime,
    Enum as SqlEnum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from .database import Base


class ScaleType(str, Enum):
    PROBABILITA = "PROBABILITA"
    IMPATTO = "IMPATTO"


class TreatmentStrategy(str, Enum):
    MITIGATE = "MITIGATE"
    ACCEPT = "ACCEPT"
    TRANSFER = "TRANSFER"
    AVOID = "AVOID"


class ReportType(str, Enum):
    ASSESSMENT = "Assessment"
    SOA = "SoA"
    COMPLETE = "Completo"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, nullable=False)
    email = Column(String, unique=True, nullable=False)
    hash_password = Column(String, nullable=False)
    mfa_enabled = Column(Boolean, default=False)
    mfa_secret = Column(String, nullable=True)
    stato = Column(String, default="active")

    roles = relationship("UserRole", back_populates="user", cascade="all, delete-orphan")


class Role(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, unique=True, nullable=False)
    descrizione = Column(Text)

    permissions = relationship("RolePermission", back_populates="role", cascade="all, delete-orphan")


class Permission(Base):
    __tablename__ = "permissions"

    id = Column(Integer, primary_key=True, index=True)
    codice_funzione = Column(String, unique=True, nullable=False)


class RolePermission(Base):
    __tablename__ = "role_permissions"

    id = Column(Integer, primary_key=True)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    permission_id = Column(Integer, ForeignKey("permissions.id"), nullable=False)

    role = relationship("Role", back_populates="permissions")
    permission = relationship("Permission")

    __table_args__ = (UniqueConstraint("role_id", "permission_id", name="uq_role_permission"),)


class UserRole(Base):
    __tablename__ = "user_roles"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)

    user = relationship("User", back_populates="roles")
    role = relationship("Role")

    __table_args__ = (UniqueConstraint("user_id", "role_id", name="uq_user_role"),)


class RiskCriteriaSet(Base):
    __tablename__ = "risk_criteria_sets"

    id = Column(Integer, primary_key=True)
    nome = Column(String, nullable=False)
    descrizione = Column(Text)
    soglia_rischio_accettabile = Column(Numeric(10, 2), nullable=True)

    scale_values = relationship(
        "ScaleValue", back_populates="criteria_set", cascade="all, delete-orphan"
    )
    matrix_cells = relationship(
        "RiskMatrixCell", back_populates="criteria_set", cascade="all, delete-orphan"
    )


class ScaleValue(Base):
    __tablename__ = "scale_values"

    id = Column(Integer, primary_key=True)
    criteria_set_id = Column(Integer, ForeignKey("risk_criteria_sets.id"), nullable=False)
    tipo = Column(SqlEnum(ScaleType), nullable=False)
    valore_numerico = Column(Numeric(10, 2), nullable=False)
    etichetta = Column(String, nullable=False)
    descrizione = Column(Text)

    criteria_set = relationship("RiskCriteriaSet", back_populates="scale_values")


class RiskMatrixCell(Base):
    __tablename__ = "risk_matrix_cells"

    id = Column(Integer, primary_key=True)
    criteria_set_id = Column(Integer, ForeignKey("risk_criteria_sets.id"), nullable=False)
    prob_value_id = Column(Integer, ForeignKey("scale_values.id"), nullable=False)
    imp_value_id = Column(Integer, ForeignKey("scale_values.id"), nullable=False)
    livello_rischio = Column(String, nullable=False)
    punteggio = Column(Numeric(10, 2), nullable=False)

    criteria_set = relationship("RiskCriteriaSet", back_populates="matrix_cells")
    prob_value = relationship("ScaleValue", foreign_keys=[prob_value_id])
    imp_value = relationship("ScaleValue", foreign_keys=[imp_value_id])

    __table_args__ = (
        UniqueConstraint("criteria_set_id", "prob_value_id", "imp_value_id", name="uq_matrix_cell"),
    )


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True)
    nome = Column(String, nullable=False)
    descrizione = Column(Text)
    data_inizio = Column(Date, nullable=True)
    data_fine = Column(Date, nullable=True)
    stato = Column(String, default="draft")
    criteria_set_id = Column(Integer, ForeignKey("risk_criteria_sets.id"), nullable=False)

    criteria_set = relationship("RiskCriteriaSet")
    risk_owners = relationship("ProjectRiskOwner", back_populates="project", cascade="all, delete-orphan")
    assets = relationship("Asset", back_populates="project")
    scenarios = relationship("RiskScenario", back_populates="project")


class RiskOwner(Base):
    __tablename__ = "risk_owners"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    note = Column(Text)


class ProjectRiskOwner(Base):
    __tablename__ = "project_risk_owners"

    project_id = Column(Integer, ForeignKey("projects.id"), primary_key=True)
    risk_owner_id = Column(Integer, ForeignKey("risk_owners.id"), primary_key=True)

    project = relationship("Project", back_populates="risk_owners")
    risk_owner = relationship("RiskOwner")


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    nome = Column(String, nullable=False)
    tipo = Column(String, nullable=False)
    descrizione = Column(Text)
    proprietario = Column(String)
    criticita = Column(String)

    project = relationship("Project", back_populates="assets")
    cia_profile = relationship("AssetCIAProfile", back_populates="asset", uselist=False, cascade="all, delete-orphan")


class AssetCIAProfile(Base):
    __tablename__ = "asset_cia_profiles"

    asset_id = Column(Integer, ForeignKey("assets.id"), primary_key=True)
    livello_C = Column(String, nullable=False)
    livello_I = Column(String, nullable=False)
    livello_D = Column(String, nullable=False)

    asset = relationship("Asset", back_populates="cia_profile")


class Threat(Base):
    __tablename__ = "threats"

    id = Column(Integer, primary_key=True)
    nome = Column(String, nullable=False)
    descrizione = Column(Text)
    categoria = Column(String)


class Vulnerability(Base):
    __tablename__ = "vulnerabilities"

    id = Column(Integer, primary_key=True)
    nome = Column(String, nullable=False)
    descrizione = Column(Text)
    categoria = Column(String)


class Control(Base):
    __tablename__ = "controls"

    id = Column(Integer, primary_key=True)
    codice = Column(String, nullable=False)
    standard = Column(String, nullable=False)
    descrizione = Column(Text)
    categoria = Column(String)


class RiskScenario(Base):
    __tablename__ = "risk_scenarios"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    asset_id = Column(Integer, ForeignKey("assets.id"), nullable=False)
    threat_id = Column(Integer, ForeignKey("threats.id"), nullable=False)
    vulnerability_id = Column(Integer, ForeignKey("vulnerabilities.id"), nullable=False)
    prob_inerente_id = Column(Integer, ForeignKey("scale_values.id"), nullable=False)
    imp_inerente_id = Column(Integer, ForeignKey("scale_values.id"), nullable=False)
    punteggio_rischio_inerente = Column(Numeric(10, 2), nullable=True)
    livello_rischio_inerente = Column(String, nullable=True)
    note = Column(Text)

    project = relationship("Project", back_populates="scenarios")
    asset = relationship("Asset")
    threat = relationship("Threat")
    vulnerability = relationship("Vulnerability")
    prob_inerente = relationship("ScaleValue", foreign_keys=[prob_inerente_id])
    imp_inerente = relationship("ScaleValue", foreign_keys=[imp_inerente_id])
    controls = relationship("RiskControlAssignment", back_populates="risk_scenario", cascade="all, delete-orphan")
    treatment_plan = relationship(
        "RiskTreatmentPlan", back_populates="risk_scenario", uselist=False, cascade="all, delete-orphan"
    )


class RiskControlAssignment(Base):
    __tablename__ = "risk_control_assignments"

    id = Column(Integer, primary_key=True)
    risk_scenario_id = Column(Integer, ForeignKey("risk_scenarios.id"), nullable=False)
    control_id = Column(Integer, ForeignKey("controls.id"), nullable=False)
    stato_implementazione = Column(String, default="pianificato")
    efficacia_attesa = Column(Numeric(10, 2), nullable=True)
    note = Column(Text)

    risk_scenario = relationship("RiskScenario", back_populates="controls")
    control = relationship("Control")


class RiskTreatmentPlan(Base):
    __tablename__ = "risk_treatment_plans"

    id = Column(Integer, primary_key=True)
    risk_scenario_id = Column(Integer, ForeignKey("risk_scenarios.id"), nullable=False)
    strategia = Column(SqlEnum(TreatmentStrategy), nullable=False)
    responsabile = Column(String, nullable=True)
    scadenza = Column(Date, nullable=True)
    stato = Column(String, default="pianificato")
    prob_residua_id = Column(Integer, ForeignKey("scale_values.id"), nullable=True)
    imp_residua_id = Column(Integer, ForeignKey("scale_values.id"), nullable=True)
    punteggio_rischio_residuo = Column(Numeric(10, 2), nullable=True)
    livello_rischio_residuo = Column(String, nullable=True)

    risk_scenario = relationship("RiskScenario", back_populates="treatment_plan")
    prob_residua = relationship("ScaleValue", foreign_keys=[prob_residua_id])
    imp_residua = relationship("ScaleValue", foreign_keys=[imp_residua_id])


class RiskAssessmentRevision(Base):
    __tablename__ = "risk_assessment_revisions"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    data_revisione = Column(Date, nullable=False)
    revisore = Column(String, nullable=False)
    descrizione = Column(Text)
    versione = Column(String, nullable=False)

    project = relationship("Project")


class SoAEntry(Base):
    __tablename__ = "soa_entries"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    control_id = Column(Integer, ForeignKey("controls.id"), nullable=False)
    applicabile = Column(Boolean, default=True)
    motivazione_inclusione = Column(Text)
    motivazione_esclusione = Column(Text)
    stato_implementazione = Column(String)

    project = relationship("Project")
    control = relationship("Control")


class ReportGenerationJob(Base):
    __tablename__ = "report_generation_jobs"

    id = Column(Integer, primary_key=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    tipo_report = Column(SqlEnum(ReportType), nullable=False)
    stato = Column(String, default="pending")
    data_avvio = Column(DateTime, default=datetime.utcnow)
    data_fine = Column(DateTime, nullable=True)
    percorso_file = Column(String, nullable=True)

    project = relationship("Project")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    azione = Column(String, nullable=False)
    oggetto = Column(String, nullable=False)
    valore_precedente = Column(Text)
    valore_nuovo = Column(Text)
    esito = Column(String, default="OK")
    ip_client = Column(String, nullable=True)
