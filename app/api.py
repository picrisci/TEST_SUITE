from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from . import models, schemas, services
from .database import get_db

router = APIRouter()


@router.post("/risk-criteria", response_model=schemas.RiskCriteriaSetRead)
def create_risk_criteria(criteria: schemas.RiskCriteriaSetCreate, db: Session = Depends(get_db)):
    entity = models.RiskCriteriaSet(**criteria.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/risk-criteria", response_model=list[schemas.RiskCriteriaSetRead])
def list_risk_criteria(db: Session = Depends(get_db)):
    return db.query(models.RiskCriteriaSet).all()


@router.post("/scale-values", response_model=schemas.ScaleValueRead)
def add_scale_value(value: schemas.ScaleValueCreate, db: Session = Depends(get_db)):
    criteria = db.get(models.RiskCriteriaSet, value.criteria_set_id)
    if not criteria:
        raise HTTPException(status_code=404, detail="Criteria set not found")
    entity = models.ScaleValue(**value.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/scale-values", response_model=list[schemas.ScaleValueRead])
def list_scale_values(db: Session = Depends(get_db)):
    return db.query(models.ScaleValue).all()


@router.post("/matrix-cells", response_model=schemas.RiskMatrixCellRead)
def add_matrix_cell(cell: schemas.RiskMatrixCellCreate, db: Session = Depends(get_db)):
    criteria = db.get(models.RiskCriteriaSet, cell.criteria_set_id)
    if not criteria:
        raise HTTPException(status_code=404, detail="Criteria set not found")
    entity = models.RiskMatrixCell(**cell.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/matrix-cells", response_model=list[schemas.RiskMatrixCellRead])
def list_matrix_cells(db: Session = Depends(get_db)):
    return db.query(models.RiskMatrixCell).all()


@router.post("/projects", response_model=schemas.ProjectRead)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db)):
    criteria = db.get(models.RiskCriteriaSet, project.criteria_set_id)
    if not criteria:
        raise HTTPException(status_code=404, detail="Criteria set not found")
    entity = models.Project(**project.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/projects", response_model=list[schemas.ProjectRead])
def list_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).all()


@router.post("/assets", response_model=schemas.AssetRead)
def create_asset(asset: schemas.AssetCreate, db: Session = Depends(get_db)):
    project = db.get(models.Project, asset.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    asset_data = asset.dict(exclude={"cia_profile"})
    entity = models.Asset(**asset_data)
    db.add(entity)
    db.flush()
    if asset.cia_profile:
        cia = models.AssetCIAProfile(asset_id=entity.id, **asset.cia_profile.dict())
        db.add(cia)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/assets", response_model=list[schemas.AssetRead])
def list_assets(db: Session = Depends(get_db)):
    return db.query(models.Asset).all()


@router.post("/threats", response_model=schemas.ThreatRead)
def create_threat(threat: schemas.ThreatCreate, db: Session = Depends(get_db)):
    entity = models.Threat(**threat.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/threats", response_model=list[schemas.ThreatRead])
def list_threats(db: Session = Depends(get_db)):
    return db.query(models.Threat).all()


@router.post("/vulnerabilities", response_model=schemas.VulnerabilityRead)
def create_vulnerability(vuln: schemas.VulnerabilityCreate, db: Session = Depends(get_db)):
    entity = models.Vulnerability(**vuln.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/vulnerabilities", response_model=list[schemas.VulnerabilityRead])
def list_vulnerabilities(db: Session = Depends(get_db)):
    return db.query(models.Vulnerability).all()


@router.post("/controls", response_model=schemas.ControlRead)
def create_control(control: schemas.ControlCreate, db: Session = Depends(get_db)):
    entity = models.Control(**control.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/controls", response_model=list[schemas.ControlRead])
def list_controls(db: Session = Depends(get_db)):
    return db.query(models.Control).all()


@router.post("/risk-scenarios", response_model=schemas.RiskScenarioRead)
def create_risk_scenario(scenario: schemas.RiskScenarioCreate, db: Session = Depends(get_db)):
    project = db.get(models.Project, scenario.project_id)
    asset = db.get(models.Asset, scenario.asset_id)
    threat = db.get(models.Threat, scenario.threat_id)
    vuln = db.get(models.Vulnerability, scenario.vulnerability_id)
    prob = db.get(models.ScaleValue, scenario.prob_inerente_id)
    imp = db.get(models.ScaleValue, scenario.imp_inerente_id)
    if not all([project, asset, threat, vuln, prob, imp]):
        raise HTTPException(status_code=404, detail="Linked entities not found")
    entity = models.RiskScenario(**scenario.dict())
    db.add(entity)
    db.flush()
    services.update_inherent_risk(db, entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.post("/risk-controls", response_model=schemas.RiskControlAssignmentRead)
def assign_control(assignment: schemas.RiskControlAssignmentCreate, db: Session = Depends(get_db)):
    scenario = db.get(models.RiskScenario, assignment.risk_scenario_id)
    control = db.get(models.Control, assignment.control_id)
    if not scenario or not control:
        raise HTTPException(status_code=404, detail="Scenario or control not found")
    entity = models.RiskControlAssignment(**assignment.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.post("/treatment-plans", response_model=schemas.RiskTreatmentPlanRead)
def create_treatment_plan(plan: schemas.RiskTreatmentPlanCreate, db: Session = Depends(get_db)):
    scenario = db.get(models.RiskScenario, plan.risk_scenario_id)
    if not scenario:
        raise HTTPException(status_code=404, detail="Scenario not found")
    entity = models.RiskTreatmentPlan(**plan.dict())
    db.add(entity)
    db.flush()
    services.update_residual_risk(db, entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.post("/soa", response_model=schemas.SoAEntryRead)
def create_soa_entry(entry: schemas.SoAEntryCreate, db: Session = Depends(get_db)):
    project = db.get(models.Project, entry.project_id)
    control = db.get(models.Control, entry.control_id)
    if not project or not control:
        raise HTTPException(status_code=404, detail="Project or control not found")
    entity = models.SoAEntry(**entry.dict())
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.post("/reports", response_model=schemas.ReportJobRead)
def create_report_job(job: schemas.ReportJobCreate, db: Session = Depends(get_db)):
    project = db.get(models.Project, job.project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    entity = models.ReportGenerationJob(**job.dict(), stato="pending")
    db.add(entity)
    db.commit()
    db.refresh(entity)
    return entity


@router.get("/reports", response_model=list[schemas.ReportJobRead])
def list_report_jobs(db: Session = Depends(get_db)):
    return db.query(models.ReportGenerationJob).all()


@router.get("/projects/{project_id}/risks", response_model=list[schemas.RiskScenarioRead])
def list_project_risks(project_id: int, db: Session = Depends(get_db)):
    project = db.get(models.Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return db.query(models.RiskScenario).filter_by(project_id=project_id).all()


@router.get("/projects/{project_id}/soa", response_model=list[schemas.SoAEntryRead])
def list_project_soa(project_id: int, db: Session = Depends(get_db)):
    project = db.get(models.Project, project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return db.query(models.SoAEntry).filter_by(project_id=project_id).all()
