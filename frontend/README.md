# 🌾 Kisan Udyan (KisanSkill360) — Frontend Web Application

### AI-Powered Farmer Skill, Livelihood & Outcome Intelligence Platform

---

## 📌 Quick Launch Guide

```bash
# 1. Install dependencies
npm install

# 2. Start Vite React Development Server on Port 5173
npx vite --port 5173
```

Open `http://localhost:5173/` in your browser.

---

## 🔑 Demo Test Credentials Matrix

Log in with any of the following demo credentials at `http://localhost:5173/login`:

| Role | Username | Password | Permitted Features & Modules |
| :--- | :--- | :--- | :--- |
| **Super Administrator** | `admin` | `admin123` | **Full Platform Access**: Executive Dashboard, Dataset Import, Multi-Level Analytics, Provider Scorecard, What-If Policy & ROI Simulator. |
| **Farmer** | `farmer1` | `password123` | **Farmer Portal**: Digital Twin Profile, Skill Assessment 10-Question Quiz, AI Recommendations, Course Enrollment, Verified Outcome Submission, Longitudinal Income Trajectory. |
| **Training Provider** | `provider1` | `password123` | **Provider Portal**: Course Creation & Management, Trainee Roster, Daily Attendance Tracking, Digital Certificate Generator (`CERT-TRN201-0001`). |
| **District Administrator** | `district_admin` | `password123` | **District Telemetry**: District Analytics Dashboard, Regional Skill-Gap Matrix, Location Intelligence. |
| **State Administrator** | `state_admin` | `password123` | **State Telemetry**: State Analytics Dashboard, District Performance Benchmarks, Crop Distribution Maps. |

---

## 🌐 Connected Microservices Roster

| Microservice Component | Technology Stack | Port | Base URL / Command |
| :--- | :--- | :--- | :--- |
| **Django REST Backend** | Python 3.14, Django 6.1, DRF | `8085` | `http://127.0.0.1:8085/api/` |
| **FastAPI ML Microservice** | FastAPI, Uvicorn, XGBoost | `8001` | `http://127.0.0.1:8001/` |
| **Vite React Frontend** | React 19, Vite, TailwindCSS | `5173` | `http://localhost:5173/` |
