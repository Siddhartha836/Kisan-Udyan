import numpy as np

def run_what_if_simulation(farmers_queryset, program_obj, target_population_size=5000):
    """
    Simulates population-level impact of deploying a training intervention to N farmers.
    """
    cost_per_farmer = getattr(program_obj, 'cost_per_farmer', 2500.0)
    program_title = getattr(program_obj, 'title', 'Smart Irrigation Masterclass')
    program_category = getattr(program_obj, 'category', 'Smart Irrigation')
    roi_mult = getattr(program_obj, 'historical_roi_multiplier', 2.2)

    total_farmers = target_population_size

    # Baseline estimations if queryset sample is small
    sample_farmers = list(farmers_queryset[:50])
    if sample_farmers:
        avg_income = np.mean([f.current_income for f in sample_farmers])
        avg_tech = np.mean([f.tech_adoption_score for f in sample_farmers])
    else:
        avg_income = 210000.0
        avg_tech = 52.0

    # Simulation stochastic parameters
    adoption_rate_pct = min(92.0, max(40.0, 45.0 + (avg_tech * 0.35) + (roi_mult * 5.0)))
    expected_adopters = int(total_farmers * (adoption_rate_pct / 100.0))

    successful_outcomes_pct = round(adoption_rate_pct * 0.82, 1)
    expected_successful_outcomes = int(total_farmers * (successful_outcomes_pct / 100.0))

    income_growth_pct = round(min(30.0, max(5.0, 8.0 + (roi_mult * 3.2))), 1)

    avg_annual_increase_per_farmer = round(avg_income * (income_growth_pct / 100.0), 2)
    aggregate_economic_impact_inr = round(expected_successful_outcomes * avg_annual_increase_per_farmer, 2)
    aggregate_economic_impact_crores = round(aggregate_economic_impact_inr / 10000000.0, 2)

    total_program_cost_inr = round(total_farmers * cost_per_farmer, 2)
    total_program_cost_lakhs = round(total_program_cost_inr / 100000.0, 2)

    net_roi_ratio = round(aggregate_economic_impact_inr / max(1.0, total_program_cost_inr), 2)

    risk_low_pct = round(adoption_rate_pct * 0.7, 1)
    risk_med_pct = round((100 - adoption_rate_pct) * 0.6, 1)
    risk_high_pct = round(100.0 - risk_low_pct - risk_med_pct, 1)

    return {
        'program_title': program_title,
        'program_category': program_category,
        'target_population_size': total_farmers,
        'baseline_avg_income_inr': round(avg_income, 2),
        'expected_adoption_rate_pct': round(adoption_rate_pct, 1),
        'expected_adopters_count': expected_adopters,
        'expected_successful_outcomes_pct': successful_outcomes_pct,
        'expected_successful_outcomes_count': expected_successful_outcomes,
        'expected_avg_income_growth_pct': income_growth_pct,
        'avg_annual_income_increase_per_farmer_inr': avg_annual_increase_per_farmer,
        'aggregate_economic_impact_inr': aggregate_economic_impact_inr,
        'aggregate_economic_impact_crores': aggregate_economic_impact_crores,
        'total_program_cost_inr': total_program_cost_inr,
        'total_program_cost_lakhs': total_program_cost_lakhs,
        'net_roi_multiplier': net_roi_ratio,
        'risk_distribution': {
            'low_risk_pct': risk_low_pct,
            'medium_risk_pct': risk_med_pct,
            'high_risk_pct': risk_high_pct
        }
    }
