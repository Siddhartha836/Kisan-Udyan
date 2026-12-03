def segment_farmer(farmer):
    """
    Segments a farmer into one of 4 strategic clusters based on demographic,
    economic, and technological attributes.
    """
    income = farmer.current_income if hasattr(farmer, 'current_income') else farmer.get('current_income', 200000)
    tech = farmer.tech_adoption_score if hasattr(farmer, 'tech_adoption_score') else farmer.get('tech_adoption_score', 50)
    edu = farmer.education if hasattr(farmer, 'education') else farmer.get('education', 'Secondary')
    land = farmer.land_size if hasattr(farmer, 'land_size') else farmer.get('land_size', 2.5)

    edu_points = {'Primary': 1, 'Secondary': 2, 'Higher Secondary': 3, 'Graduate': 4, 'Post Graduate': 5}.get(edu, 2)

    if tech >= 65 and income >= 300000:
        return 'Cluster C', 'High-Performing Adopters'
    elif edu_points >= 3 and tech < 60 and land >= 2.5:
        return 'Cluster A', 'High-Potential Adopters'
    elif tech < 45 and income < 180000:
        return 'Cluster B', 'Low-Skill High-Risk'
    else:
        return 'Cluster D', 'Traditional Farming Dependent'

def get_cluster_insights():
    return {
        'Cluster A': {
            'name': 'High-Potential Adopters',
            'desc': 'Educated with decent land holdings, but underutilizing digital tools. Highest ROI for tech training.',
            'strategy': 'Provide digital agriculture and smart irrigation masterclasses.'
        },
        'Cluster B': {
            'name': 'Low-Skill High-Risk',
            'desc': 'Vulnerable smallholders with low income and minimal technological exposure.',
            'strategy': 'Provide fundamental farming, basic market access & subsidized training.'
        },
        'Cluster C': {
            'name': 'High-Performing Adopters',
            'desc': 'Progressive commercial farmers with high digital adoption and stable revenue.',
            'strategy': 'Export compliance, global market links & precision agriculture.'
        },
        'Cluster D': {
            'name': 'Traditional Farming Dependent',
            'desc': 'Rely on conventional techniques and rainfed farming with moderate stability.',
            'strategy': 'Climate-resilient practices and drip irrigation training.'
        }
    }
