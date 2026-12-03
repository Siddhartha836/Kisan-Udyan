import numpy as np

DOMAINS = [
    'Digital Agriculture',
    'Post-Harvest Management',
    'Smart Irrigation',
    'Market Access',
    'Export Standards',
    'Basic Farming'
]

CROP_SKILL_BENCHMARKS = {
    'Grapes': {'Export Standards': 90, 'Post-Harvest Management': 85, 'Smart Irrigation': 80, 'Digital Agriculture': 75, 'Market Access': 70, 'Basic Farming': 50},
    'Wheat': {'Basic Farming': 60, 'Smart Irrigation': 70, 'Market Access': 75, 'Post-Harvest Management': 65, 'Digital Agriculture': 60, 'Export Standards': 40},
    'Sugarcane': {'Smart Irrigation': 85, 'Basic Farming': 70, 'Post-Harvest Management': 60, 'Digital Agriculture': 65, 'Market Access': 60, 'Export Standards': 45},
    'Cotton': {'Post-Harvest Management': 80, 'Market Access': 80, 'Digital Agriculture': 70, 'Smart Irrigation': 75, 'Basic Farming': 60, 'Export Standards': 50},
    'Rice': {'Smart Irrigation': 80, 'Basic Farming': 75, 'Post-Harvest Management': 70, 'Market Access': 65, 'Digital Agriculture': 55, 'Export Standards': 40},
    'Vegetables': {'Post-Harvest Management': 90, 'Market Access': 85, 'Smart Irrigation': 80, 'Digital Agriculture': 75, 'Export Standards': 70, 'Basic Farming': 60},
}

DEFAULT_BENCHMARK = {'Basic Farming': 60, 'Smart Irrigation': 70, 'Post-Harvest Management': 70, 'Market Access': 70, 'Digital Agriculture': 65, 'Export Standards': 50}

def calculate_skill_gaps(farmer_obj, existing_skills_dict=None):
    """
    Calculates skill gaps (0 to 100) across 6 agricultural domains for a given farmer.
    Higher score indicates a larger skill gap / critical training need.
    """
    crop = farmer_obj.crop if hasattr(farmer_obj, 'crop') else farmer_obj.get('crop', 'Wheat')
    tech_score = farmer_obj.tech_adoption_score if hasattr(farmer_obj, 'tech_adoption_score') else farmer_obj.get('tech_adoption_score', 50.0)
    land_size = farmer_obj.land_size if hasattr(farmer_obj, 'land_size') else farmer_obj.get('land_size', 2.0)
    
    benchmarks = CROP_SKILL_BENCHMARKS.get(crop, DEFAULT_BENCHMARK)
    
    # Existing proficiency mapping (0 to 10 scale converted to 0-100)
    existing = existing_skills_dict or {}
    
    domain_gaps = {}
    for domain in DOMAINS:
        req_score = benchmarks.get(domain, 60)
        
        # Scale requirement up slightly for larger commercial land holdings
        if land_size > 5.0 and domain in ['Export Standards', 'Market Access', 'Digital Agriculture']:
            req_score = min(100, req_score + 10)
            
        current_prof = existing.get(domain, 0.0) * 10.0 # 1-10 level to 10-100
        
        if current_prof == 0:
            # Baseline estimation from tech_adoption_score if skill record missing
            current_prof = max(10, tech_score * 0.7 if domain in ['Digital Agriculture', 'Export Standards'] else tech_score * 0.9)
            
        gap = max(0.0, req_score - current_prof)
        # Apply standard non-linear scaling
        gap_score = round(min(100.0, gap * 1.15), 1)
        domain_gaps[domain] = gap_score
        
    return domain_gaps
