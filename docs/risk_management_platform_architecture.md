# Piattaforma di gestione rischio (ISO 27001 / NIST CSF)

## 1. Obiettivo e ambito
Piattaforma web Python per il processo di valutazione e trattamento del rischio secondo ISO 27001 e NIST CSF. Obiettivi principali:
- Gestire criteri di rischio, asset, minacce e vulnerabilità.
- Calcolare rischio inerente e residuo basato su matrici parametrizzate.
- Supportare strategie di trattamento, cataloghi di controlli, report e SoA.
- Garantire sicurezza, tracciabilità e integrazione via API REST.

## 2. Architettura logica a livelli
- **Presentation layer**: Web UI (SPA/MPA) per criteri, asset, minacce/vulnerabilità, matrici, SoA e reporting; comunica via API REST JSON autenticata.
- **Application layer (Backend Python)**: servizi principali `RiskCriteriaService`, `ProjectService`, `AssetService`, `ThreatVulnerabilityService`, `RiskEngineService`, `TreatmentService`, `ReportingService`, `SecurityService`, `ApiService`. Basato su FastAPI/Flask con service layer e ORM.
- **Persistence layer**: DB relazionale (PostgreSQL/MariaDB) con ORM (SQLAlchemy/Django ORM), migrazioni (Alembic) e cifratura a riposo (TDE o cifratura colonne sensibili).
- **Integration layer**: API REST versionate (OpenAPI/Swagger) e webhook per inventario asset, consultazione risultati e integrazione GRC/ticketing.
- **Componenti di supporto**: cache (Redis) per criteri/matrici/cataloghi controlli; message queue (RabbitMQ/Redis) per job asincroni (report PDF).

## 3. Modello dati di alto livello
Entità principali (con relazioni chiave):
- **User, Role, Permission** con mapping `UserRole` e `RolePermission` per RBAC/MFA.
- **RiskCriteriaSet, ScaleValue, RiskMatrixCell** per criteri, scale probabilità/ impatto e matrici punteggio/livello.
- **Project, RiskOwner, ProjectRiskOwner** per iniziative di valutazione collegate a criteri specifici.
- **Asset, AssetCIAProfile**, **Threat**, **Vulnerability**.
- **RiskScenario** legato a `Project`, `Asset`, `Threat`, `Vulnerability`, con punteggi/livelli inerenti.
- **RiskControlAssignment**, **RiskTreatmentPlan** per assegnazione controlli, strategia e rischio residuo.
- **RiskAssessmentRevision** per versioning e audit.
- **SoAEntry** per dichiarazione di applicabilità.
- **ReportGenerationJob** per job di reportistica asincrona.
- **AuditLog** append-only per trail di sicurezza e business.

## 4. Flussi principali (RF)
- **RF01**: gestione criteri (CRUD set/scale/matrice) con validazione coerenza.
- **RF02**: creazione progetto con criteri, asset e proprietari associati.
- **RF03**: inventario asset + profilo CIA.
- **RF04–RF06**: definizione scenari per progetto e calcolo rischio inerente tramite `RiskEngineService` con lookup in `RiskMatrixCell`.
- **RF07–RF10**: confronto con soglia di rischio, strategie di trattamento (`TreatmentService`), calcolo rischio residuo e confronto inerente/residuo.
- **RF11**: generazione report (assessment/SoA/completo) sincrona o asincrona.
- **RF12**: gestione SoA per progetto con motivazioni di inclusione/esclusione.
- **RF13**: revisioni periodiche con snapshot e integrazione con audit trail.

## 5. Requisiti di sicurezza (RNF01–RNF05)
- **MFA obbligatoria** (TOTP o IdP SAML/OIDC) come secondo fattore.
- **RBAC** con decorator/middleware per protezione endpoint e mapping ruoli→funzioni (Admin, RiskManager, Auditor, Viewer).
- **Crittografia a riposo**: TDE DB + cifratura campi sensibili via app con gestione chiavi in vault/KMS.
- **Logging e audit**: log strutturati di sicurezza e business; tabella `AuditLog` append-only replicata verso SIEM.
- **Sicurezza del codice**: validazione input, ORM, protezione CSRF, header HTTP sicuri, gestione sessioni/JWT, dipendenze aggiornate, scansioni SAST/DAST.

## 6. Scalabilità e prestazioni (RNF06–RNF08)
- Backend stateless con sessioni su JWT/store condiviso; distribuzione in HA (LB + più istanze) e containerizzazione (Docker/K8s).
- Performance calcolo matrice: caricamento bulk di criteri/matrici, lookup O(1), riduzione round-trip DB; rendering client con paginazione/virtualizzazione.
- Disponibilità 99.5%: replica DB, healthcheck/monitoring, backup/restore testato, rolling deploy, finestre manutenzione pianificate.

## 7. Interoperabilità e API (RNF09)
- API RESTful versionate (`/api/v1/...`) con OAuth2/OIDC (Bearer token).
- Endpoint indicativi: auth, users/roles/permissions, criteria, projects/revisions, assets (CIA), threats/vulnerabilities, risks, controls/soa, reports.
- Documentazione OpenAPI automatica con esempi di integrazione.

## 8. Linee guida tecnologiche
- **Backend**: Python 3.x con FastAPI/Flask, service layer + ORM, migrazioni Alembic.
- **Frontend**: stack web moderno (React/Vue/Angular o MPA) non vincolato.
- **DB**: PostgreSQL/MariaDB con cifratura; storage condiviso per report.
- **Altre componenti**: Redis per cache/sessioni, broker (RabbitMQ/Redis) per asincrono, log centralizzati (ELK/SIEM).

## 9. Prossimi passi suggeriti
- Modellazione diagrammi (ER e componenti) basati sulle entità e servizi elencati.
- Definizione struttura di package backend (es. `app/api`, `app/services`, `app/models`, `app/schemas`, `app/core/security`).
- Setup stack di riferimento (FastAPI + SQLAlchemy + PostgreSQL + Alembic + Redis + Celery/RQ per code).
