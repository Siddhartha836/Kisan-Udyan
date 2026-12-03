"""
Intelligent Pest and Crop Disease Diagnostic Engine
Covers common Indian crop diseases and pest infestations with ICAR / CIBRC approved recommendations.
"""

DISEASE_KNOWLEDGE_BASE = [
    {
        'crop': 'Grapes',
        'disease': 'Downy Mildew (Plasmopara viticola)',
        'keywords': ['downy', 'mildew', 'yellow oil spot', 'white growth underside', 'leaf browning', 'grape fungus'],
        'symptoms': 'Yellowish oily spots on upper leaf surface, dense white downy cottony growth on the underside, drying berries.',
        'severity': 'Severe',
        'organic_treatment': 'Spray 1% Bordeaux mixture or Copper Oxychloride @ 2.5 g/L. Spray Trichoderma viride @ 5 g/L.',
        'chemical_treatment': 'Metalaxyl 8% + Mancozeb 64% WP (Ridomil MZ) @ 2.5 g/L of water OR Dimethomorph 50% WP @ 1 g/L.',
        'prevention': 'Prune canopy for better air circulation and avoid overhead sprinkler watering in high humidity.'
    },
    {
        'crop': 'Grapes',
        'disease': 'Powdery Mildew (Uncinula necator)',
        'keywords': ['powdery', 'white dust', 'ashy leaves', 'cracked berries', 'curled leaves'],
        'symptoms': 'White powdery/ashy fungal patches covering young leaves, flower clusters, and berry cracking.',
        'severity': 'Moderate to Severe',
        'organic_treatment': 'Wettable Sulphur 80% WP @ 2.5 g/L or Neem seed kernel extract (NSKE 5%). Spray Ampelomyces quisqualis.',
        'chemical_treatment': 'Hexaconazole 5% EC @ 1 mL/L OR Penconazole 10% EC @ 0.5 mL/L of water.',
        'prevention': 'Maintain vine aeration and ensure early sulfur dusting after October pruning.'
    },
    {
        'crop': 'Cotton',
        'disease': 'Pink Bollworm (Pectinophora gossypiella)',
        'keywords': ['pink bollworm', 'bollworm', 'rosette flower', 'boll borehole', 'cotton worm', 'dropped bolls'],
        'symptoms': 'Rosetted flowers that fail to open, small entry holes in bolls plugged with excreta, discolored damaged lint.',
        'severity': 'Severe',
        'organic_treatment': 'Install Pheromone traps @ 5 traps/acre for monitoring, 15-20 traps/acre for mass trapping. Release Trichogramma chilonis egg parasitoids @ 60,000/acre.',
        'chemical_treatment': 'Emamectin Benzoate 5% SG @ 5 g/10 L of water OR Chlorantraniliprole 18.5% SC @ 3 mL/10 L of water.',
        'prevention': 'Do not extend crop beyond 150 days. Shred cotton stalks immediately after final picking.'
    },
    {
        'crop': 'Cotton',
        'disease': 'Cotton Leaf Curl Virus (CLCuV)',
        'keywords': ['leaf curl', 'curling leaves', 'thickened veins', 'enation', 'whitefly', 'stunted cotton'],
        'symptoms': 'Upward and downward curling of leaves, thickening and darkening of main leaf veins, cup-shaped leaf outgrowths (enations).',
        'severity': 'Severe',
        'organic_treatment': 'Control whitefly vector using Yellow sticky cards (15-20 per acre) and 5% Neem oil spray @ 5 mL/L.',
        'chemical_treatment': 'Diafenthiuron 50% WP @ 1.2 g/L OR Pyriproxyfen 10% + Fenpropathrin 15% EC @ 1.5 mL/L to eliminate vector whiteflies.',
        'prevention': 'Uproot infected plants early; destroy alternate weed hosts around field borders.'
    },
    {
        'crop': 'Wheat',
        'disease': 'Yellow / Stripe Rust (Puccinia striiformis)',
        'keywords': ['yellow rust', 'stripe rust', 'yellow pustules', 'yellow powder', 'stripes on leaf', 'wheat yellowing'],
        'symptoms': 'Bright yellow, powdery pustules arranged in narrow linear stripes on the leaf blades.',
        'severity': 'Severe',
        'organic_treatment': 'Early sowing and cultivating resistant varieties (HD-2967, PBW-550, DBW-187).',
        'chemical_treatment': 'Propiconazole 25% EC (Tilt) @ 1 mL/L of water (200 mL in 200 L water/acre) on first appearance.',
        'prevention': 'Avoid excessive nitrogen fertilization and scout fields closely during cold damp winter mornings.'
    },
    {
        'crop': 'Rice',
        'disease': 'Bacterial Leaf Blight (Xanthomonas oryzae)',
        'keywords': ['leaf blight', 'bacterial blight', 'water soaked lesion', 'wavy margins', 'kresek', 'drying paddy leaves'],
        'symptoms': 'Water-soaked translucent lesions from leaf margins moving downwards with wavy yellowish margins, turning straw-colored.',
        'severity': 'Severe',
        'organic_treatment': 'Drain field water for 3-4 days. Spray fresh cow dung extract (20%) or Pseudomonas fluorescens @ 10 g/L.',
        'chemical_treatment': 'Copper Oxychloride 50% WP @ 2.5 g/L + Streptocycline (antibiotic) @ 0.1 g/L of water.',
        'prevention': 'Avoid clipping seedlings during transplanting and balance Nitrogen with adequate Potassium.'
    },
    {
        'crop': 'Rice',
        'disease': 'Yellow Stem Borer (Scirpophaga incertulas)',
        'keywords': ['stem borer', 'dead heart', 'white ear', 'white earhead', 'bore hole paddy', 'hollow stem'],
        'symptoms': 'Dead hearts in vegetative stage (central tiller dries up), white ears in reproductive stage (empty erect panicles).',
        'severity': 'Severe',
        'organic_treatment': 'Light traps @ 1 per acre. Pheromone traps @ 5 per acre. Clip leaf tips before seedling transplanting.',
        'chemical_treatment': 'Cartap Hydrochloride 4% Granules @ 7.5 kg/acre in standing water OR Fipronil 5% SC @ 2 mL/L.',
        'prevention': 'Avoid high urea application; flood field momentarily after harvest to kill larvae in stubbles.'
    },
    {
        'crop': 'Tomato',
        'disease': 'Tomato Leaf Curl Virus (ToLCV)',
        'keywords': ['tomato leaf curl', 'curled tomato', 'stunted tomato', 'crinkled leaf', 'yellowing margins'],
        'symptoms': 'Severe upward curling and crinkling of leaves, reduced leaf size, chlorosis (yellowing), stunting and bushy look.',
        'severity': 'Severe',
        'organic_treatment': 'Erect silver reflective mulch. Use yellow sticky traps (25/acre). Spray 10,000 ppm Neem oil @ 3 mL/L.',
        'chemical_treatment': 'Thiamethoxam 25% WG @ 0.3 g/L OR Cyantraniliprole 10.26% OD @ 1.8 mL/L to kill whitefly vectors.',
        'prevention': 'Grow resistant hybrids (e.g., Arka Rakshak, Arka Samrat). Install 40-mesh insect-proof nylon nets in nursery.'
    },
    {
        'crop': 'Maize',
        'disease': 'Fall Armyworm (Spodoptera frugiperda)',
        'keywords': ['fall armyworm', 'maize worm', 'shot hole leaf', 'ragged leaves', 'frass whorl', 'corn borer'],
        'symptoms': 'Ragged shot holes on leaves, sawdust-like larval excreta (frass) deep inside the central leaf whorl, defoliation.',
        'severity': 'Severe',
        'organic_treatment': 'Apply fine dry soil / wood ash (1:1) into whorls. Spray Bacillus thuringiensis (Bt) @ 2 g/L or Metarhizium anisopliae @ 5 g/L.',
        'chemical_treatment': 'Chlorantraniliprole 18.5% SC (Coragen) @ 0.4 mL/L OR Spinetoram 11.7% SC @ 0.5 mL/L directed into central whorl.',
        'prevention': 'Intercrop with pulses (Cowpea / Pigeonpea); spray early morning or late evening.'
    },
    {
        'crop': 'Sugarcane',
        'disease': 'Red Rot (Colletotrichum falcatum)',
        'keywords': ['red rot', 'red stalk', 'sugarcane dying', 'sour smell cane', 'white horizontal spots red stalk'],
        'symptoms': 'Third or fourth leaf turns yellow and withers. Red discolored internal tissue with white horizontal patches and alcohol/sour smell.',
        'severity': 'Critical',
        'organic_treatment': 'Hot water treatment of seed setts at 52°C for 30 minutes. Sett treatment with Trichoderma viride @ 10 g/L.',
        'chemical_treatment': 'Sett dip in Carbendazim 50% WP @ 1 g/L of water for 15 minutes before planting.',
        'prevention': 'Use certified disease-free seed setts (e.g. Co-0238 substitutes), crop rotation with paddy/green manure.'
    }
]

class PestDiseaseAdvisor:
    def diagnose(self, crop='', symptoms_text='', selected_symptoms=None):
        """
        Diagnoses crop disease using semantic keyword matching and symptoms scoring.
        """
        crop_clean = crop.strip().lower()
        query_text = (symptoms_text or '').lower()
        if selected_symptoms and isinstance(selected_symptoms, list):
            query_text += " " + " ".join(selected_symptoms).lower()

        matches = []
        for item in DISEASE_KNOWLEDGE_BASE:
            score = 0
            # Crop match boost
            if crop_clean and crop_clean in item['crop'].lower():
                score += 40
            
            # Keywords matching
            for kw in item['keywords']:
                if kw in query_text:
                    score += 15

            # Disease name match
            if item['disease'].lower() in query_text:
                score += 30

            # General symptoms overlap
            symp_words = item['symptoms'].lower().split()
            overlap = sum(1 for w in symp_words if len(w) > 4 and w in query_text)
            score += min(25, overlap * 5)

            if score > 20:
                confidence = min(98.5, max(45.0, score * 1.1))
                matches.append({
                    'crop': item['crop'],
                    'disease_name': item['disease'],
                    'confidence_score': round(confidence, 1),
                    'severity': item['severity'],
                    'symptoms_identified': item['symptoms'],
                    'organic_control': item['organic_treatment'],
                    'government_approved_chemical': item['chemical_treatment'],
                    'prevention_action': item['prevention']
                })

        matches.sort(key=lambda x: x['confidence_score'], reverse=True)

        if not matches:
            # Fallback general advisory
            return {
                'detected': False,
                'message': 'No specific pathogen match found. For unlisted symptoms, bring a live plant sample to your nearest Krishi Vigyan Kendra (KVK) or call the Kisan Call Center toll-free at 1800-180-1551.',
                'general_guidelines': [
                    'Isolate infected plant sections immediately.',
                    'Spray 0.5% Neem oil (Azadirachtin 10,000 ppm) as a safe first-line deterrent.',
                    'Check soil moisture to ensure roots are not waterlogged.',
                    'Avoid spraying pesticides during peak afternoon heat or flowering hours (to protect pollinating bees).'
                ],
                'helpline': '1800-180-1551'
            }

        return {
            'detected': True,
            'primary_diagnosis': matches[0],
            'alternative_possibilities': matches[1:3]
        }

pest_advisor = PestDiseaseAdvisor()
