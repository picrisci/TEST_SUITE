# Risk Management Platform (ISO 27001 / NIST CSF)

Backend FastAPI per la gestione di criteri, asset, scenari di rischio e piani di trattamento come descritto nella documentazione architetturale in `docs/risk_management_platform_architecture.md`.

## Requisiti

- Python 3.10+
- Dipendenze Python dal file `requirements.txt`

## Setup veloce

```bash
pip install -r requirements.txt
python main.py
```

Il server partirà su `http://0.0.0.0:8000` con la documentazione interattiva OpenAPI su `/docs`.

## Funzionalità chiave

- Gestione di set di criteri di rischio, scale di probabilità/impatto e celle di matrice.
- Creazione di progetti collegati a un set di criteri.
- Inventario asset con profilo CIA opzionale.
- Catalogo di minacce, vulnerabilità e controlli.
- Creazione di scenari di rischio con calcolo del rischio inerente tramite matrice configurabile.
- Piani di trattamento con calcolo del rischio residuo.
- Voci di SoA e job di generazione report.

Le tabelle vengono create automaticamente all'avvio utilizzando SQLite (`risk.db`).

## Frontend Angular

È disponibile un front-end Angular (standalone) in `frontend/` per interagire con le API FastAPI.

### Requisiti
- Node.js 18+
- npm

### Avvio in sviluppo
```bash
cd frontend
npm install
npm start
```

L'app gira su `http://localhost:4200` e punta all'API `http://localhost:8000` configurata in `src/environments/environment.ts`.

### Anteprima grafica rapida

Se non puoi avviare l'ambiente Angular, puoi aprire `docs/frontend_preview.html` per vedere una schermata statica rappresentativa dei componenti (criteri, progetti, asset, cataloghi, rischi, trattamento, SoA e report) con stile Bootstrap.
