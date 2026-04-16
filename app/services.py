from decimal import Decimal
from typing import Optional

from sqlalchemy.orm import Session

from . import models


def resolve_risk_level(
    db: Session,
    criteria_set_id: int,
    prob_value_id: int,
    imp_value_id: int,
) -> Optional[models.RiskMatrixCell]:
    return (
        db.query(models.RiskMatrixCell)
        .filter_by(criteria_set_id=criteria_set_id, prob_value_id=prob_value_id, imp_value_id=imp_value_id)
        .first()
    )


def compute_risk_score(prob: Decimal, imp: Decimal) -> Decimal:
    return prob * imp


def update_inherent_risk(db: Session, scenario: models.RiskScenario) -> models.RiskScenario:
    prob = scenario.prob_inerente.valore_numerico
    imp = scenario.imp_inerente.valore_numerico
    scenario.punteggio_rischio_inerente = compute_risk_score(prob, imp)

    matrix_cell = resolve_risk_level(
        db,
        criteria_set_id=scenario.project.criteria_set_id,
        prob_value_id=scenario.prob_inerente_id,
        imp_value_id=scenario.imp_inerente_id,
    )
    scenario.livello_rischio_inerente = matrix_cell.livello_rischio if matrix_cell else None
    return scenario


def update_residual_risk(db: Session, plan: models.RiskTreatmentPlan) -> models.RiskTreatmentPlan:
    if plan.prob_residua is None or plan.imp_residua is None:
        plan.punteggio_rischio_residuo = None
        plan.livello_rischio_residuo = None
        return plan

    plan.punteggio_rischio_residuo = compute_risk_score(
        plan.prob_residua.valore_numerico, plan.imp_residua.valore_numerico
    )
    matrix_cell = resolve_risk_level(
        db,
        criteria_set_id=plan.risk_scenario.project.criteria_set_id,
        prob_value_id=plan.prob_residua_id,
        imp_value_id=plan.imp_residua_id,
    )
    plan.livello_rischio_residuo = matrix_cell.livello_rischio if matrix_cell else None
    return plan
