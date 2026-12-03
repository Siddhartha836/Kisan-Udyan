import os
import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from xgboost import XGBClassifier, XGBRegressor
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, mean_absolute_error, root_mean_squared_error, r2_score

from prepare_dataset import generate_ml_features_csv

def train_and_evaluate_all_models():
    dir_path = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(dir_path, 'features.csv')
    if not os.path.exists(csv_path):
        csv_path = generate_ml_features_csv()

    df = pd.read_csv(csv_path)

    # Feature Encoding
    df_encoded = pd.get_dummies(df, columns=['crop', 'district', 'education'], drop_first=True)

    feature_cols = [c for c in df_encoded.columns if c not in [
        'outcome_success_label', 'outcome_prob', 'future_income_label', 'adoption_prob', 'dropout_risk_label'
    ]]

    X = df_encoded[feature_cols]

    # 1. Outcome Classification Model (Function 41)
    y_outcome = df_encoded['outcome_success_label']
    X_train, X_test, y_train_out, y_test_out = train_test_split(X, y_outcome, test_size=0.2, random_state=42)

    clf_rf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf_rf.fit(X_train, y_train_out)
    y_pred_out = clf_rf.predict(X_test)
    y_proba_out = clf_rf.predict_proba(X_test)[:, 1]

    # Function 45 — Evaluation Metrics
    metrics_outcome = {
        'accuracy': round(float(accuracy_score(y_test_out, y_pred_out)), 3),
        'precision': round(float(precision_score(y_test_out, y_pred_out)), 3),
        'recall': round(float(recall_score(y_test_out, y_pred_out)), 3),
        'f1': round(float(f1_score(y_test_out, y_pred_out)), 3),
        'roc_auc': round(float(roc_auc_score(y_test_out, y_proba_out)), 3),
    }

    # 2. Income Prediction Regressor Model (Function 42)
    y_income = df_encoded['future_income_label']
    X_train_inc, X_test_inc, y_train_inc, y_test_inc = train_test_split(X, y_income, test_size=0.2, random_state=42)

    reg_xgb = XGBRegressor(n_estimators=100, learning_rate=0.08, random_state=42)
    reg_xgb.fit(X_train_inc, y_train_inc)
    y_pred_inc = reg_xgb.predict(X_test_inc)

    # Function 45 — Regression Metrics
    mae = float(mean_absolute_error(y_test_inc, y_pred_inc))
    rmse = float(root_mean_squared_error(y_test_inc, y_pred_inc))
    r2 = float(r2_score(y_test_inc, y_pred_inc))
    metrics_income = {
        'mae_inr': round(mae, 2),
        'rmse_inr': round(rmse, 2),
        'r2_score': round(r2, 3),
    }

    # 3. Skill Adoption Model (Function 43)
    y_adopt = df_encoded['adoption_prob']
    reg_adopt = RandomForestRegressor(n_estimators=60, random_state=42)
    reg_adopt.fit(X, y_adopt)

    # 4. Dropout Risk Model (Function 44)
    y_dropout = df_encoded['dropout_risk_label']
    clf_dropout = RandomForestClassifier(n_estimators=80, random_state=42)
    clf_dropout.fit(X, y_dropout)

    # Function 46 — Feature Importance XAI
    feature_importances = dict(zip(feature_cols, [round(float(fi), 4) for fi in clf_rf.feature_importances_]))
    top_features = sorted(feature_importances.items(), key=lambda x: x[1], reverse=True)[:5]

    model_artifacts = {
        'clf_outcome': clf_rf,
        'reg_income': reg_xgb,
        'reg_adopt': reg_adopt,
        'clf_dropout': clf_dropout,
        'feature_cols': feature_cols,
        'metrics': {
            'outcome_model': metrics_outcome,
            'income_model': metrics_income
        },
        'top_xai_features': top_features
    }

    model_path = os.path.join(dir_path, 'models.joblib')
    joblib.dump(model_artifacts, model_path)
    print("All ML models trained and saved to:", model_path)
    print("Outcome Model Metrics:", metrics_outcome)
    print("Income Model Metrics:", metrics_income)

    return model_artifacts

if __name__ == '__main__':
    train_and_evaluate_all_models()
