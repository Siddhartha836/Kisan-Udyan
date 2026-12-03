import os
import joblib
import pandas as pd
import numpy as np

# Locate model artifact robustly
BASE_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CANDIDATE_PATHS = [
    os.path.join(BASE_ROOT, 'backend', 'ml_service', 'models.joblib'),
    os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'backend', 'ml_service', 'models.joblib'),
    os.path.join(os.getcwd(), 'backend', 'ml_service', 'models.joblib'),
]
MODEL_PATH = next((p for p in CANDIDATE_PATHS if os.path.exists(p)), CANDIDATE_PATHS[0])

class MLPredictorEngine:
    def __init__(self):
        if os.path.exists(MODEL_PATH):
            self.artifacts = joblib.load(MODEL_PATH)
            self.clf_outcome = self.artifacts['clf_outcome']
            self.reg_income = self.artifacts['reg_income']
            self.reg_adopt = self.artifacts['reg_adopt']
            self.clf_dropout = self.artifacts['clf_dropout']
            self.feature_cols = self.artifacts['feature_cols']
        else:
            self.artifacts = None

    def predict_all(self, age=38, land_size=3.2, income=210000.0, tech_score=55.0, skill_score=54.0, crop='Grapes', district='Nashik'):
        if not self.artifacts:
            return {'error': 'ML Models not loaded'}

        # Construct feature vector matching feature_cols
        data = {c: [0] for c in self.feature_cols}
        df = pd.DataFrame(data)

        if 'age' in df.columns: df['age'] = age
        if 'land_size' in df.columns: df['land_size'] = land_size
        if 'income' in df.columns: df['income'] = income
        if 'tech_score' in df.columns: df['tech_score'] = tech_score
        if 'skill_score' in df.columns: df['skill_score'] = skill_score

        crop_col = f"crop_{crop}"
        dist_col = f"district_{district}"
        if crop_col in df.columns: df[crop_col] = 1
        if dist_col in df.columns: df[dist_col] = 1

        proba_out = float(self.clf_outcome.predict_proba(df)[0][1])
        predicted_income = float(self.reg_income.predict(df)[0])
        growth_pct = round(max(0.0, (predicted_income - income) / income) * 100.0, 1)
        proba_adopt = float(self.reg_adopt.predict(df)[0])
        dropout_tier = str(self.clf_dropout.predict(df)[0])

        return {
            'success_probability': round(proba_out, 3),
            'success_percentage': round(proba_out * 100.0, 1),
            'predicted_future_income': round(predicted_income, 2),
            'expected_income_growth_pct': growth_pct,
            'skill_adoption_probability': round(proba_adopt, 3),
            'dropout_risk_tier': dropout_tier
        }

predictor_engine = MLPredictorEngine()
