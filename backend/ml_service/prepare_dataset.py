import pandas as pd
import numpy as np
import os

def generate_ml_features_csv():
    np.random.seed(42)
    n_samples = 600

    crops = ['Grapes', 'Wheat', 'Sugarcane', 'Cotton', 'Rice', 'Vegetables']
    districts = ['Nashik', 'Ludhiana', 'Kolar', 'Varanasi', 'Rajkot', 'Pune']
    education_levels = ['Primary', 'Secondary', 'Higher Secondary', 'Graduate']

    age = np.random.randint(22, 68, n_samples)
    land_size = np.round(np.random.uniform(0.8, 12.5, n_samples), 1)
    income = np.round(np.random.uniform(90000, 650000, n_samples), -2)
    tech_score = np.round(np.random.uniform(20, 95, n_samples), 1)
    skill_score = np.round(np.random.uniform(25, 90, n_samples), 1)
    training_history = np.random.randint(0, 5, n_samples)

    crop_sample = np.random.choice(crops, n_samples)
    district_sample = np.random.choice(districts, n_samples)
    edu_sample = np.random.choice(education_levels, n_samples)

    # Compute ground truth outcomes based on non-linear equations
    base_score = (land_size * 4.0) + (tech_score * 0.4) + (skill_score * 0.35) + (training_history * 5.0) - (age * 0.15)
    
    # Outcome success probability (Function 41)
    outcome_prob = 1 / (1 + np.exp(-(base_score - 45) / 10.0))
    outcome_label = (outcome_prob >= 0.55).astype(int)

    # Future income (Function 42)
    future_income = income * (1.0 + (outcome_prob * 0.35) + np.random.normal(0, 0.05, n_samples))
    future_income = np.round(np.maximum(income, future_income), -2)

    # Skill adoption probability (Function 43)
    adoption_prob = 1 / (1 + np.exp(-(tech_score + skill_score * 0.8 - 60) / 12.0))

    # Dropout risk tier (Function 44)
    dropout_score = (100 - tech_score) * 0.5 + (age * 0.3) - (training_history * 8.0)
    dropout_risk = []
    for ds in dropout_score:
        if ds > 45:
            dropout_risk.append('HIGH')
        elif ds > 28:
            dropout_risk.append('MEDIUM')
        else:
            dropout_risk.append('LOW')

    df = pd.DataFrame({
        'age': age,
        'land_size': land_size,
        'income': income,
        'crop': crop_sample,
        'district': district_sample,
        'education': edu_sample,
        'tech_score': tech_score,
        'skill_score': skill_score,
        'training_history': training_history,
        'outcome_success_label': outcome_label,
        'outcome_prob': np.round(outcome_prob, 3),
        'future_income_label': future_income,
        'adoption_prob': np.round(adoption_prob, 3),
        'dropout_risk_label': dropout_risk
    })

    out_dir = os.path.dirname(os.path.abspath(__file__))
    file_path = os.path.join(out_dir, 'features.csv')
    df.to_csv(file_path, index=False)
    print(f"Generated ML features dataset with {n_samples} records at: {file_path}")
    return file_path

if __name__ == '__main__':
    generate_ml_features_csv()
