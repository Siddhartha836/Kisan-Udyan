"""
Fertilizer & Nutrient Dosage Calculator Engine
Translates agronomic NPK recommendations into commercial fertilizer bags (Urea, DAP, MOP).
"""

CROP_NPK_REQUIREMENTS = {
    'Rice': {'N': 100, 'P': 50, 'K': 50, 'zinc': 25},
    'Wheat': {'N': 120, 'P': 60, 'K': 40, 'zinc': 20},
    'Maize': {'N': 120, 'P': 60, 'K': 40, 'zinc': 20},
    'Cotton': {'N': 120, 'P': 60, 'K': 60, 'zinc': 25},
    'Sugarcane': {'N': 250, 'P': 100, 'K': 125, 'zinc': 30},
    'Grapes': {'N': 150, 'P': 100, 'K': 200, 'zinc': 15},
    'Tomato': {'N': 120, 'P': 80, 'K': 100, 'zinc': 15},
    'Potato': {'N': 150, 'P': 100, 'K': 120, 'zinc': 20},
    'Banana': {'N': 200, 'P': 60, 'K': 250, 'zinc': 20},
    'Soybean': {'N': 30, 'P': 60, 'K': 40, 'zinc': 15},
    'Chickpea': {'N': 25, 'P': 50, 'K': 25, 'zinc': 15},
    'Pigeonpeas': {'N': 25, 'P': 50, 'K': 25, 'zinc': 15},
    'Mustard': {'N': 80, 'P': 40, 'K': 40, 'zinc': 15},
    'Onion': {'N': 100, 'P': 50, 'K': 80, 'zinc': 15}
}

class FertilizerCalculator:
    def calculate(self, crop='Wheat', land_acres=1.0, soil_fertility_level='Medium'):
        """
        Calculates exact bags and kilograms of fertilizers for a given land size.
        """
        crop_title = crop.strip().capitalize()
        reqs = CROP_NPK_REQUIREMENTS.get(crop_title, {'N': 100, 'P': 50, 'K': 40, 'zinc': 20})

        # Fertility adjustments
        multiplier = 1.0
        if soil_fertility_level.lower() == 'low':
            multiplier = 1.25  # Increase 25% if soil is depleted
        elif soil_fertility_level.lower() == 'high':
            multiplier = 0.80  # Decrease 20% if soil is already rich

        total_acres = max(0.1, float(land_acres))

        target_N = reqs['N'] * multiplier * total_acres
        target_P = reqs['P'] * multiplier * total_acres
        target_K = reqs['K'] * multiplier * total_acres
        zinc_kg = reqs['zinc'] * total_acres

        # 1. Supply P using DAP (18% N, 46% P2O5)
        # DAP kg = target_P / 0.46
        dap_kg = round(target_P / 0.46, 1)
        dap_bags_50kg = round(dap_kg / 50.0, 1)

        # N provided by DAP = dap_kg * 0.18
        n_from_dap = dap_kg * 0.18

        # 2. Remaining N supplied by Urea (46% N)
        remaining_N = max(0.0, target_N - n_from_dap)
        urea_kg = round(remaining_N / 0.46, 1)
        urea_bags_50kg = round(urea_kg / 50.0, 1)

        # 3. Supply K using MOP (60% K2O)
        # MOP kg = target_K / 0.60
        mop_kg = round(target_K / 0.60, 1)
        mop_bags_50kg = round(mop_kg / 50.0, 1)

        # Application schedule
        schedule = [
            {
                'stage': 'Basal Application (At Sowing / Transplanting)',
                'urea': f"{round(urea_kg * 0.33, 1)} kg ({round(urea_bags_50kg * 0.33, 1)} bags)",
                'dap': f"{dap_kg} kg ({dap_bags_50kg} bags - 100% full dose)",
                'mop': f"{round(mop_kg * 0.50, 1)} kg ({round(mop_bags_50kg * 0.50, 1)} bags)",
                'micronutrients': f"{zinc_kg} kg Zinc Sulphate (21%) broadcast with soil",
                'instruction': 'Incorporate thoroughly into root zone before seed placement.'
            },
            {
                'stage': 'First Top Dressing (Vegetative / Tillering - 25-30 days)',
                'urea': f"{round(urea_kg * 0.33, 1)} kg ({round(urea_bags_50kg * 0.33, 1)} bags)",
                'dap': '0 kg (Already applied as basal)',
                'mop': '0 kg',
                'micronutrients': 'Foliar spray of 19:19:19 @ 5 g/L if pale leaves persist',
                'instruction': 'Broadcast just before irrigation or when soil has adequate moisture.'
            },
            {
                'stage': 'Second Top Dressing (Panicle Initiation / Flowering - 50-60 days)',
                'urea': f"{round(urea_kg * 0.34, 1)} kg ({round(urea_bags_50kg * 0.34, 1)} bags)",
                'dap': '0 kg',
                'mop': f"{round(mop_kg * 0.50, 1)} kg ({round(mop_bags_50kg * 0.50, 1)} bags)",
                'micronutrients': 'Foliar spray of 0:0:50 (Potassium Sulphate) for fruit/grain filling',
                'instruction': 'Final top dressing to ensure optimal grain/berry weight.'
            }
        ]

        # Estimated cost in INR (approx subsidized market rates)
        # Urea: ~₹270/bag, DAP: ~₹1350/bag, MOP: ~₹1700/bag
        estimated_cost = round((urea_bags_50kg * 270) + (dap_bags_50kg * 1350) + (mop_bags_50kg * 1700), 2)

        return {
            'crop': crop_title,
            'land_acres': total_acres,
            'soil_fertility_level': soil_fertility_level,
            'nutrient_requirements_kg': {
                'nitrogen_N': round(target_N, 1),
                'phosphorus_P': round(target_P, 1),
                'potassium_K': round(target_K, 1)
            },
            'commercial_fertilizers_needed': {
                'urea_50kg_bags': urea_bags_50kg,
                'urea_total_kg': urea_kg,
                'dap_50kg_bags': dap_bags_50kg,
                'dap_total_kg': dap_kg,
                'mop_potash_50kg_bags': mop_bags_50kg,
                'mop_total_kg': mop_kg,
                'zinc_sulphate_kg': round(zinc_kg, 1)
            },
            'split_application_schedule': schedule,
            'estimated_subsidized_fertilizer_cost_inr': estimated_cost,
            'important_guideline': 'Always test soil every 2-3 years under the Soil Health Card Scheme to prevent over-fertilization and soil acidification.'
        }

fertilizer_calculator = FertilizerCalculator()
