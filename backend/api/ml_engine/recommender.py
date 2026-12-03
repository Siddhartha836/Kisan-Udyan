from .skill_gap import calculate_skill_gaps
from .predictor import predictor

def recommend_trainings_for_farmer(farmer, available_programs, existing_skills_dict=None):
    """
    Outcome-Aware Training Recommendation Engine with Explainable AI (XAI).
    Ranks programs by predicted impact and returns top interventions with 'Why?' breakdown.
    """
    gaps = calculate_skill_gaps(farmer, existing_skills_dict)
    farmer_crop = getattr(farmer, 'crop', 'Wheat')
    farmer_district = getattr(farmer, 'district', 'Nashik')

    recommendations = []

    for prog in available_programs:
        category = getattr(prog, 'category', 'Basic Farming')
        target_crops = getattr(prog, 'target_crop', '')
        prog_cost = getattr(prog, 'cost_per_farmer', 2500)
        roi_mult = getattr(prog, 'historical_roi_multiplier', 2.0)

        # 1. Skill Gap Score for program category
        gap_score = gaps.get(category, 50.0)

        # 2. Crop Relevance Score (0-100)
        crop_relevance = 95.0 if farmer_crop in target_crops or 'All' in target_crops else 40.0

        # 3. ML Prediction (Adoption & Income Boost)
        pred = predictor.predict_farmer_outcome(farmer, prog)
        adopt_prob = pred['adoption_prob_pct']
        income_boost = pred['predicted_income_pct']
        dropout_risk = pred['dropout_risk_pct']

        # 4. Composite Recommendation Score
        comp_score = (
            (gap_score * 0.35) +
            (crop_relevance * 0.25) +
            (adopt_prob * 0.20) +
            (income_boost * 2.0 * 0.20) -
            (dropout_risk * 0.15)
        )
        comp_score = round(min(99.0, max(10.0, comp_score)), 1)

        # 5. Explainable AI (XAI) Reasons
        xai_reasons = []
        if gap_score > 70:
            xai_reasons.append(f"High critical skill gap detected in {category} ({gap_score:.0f}/100)")
        if farmer_crop in target_crops:
            xai_reasons.append(f"Highly relevant for target crop ({farmer_crop})")
        if adopt_prob > 75:
            xai_reasons.append(f"High adoption probability ({adopt_prob:.0f}%) based on similar farmer profiles")
        if income_boost > 12:
            xai_reasons.append(f"Strong historical income impact (Expected +{income_boost:.1f}% growth)")
        if roi_mult >= 2.0:
            xai_reasons.append(f"Proven ROI multiplier ({roi_mult}x economic return)")

        # Factor contributions for visual XAI bar breakdown
        factors = {
            'Skill Gap Need': round(gap_score * 0.35, 1),
            'Crop Alignment': round(crop_relevance * 0.25, 1),
            'Adoption Probability': round(adopt_prob * 0.20, 1),
            'Income Impact': round(income_boost * 2.0 * 0.20, 1),
            'Risk Penalty': round(-dropout_risk * 0.15, 1)
        }

        recommendations.append({
            'program_id': prog.id if hasattr(prog, 'id') else 1,
            'program_code': getattr(prog, 'code', 'TRN-101'),
            'title': getattr(prog, 'title', 'Training Program'),
            'category': category,
            'provider': getattr(prog, 'provider_name', 'Agri Institute'),
            'duration_weeks': getattr(prog, 'duration_weeks', 4),
            'cost_per_farmer': prog_cost,
            'recommendation_score': comp_score,
            'predicted_outcome': pred,
            'xai_reasons': xai_reasons,
            'xai_factors': factors
        })

    # Sort descending by recommendation score
    recommendations.sort(key=lambda x: x['recommendation_score'], reverse=True)
    return recommendations
