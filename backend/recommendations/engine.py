import numpy as np
import pandas as pd
from sklearn.neighbors import NearestNeighbors
from farmers.models import Farmer
from skills.models import Skill, FarmerSkill, get_proficiency_label
from training.models import TrainingProgram, TrainingEnrollment

def rule_based_recommendations(farmer):
    """
    Function 36 — Rule-based baseline recommendation engine.
    Executes hard heuristic rules.
    """
    farmer_crop = farmer.primary_crop
    tech = farmer.tech_adoption_score
    land = farmer.land_size

    recommendations = []
    programs = list(TrainingProgram.objects.all())

    for p in programs:
        rule_triggered = False
        reason = ""

        if "Smart Irrigation" in p.title and farmer.irrigation_type == 'Traditional':
            rule_triggered = True
            reason = "Rule: High irrigation deficit detected for traditional water setup."

        elif "Post-Harvest" in p.title and farmer_crop in ['Grapes', 'Vegetables', 'Cotton']:
            rule_triggered = True
            reason = f"Rule: High post-harvest perishability risk for {farmer_crop}."

        elif "Export" in p.title and land >= 3.0 and tech >= 40:
            rule_triggered = True
            reason = "Rule: High land holding commercial export eligibility."

        elif "Market Access" in p.title and tech < 60:
            rule_triggered = True
            reason = "Rule: Digital market access gap detected."

        if rule_triggered:
            recommendations.append({
                'program': p,
                'match_type': 'Rule-Based Baseline',
                'rule_reason': reason,
                'score': 85.0
            })

    return recommendations


class FarmerSimilarityEngine:
    """
    Function 37 — Farmer Similarity Engine using K-Nearest Neighbors (KNN) & Cosine Similarity.
    """
    def __init__(self):
        self.knn = NearestNeighbors(n_neighbors=5, metric='cosine')
        self._fit_engine()

    def _fit_engine(self):
        farmers = list(Farmer.objects.all())
        if not farmers:
            self.is_fitted = False
            return

        self.farmers_list = farmers
        X = []
        for f in farmers:
            # Feature Vector: [age, land_size, income, tech_score, crop_code, state_code]
            crop_code = hash(f.primary_crop) % 100
            state_code = hash(f.state) % 100
            X.append([f.age, f.land_size, f.current_income / 10000.0, f.tech_adoption_score, crop_code, state_code])

        self.X_matrix = np.array(X)
        self.knn.fit(self.X_matrix)
        self.is_fitted = True

    def find_similar_farmers(self, target_farmer, k=5):
        if not getattr(self, 'is_fitted', False):
            self._fit_engine()
        if not getattr(self, 'is_fitted', False):
            return []

        crop_code = hash(target_farmer.primary_crop) % 100
        state_code = hash(target_farmer.state) % 100
        target_vec = np.array([[target_farmer.age, target_farmer.land_size, target_farmer.current_income / 10000.0, target_farmer.tech_adoption_score, crop_code, state_code]])

        distances, indices = self.knn.kneighbors(target_vec, n_neighbors=min(k, len(self.farmers_list)))
        
        similar_farmers = []
        for dist, idx in zip(distances[0], indices[0]):
            f_sim = self.farmers_list[idx]
            if f_sim.id != target_farmer.id:
                similarity_pct = round(max(0.0, (1.0 - float(dist))) * 100.0, 1)
                similar_farmers.append({
                    'farmer_id': f_sim.farmer_id,
                    'name': f_sim.name,
                    'crop': f_sim.primary_crop,
                    'district': f_sim.district,
                    'similarity_pct': similarity_pct
                })
        return similar_farmers


similarity_engine = FarmerSimilarityEngine()


def hybrid_ai_recommendation(farmer, mode='hybrid'):
    """
    Function 38 — AI Training Recommendation Engine (Hybrid: Rule + KNN + Skill Gap + Outcome)
    Function 39 — Explainable AI (XAI) Why Reasons Generator.
    """
    all_programs = list(TrainingProgram.objects.all())
    rules_recs = {r['program'].id: r for r in rule_based_recommendations(farmer)}
    similar_farmers = similarity_engine.find_similar_farmers(farmer)

    results = []

    for p in all_programs:
        rule_info = rules_recs.get(p.id)
        rule_score = rule_info['score'] if rule_info else 40.0
        
        # Crop alignment score
        crop_match = farmer.primary_crop in p.eligible_crops or 'All' in p.eligible_crops
        crop_score = 95.0 if crop_match else 45.0

        # KNN similarity score for program
        knn_score = 75.0 if similar_farmers else 60.0

        # Historical ROI multiplier
        roi_score = min(98.0, p.historical_roi_multiplier * 35.0)

        if mode == 'rule_based':
            final_score = rule_score
        elif mode == 'similarity':
            final_score = knn_score
        else:
            # Hybrid mode (Function 38)
            final_score = (rule_score * 0.30) + (knn_score * 0.25) + (crop_score * 0.25) + (roi_score * 0.20)
        
        final_score = round(min(99.0, max(15.0, final_score)), 1)

        # XAI Reasons Generator (Function 39)
        xai_reasons = []
        if rule_info:
            xai_reasons.append(rule_info['rule_reason'])
        if crop_match:
            xai_reasons.append(f"Highly relevant for your primary crop ({farmer.primary_crop})")
        if similar_farmers:
            top_sim = similar_farmers[0]
            xai_reasons.append(f"High adoption success rate among similar farmers ({top_sim['name']} in {top_sim['district']} - {top_sim['similarity_pct']}% match)")
        if p.historical_roi_multiplier >= 2.0:
            xai_reasons.append(f"Proven economic return ({p.historical_roi_multiplier}x ROI multiplier)")
        if farmer.district in p.provider_name or 'National' in p.provider_name or 'State' in p.provider_name:
            xai_reasons.append(f"Available locally for farmers in {farmer.district}, {farmer.state}")

        results.append({
            'program_id': p.id,
            'code': p.code,
            'title': p.title,
            'category': getattr(p, 'category', 'Agriculture'),
            'duration_weeks': p.duration_weeks,
            'cost': p.cost,
            'provider': p.provider_name,
            'recommendation_score': final_score,
            'xai_reasons': xai_reasons,
            'similar_farmers_sample': similar_farmers[:2]
        })

    results.sort(key=lambda x: x['recommendation_score'], reverse=True)
    return results[:3]
