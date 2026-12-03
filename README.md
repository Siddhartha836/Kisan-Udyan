# Kisan Udyan (KisanSkill360)

**AI-Powered Farmer Skill, Livelihood & Outcome Intelligence Platform**

Kisan Udyan is a full-stack agricultural skill-intelligence and decision-support platform built with **React + Vite**, **Django REST Framework**, and a **FastAPI + XGBoost/Scikit-Learn ML microservice**. It connects farmers, training providers, district/state administrators, and super administrators through digital twin profiling, skill-gap diagnostics, AI training recommendations, outcome prediction, longitudinal income tracking, What-If policy simulation, and an AI agronomy chatbot (*Kisan AI Sahayak*).

---

## Architecture & Microservices

| Service | Stack | Default Port | Base URL |
| :--- | :--- | :---: | :--- |
| **Vite React Frontend** | React 19, Vite 8, Tailwind CSS v4, Recharts, Axios | `5173` | `http://localhost:5173/` |
| **Django REST Backend** | Python 3.14, Django 6.1, DRF, SimpleJWT, SQLite | `8085` | `http://127.0.0.1:8085/api/` |
| **FastAPI ML Microservice** | FastAPI, Uvicorn, Scikit-Learn, XGBoost, Pandas | `8001` | `http://127.0.0.1:8001/` |

### Request Flow
1. The **React SPA** (`frontend/src/api.js`) sends JWT-authenticated requests to the **Django REST API** (`http://127.0.0.1:8085/api`).
2. For ML inference (`/api/ml-gateway/predict/`, `/recommend/`, `/metrics/`), Django's `ml_gateway` forwards requests to the **FastAPI ML service** on port `8001` and falls back automatically to the local `models.joblib` artifacts if port `8001` is unavailable.

---

## Repository Structure

```text
Farmer/
├── backend/
│   ├── accounts/          # Custom User model, JWT/Google/OTP auth, RBAC, Super Admin governance
│   ├── analytics/         # Farmer/District/State dashboards, Provider scorecard, ROI & Policy simulator
│   ├── api/               # Core/legacy summary, farmer digital twin, programs & outcomes endpoints
│   ├── chatbot/           # Kisan AI Sahayak chatbot, crop ML recommender, pest doctor, fertilizer & schemes
│   ├── farmers/           # Farmer master profiles, state/district masters, CSV/dataset import & analytics
│   ├── kisan_udyan/       # Django project settings and root URL routing
│   ├── ml_gateway/        # Bridge between Django and FastAPI ML microservice (with local fallback)
│   ├── ml_service/        # FastAPI app (`app.py`), dataset generator, model trainer, `models.joblib`
│   ├── notifications/     # Alert engine and broadcast notifications
│   ├── outcomes/          # Post-training follow-ups, outcome submission, longitudinal income history
│   ├── recommendations/   # Hybrid AI training recommendation engine with XAI reasons
│   ├── skills/            # Skill catalog, 10-question skill assessment quiz, regional skill-gap matrix
│   ├── training/          # Course catalog, enrollments, attendance tracking, digital certification
│   ├── manage.py
│   ├── requirements.txt
│   ├── seed_data.py
│   ├── test_all_endpoints.py
│   └── test_all_services.py
├── frontend/
│   ├── src/
│   │   ├── components/    # Header, Sidebar, ProtectedRoute, FloatingChatbotWidget, views/
│   │   ├── context/       # AuthContext (JWT session & role state)
│   │   ├── pages/         # Route-level page components
│   │   ├── services/      # Modular API service wrappers
│   │   ├── api.js         # Axios client + all backend endpoint helpers
│   │   └── App.jsx        # Role-protected layout & view router
│   ├── package.json
│   └── vite.config.js
├── ml/                    # Standalone preprocessing, prediction, and XAI explanation modules
└── README.md
```

---

## Core Platform Processes & Workflows

### 1. Authentication & Role-Based Governance (`accounts`)
- **Auth methods:** Username/password JWT login (`/api/accounts/login/`), user registration, Google OAuth verification (`/api/accounts/google-auth/`), and SMS OTP (`/api/accounts/send-otp/`, `/api/accounts/verify-otp/`).
- **Roles:** `SUPER_ADMIN`, `STATE_ADMIN`, `DISTRICT_ADMIN`, `PROVIDER`, `FARMER`.
- **Super Admin Console:** User CRUD, activation toggles, password resets, dynamic platform function toggles (`/api/accounts/functions/`), system health telemetry (`/api/accounts/system-health/`), and national alert broadcasts (`/api/accounts/broadcast-alert/`).

### 2. Farmer Digital Twin & Dataset Ingestion (`farmers`)
- Maintains farmer master profiles (demographics, state/district, crop, land size, income, tech & skill scores) and exposes a personal Digital Twin (`/api/farmers-v2/farmers-master/my_twin/`).
- Supports bulk dataset upload and validated commit import (`/api/farmers-v2/upload-dataset/`, `/api/farmers-v2/commit-import/`) plus state/district location analytics.

### 3. Skill Assessment & Training Lifecycle (`skills`, `training`)
- Farmers complete skill assessments (`/api/skills-v2/assess-quiz/`) to identify proficiency gaps across Smart Irrigation, Digital Agriculture, Post-Harvest Logistics, Market Access, and Export Standards.
- Regional skill gaps are aggregated by state/district (`/api/skills-v2/regional-gap/`).
- Training providers create courses (`/api/training-v2/courses/`), manage enrollments, mark attendance (`/api/training-v2/mark-attendance/`), and issue digital certificates (`/api/training-v2/certify/`).

### 4. Machine Learning & Explainable AI Pipeline (`ml_service`, `ml_gateway`, `recommendations`)
1. **Dataset Preparation (`backend/ml_service/prepare_dataset.py`):** Generates encoded training features (`features.csv`) across age, land size, income, tech score, skill score, training history, crop, district, and education.
2. **Model Training (`backend/ml_service/train_models.py`):** Trains and persists 4 models into `models.joblib`:
   - **Outcome Success Classifier** (`RandomForestClassifier`) — predicts training outcome success probability.
   - **Future Income Regressor** (`XGBRegressor`) — predicts post-training annual income and growth percentage.
   - **Skill Adoption Regressor** (`RandomForestRegressor`) — predicts technology/skill adoption probability.
   - **Dropout Risk Classifier** (`RandomForestClassifier`) — classifies dropout risk tier.
3. **Live Serving & XAI (`backend/ml_service/app.py`):** Serves `/predict/outcome/`, `/recommend/training/`, and `/metrics/` (Accuracy, Precision, Recall, F1, ROC-AUC, MAE, RMSE, R²), accompanied by human-readable explainable factors.

### 5. Longitudinal Outcomes, Analytics & Policy Simulator (`outcomes`, `analytics`)
- **Outcome Tracking:** Schedules follow-ups, records verified post-training outcomes (`/api/outcomes-v2/submit/`), and tracks longitudinal income trajectories (`/api/outcomes-v2/income-history/`).
- **Dashboards & ROI:** Multi-tier dashboards for farmers, districts, states, and training provider scorecards, plus an Intervention ROI Calculator (`/api/analytics-v2/roi-calculator/`).
- **What-If Policy Simulator (`/api/analytics-v2/policy-simulator/`):** Models expected ROI multiplier and income impact for target farmer cohorts, districts, interventions, and budgets.

### 6. Kisan AI Sahayak Chatbot & Agri-Advisory (`chatbot`)
- Conversational assistant (`/api/chatbot/chat/`) with structured tool cards for:
  - **Soil-to-Crop ML Recommendation** (`/api/chatbot/recommend-crop-ml/`) using N, P, K, pH, and rainfall with MSP reference data.
  - **Plant Doctor Pest & Disease Diagnosis** (`/api/chatbot/diagnose-pest/`) from crop and symptom descriptions.
  - **Fertilizer Dosage Calculator** (`/api/chatbot/calculate-fertilizer/`) computing Urea, DAP, and MOP bag requirements by crop and acreage.
  - **Government Schemes & Eligibility Checker** (`/api/chatbot/schemes/`, `/api/chatbot/check-eligibility/`) covering schemes such as PM-KISAN, PMKSY, and KCC.

---

## Setup & Running the Website Locally

### Prerequisites
- **Python 3.11+** (tested with Python 3.14)
- **Node.js 18+** and **npm**

### 1. Backend & ML Setup

```bash
# From the repository root
python -m venv venv

# Activate virtual environment
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate

# Install Python dependencies
pip install -r backend/requirements.txt
```

#### (Optional) Initialize / Re-seed Database & Retrain ML Models
The repository includes a pre-seeded `backend/db.sqlite3` and trained `backend/ml_service/models.joblib`. To rebuild from scratch:

```bash
cd backend
python manage.py migrate
python seed_data.py
python manage.py seed_farmers_v2
python manage.py seed_chatbot_data
python manage.py setup_demo_users

# Optional: regenerate dataset and retrain ML models
cd ml_service
python train_models.py
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

### 3. Run All 3 Services Live

Open **three terminals** from the project root:

**Terminal 1 — FastAPI ML Microservice (Port `8001`):**
```bash
cd backend/ml_service
..\..\venv\Scripts\uvicorn.exe app:app --host 127.0.0.1 --port 8001
```

**Terminal 2 — Django REST Backend (Port `8085`):**
```bash
cd backend
..\venv\Scripts\python.exe manage.py runserver 127.0.0.1:8085
```

**Terminal 3 — Vite React Frontend (Port `5173`):**
```bash
cd frontend
npm run dev -- --port 5173
```

Then open **`http://localhost:5173/`** in your browser.

---

## Demo Login Credentials

Seeded via `python manage.py setup_demo_users`:

| Role | Username | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Super Administrator** | `superadmin` | `Admin@1234` | Full platform governance, user & function management, analytics, simulator |
| **State Administrator** | `state_admin_mh` | `State@1234` | State-level telemetry, district benchmarks, policy simulator |
| **District Administrator** | `district_admin_nashik` | `District@1234` | District analytics, regional skill-gap matrix, location intelligence |
| **Training Provider** | `provider1` | `Provider@1234` | Course creation, trainee roster, attendance, digital certification |
| **Farmer** | `farmer1` | `password123` | Farmer Digital Twin, skill quiz, AI recommendations, outcome submission |

---

## Running Backend Verification Tests

```bash
cd backend
..\venv\Scripts\python.exe test_all_services.py
..\venv\Scripts\python.exe test_all_endpoints.py
```
