def generate_prediction_explanations(skill_score, tech_score, land_size, crop):
    """
    Explainable AI (XAI) Factor Generator
    """
    return [
        {"factor": f"High Crop Market Relevance ({crop})", "impact": "+ Positive impact on outcome"},
        {"factor": f"Commercial Land Holding ({land_size} Acres)", "impact": "+ Positive impact on growth"},
        {"factor": f"Prior Assessed Skill Score ({skill_score}/100)", "impact": "+ Positive proficiency factor"},
        {"factor": f"Digital Technology Readiness ({tech_score}/100)", "impact": "+ Positive adoption factor"},
        {"factor": "District Training Infrastructure", "impact": "- Local accessibility constraint"}
    ]
