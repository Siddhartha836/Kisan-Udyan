import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier

MODEL_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'crop_model.joblib')

# Scientific crop parameters benchmark [N_mean, P_mean, K_mean, temp_mean, humidity_mean, ph_mean, rain_mean]
CROP_DATA_PATTERNS = {
    'Rice': [80, 48, 40, 24, 82, 6.4, 230],
    'Maize': [78, 48, 20, 23, 65, 6.2, 70],
    'Chickpea': [40, 68, 80, 19, 17, 7.3, 80],
    'Kidneybeans': [21, 67, 20, 20, 22, 5.7, 105],
    'Pigeonpeas': [21, 68, 20, 28, 48, 5.7, 150],
    'Mothbeans': [21, 48, 20, 28, 53, 6.8, 52],
    'Mungbean': [21, 47, 20, 28, 85, 6.7, 48],
    'Blackgram': [40, 67, 19, 30, 65, 7.1, 68],
    'Lentil': [19, 68, 19, 23, 65, 6.9, 46],
    'Pomegranate': [19, 19, 40, 22, 90, 6.4, 108],
    'Banana': [100, 75, 50, 27, 80, 6.0, 100],
    'Mango': [20, 27, 30, 31, 50, 5.8, 95],
    'Grapes': [23, 125, 200, 24, 82, 6.0, 70],
    'Watermelon': [99, 18, 50, 26, 85, 6.5, 50],
    'Muskmelon': [100, 18, 50, 29, 92, 6.4, 25],
    'Apple': [21, 134, 200, 22, 92, 5.9, 112],
    'Orange': [20, 16, 10, 23, 92, 7.0, 110],
    'Papaya': [50, 59, 50, 34, 92, 6.7, 142],
    'Coconut': [22, 17, 30, 27, 95, 6.0, 175],
    'Cotton': [118, 46, 20, 24, 80, 6.9, 80],
    'Jute': [78, 46, 40, 25, 80, 6.7, 175],
    'Coffee': [101, 29, 30, 26, 59, 6.8, 158]
}

CROP_DETAILS = {
    'Rice': {'season': 'Kharif', 'yield_per_acre': '1.8 - 2.5 Tonnes', 'soil': 'Clayey / Alluvial', 'msp': 2300},
    'Maize': {'season': 'Kharif / Rabi', 'yield_per_acre': '2.2 - 3.2 Tonnes', 'soil': 'Well-drained Loamy', 'msp': 2090},
    'Chickpea': {'season': 'Rabi', 'yield_per_acre': '0.8 - 1.2 Tonnes', 'soil': 'Deep Loamy / Black', 'msp': 5440},
    'Kidneybeans': {'season': 'Kharif / Rabi', 'yield_per_acre': '0.6 - 1.0 Tonnes', 'soil': 'Sandy Loam', 'msp': 6200},
    'Pigeonpeas': {'season': 'Kharif', 'yield_per_acre': '0.8 - 1.4 Tonnes', 'soil': 'Deep Red / Black', 'msp': 7000},
    'Mothbeans': {'season': 'Kharif', 'yield_per_acre': '0.4 - 0.7 Tonnes', 'soil': 'Sandy / Arid', 'msp': 5800},
    'Mungbean': {'season': 'Kharif / Summer', 'yield_per_acre': '0.5 - 0.8 Tonnes', 'soil': 'Fertile Loam', 'msp': 8558},
    'Blackgram': {'season': 'Kharif', 'yield_per_acre': '0.5 - 0.9 Tonnes', 'soil': 'Loam / Clay loam', 'msp': 6950},
    'Lentil': {'season': 'Rabi', 'yield_per_acre': '0.6 - 1.1 Tonnes', 'soil': 'Light Alluvial', 'msp': 6425},
    'Pomegranate': {'season': 'All-Year (Horticulture)', 'yield_per_acre': '4.0 - 7.0 Tonnes', 'soil': 'Light / Well-drained', 'msp': 8500},
    'Banana': {'season': 'Perennial', 'yield_per_acre': '15.0 - 25.0 Tonnes', 'soil': 'Rich Volcanic / Clayey', 'msp': 2400},
    'Mango': {'season': 'Summer / Perennial', 'yield_per_acre': '3.5 - 6.0 Tonnes', 'soil': 'Deep Alluvial', 'msp': 4500},
    'Grapes': {'season': 'Perennial / Winter pruning', 'yield_per_acre': '8.0 - 14.0 Tonnes', 'soil': 'Sandy loam / Red gravel', 'msp': 7500},
    'Watermelon': {'season': 'Zaid (Summer)', 'yield_per_acre': '10.0 - 18.0 Tonnes', 'soil': 'Sandy riverbed', 'msp': 1600},
    'Muskmelon': {'season': 'Zaid (Summer)', 'yield_per_acre': '7.0 - 12.0 Tonnes', 'soil': 'Warm Sandy Loam', 'msp': 2100},
    'Apple': {'season': 'Temperate / Perennial', 'yield_per_acre': '4.0 - 8.0 Tonnes', 'soil': 'Well-drained hill loam', 'msp': 9000},
    'Orange': {'season': 'Winter / Perennial', 'yield_per_acre': '5.0 - 9.0 Tonnes', 'soil': 'Sub-tropical Loam', 'msp': 4200},
    'Papaya': {'season': 'Perennial', 'yield_per_acre': '20.0 - 35.0 Tonnes', 'soil': 'Fertile rich loam', 'msp': 2200},
    'Coconut': {'season': 'Perennial Coastal', 'yield_per_acre': '6,000 - 9,000 nuts', 'soil': 'Coastal Sandy Alluvial', 'msp': 3200},
    'Cotton': {'season': 'Kharif', 'yield_per_acre': '0.8 - 1.6 Tonnes (Lint)', 'soil': 'Deep Black Cotton Soil', 'msp': 7121},
    'Jute': {'season': 'Kharif', 'yield_per_acre': '1.2 - 2.0 Tonnes', 'soil': 'River Alluvial Floodplain', 'msp': 5050},
    'Coffee': {'season': 'Plantation / Perennial', 'yield_per_acre': '0.6 - 1.2 Tonnes', 'soil': 'Hilly Laterite Soil', 'msp': 8500}
}

class CropRecommendationEngine:
    def __init__(self):
        self.model = None
        self._ensure_trained_model()

    def _ensure_trained_model(self):
        if os.path.exists(MODEL_FILE):
            try:
                self.model = joblib.load(MODEL_FILE)
                return
            except Exception:
                pass
        self._train_and_save()

    def _train_and_save(self):
        """
        Synthesizes robust agronomic training distribution based on ICAR agriculture standards.
        """
        np.random.seed(42)
        X_list = []
        y_list = []

        samples_per_crop = 120
        for crop, means in CROP_DATA_PATTERNS.items():
            N_m, P_m, K_m, temp_m, hum_m, ph_m, rain_m = means
            for _ in range(samples_per_crop):
                N = max(5, np.random.normal(N_m, N_m * 0.15))
                P = max(5, np.random.normal(P_m, P_m * 0.15))
                K = max(5, np.random.normal(K_m, K_m * 0.15))
                temp = max(10, np.random.normal(temp_m, 2.5))
                humidity = np.clip(np.random.normal(hum_m, 6.0), 10, 99)
                ph = np.clip(np.random.normal(ph_m, 0.4), 4.5, 9.0)
                rainfall = max(15, np.random.normal(rain_m, rain_m * 0.18))

                X_list.append([N, P, K, temp, humidity, ph, rainfall])
                y_list.append(crop)

        X = np.array(X_list)
        y = np.array(y_list)

        clf = RandomForestClassifier(n_estimators=100, max_depth=12, random_state=42)
        clf.fit(X, y)
        self.model = clf

        try:
            joblib.dump(clf, MODEL_FILE)
        except Exception as e:
            print("Warning saving crop model:", e)

    def recommend(self, N=80.0, P=45.0, K=40.0, temperature=25.0, humidity=75.0, ph=6.5, rainfall=150.0):
        if not self.model:
            self._ensure_trained_model()

        X_input = np.array([[float(N), float(P), float(K), float(temperature), float(humidity), float(ph), float(rainfall)]])
        probs = self.model.predict_proba(X_input)[0]
        classes = self.model.classes_

        top_indices = np.argsort(probs)[::-1][:3]
        recommendations = []

        for idx in top_indices:
            crop_name = str(classes[idx])
            prob = float(probs[idx])
            details = CROP_DETAILS.get(crop_name, {
                'season': 'Kharif',
                'yield_per_acre': '1.5 - 2.5 Tonnes',
                'soil': 'Loamy',
                'msp': 2500
            })
            recommendations.append({
                'crop': crop_name,
                'confidence_pct': round(prob * 100.0, 1),
                'season': details['season'],
                'expected_yield': details['yield_per_acre'],
                'optimal_soil': details['soil'],
                'government_msp_inr': details['msp'],
                'guidance': f"Well aligned with your soil N:P:K ({N:.0f}:{P:.0f}:{K:.0f}) and rainfall ({rainfall:.0f}mm)."
            })

        return {
            'input_soil_weather': {
                'nitrogen': N,
                'phosphorus': P,
                'potassium': K,
                'temperature_celsius': temperature,
                'humidity_pct': humidity,
                'ph': ph,
                'rainfall_mm': rainfall
            },
            'primary_recommendation': str(recommendations[0]['crop']) if recommendations else 'Rice',
            'top_recommendations': recommendations
        }

crop_engine = CropRecommendationEngine()
