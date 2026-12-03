import re
from .crop_recommender import crop_engine
from .pest_disease_advisor import pest_advisor
from .fertilizer_calculator import fertilizer_calculator

# Central & State Government Agricultural Scheme Knowledge
GOVERNMENT_SCHEMES_KNOWLEDGE = {
    'PM-KISAN': {
        'name': 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
        'category': 'Income Support',
        'benefits': '₹6,000 per year directly transferred to bank account in 3 equal installments of ₹2,000 every 4 months via Direct Benefit Transfer (DBT).',
        'eligibility': 'All landholding farmer families with cultivable landholding in their names. (Exclusions: Institutional landholders, income-tax payers, government employees holding constitutional posts).',
        'documents': [
            'Aadhaar Card (Mandatory)',
            'Landholding Ownership Record (7/12 extract, Khasra/Khatauni/ROR)',
            'Aadhaar-seeded Active Bank Account with IFSC code',
            'Active Mobile Number linked with Aadhaar for OTP/eKYC'
        ],
        'how_to_apply': [
            'Step 1: Visit the official portal https://pmkisan.gov.in',
            'Step 2: Under "Farmers Corner", click on "New Farmer Registration".',
            'Step 3: Select Rural Farmer Registration or Urban Farmer Registration.',
            'Step 4: Enter your 12-digit Aadhaar number, state, and mobile number, then click "Send OTP".',
            'Step 5: Fill in state, district, sub-district, block, village, land khata number, and survey/khasra number.',
            'Step 6: Upload land ownership document scan (PDF < 200KB) and click Submit.',
            'Step 7: Complete mandatory e-KYC using OTP or biometric verification at the nearest CSC (Common Service Centre).'
        ],
        'portal_url': 'https://pmkisan.gov.in',
        'helpline': '155261 / 1800-115-526 (Toll-Free PM-KISAN Helpline) or 011-23381092'
    },
    'PMFBY': {
        'name': 'PMFBY (Pradhan Mantri Fasal Bima Yojana - Crop Insurance)',
        'category': 'Crop Insurance & Risk Mitigation',
        'benefits': 'Comprehensive crop insurance against natural calamities (drought, flood, unseasonal rain, pest outbreaks, cyclone). Minimal premium: 2% for Kharif crops, 1.5% for Rabi crops, and 5% for annual commercial/horticultural crops.',
        'eligibility': 'All farmers growing notified crops in notified areas (both loanee and non-loanee farmers).',
        'documents': [
            'Aadhaar Card',
            'Land Possession Certificate (LPC) or Sowing Certificate',
            'Bank Passbook copy showing IFSC & Account number',
            'Crop Sowing Declaration / Land Record (7/12)'
        ],
        'how_to_apply': [
            'Step 1: Apply via National Crop Insurance Portal https://pmfby.gov.in or Bank / Common Service Center (CSC).',
            'Step 2: Register within the cut-off deadline (usually July 31 for Kharif, Dec 31 for Rabi).',
            'Step 3: Select State, Season, Year, Scheme (PMFBY), and Farmer details.',
            'Step 4: Enter crop and land survey numbers, calculate premium, and pay nominal share online or via CSC.',
            'Step 5: In case of localized disaster/unseasonal hail: Report crop damage within 72 HOURS via Crop Insurance App or toll-free number 14447.'
        ],
        'portal_url': 'https://pmfby.gov.in',
        'helpline': '14447 (Kisan Call Center / Crop Insurance Grievance)'
    },
    'KCC': {
        'name': 'KCC (Kisan Credit Card Scheme)',
        'category': 'Credit & Loans',
        'benefits': 'Concessional institutional short-term credit for crop cultivation and post-harvest expenses. Interest subvention gives effective interest rate of only 4% per annum upon prompt repayment! Collateral-free loan up to ₹1.60 Lakh (extended to ₹3.00 Lakh with tie-up).',
        'eligibility': 'All farmers (owner cultivators, tenant farmers, sharecroppers, Self Help Groups, Joint Liability Groups).',
        'documents': [
            'Duly filled KCC Application Form',
            'Two passport size photographs',
            'ID & Address Proof: Aadhaar / Voter ID / PAN',
            'Land revenue records certified by local revenue officer (Talathi/Patwari)',
            'Cropping pattern record of current season'
        ],
        'how_to_apply': [
            'Step 1: Download one-page KCC application form from https://pmkisan.gov.in or any Nationalised Bank.',
            'Step 2: Fill in Land Details, Crop Cultivated, and PM-KISAN beneficiary ID if enrolled.',
            'Step 3: Submit to your nearest Commercial Bank, Regional Rural Bank (RRB), or Cooperative Bank branch.',
            'Step 4: Bank is mandated by RBI to process and sanction KCC within 14 working days without service charges.'
        ],
        'portal_url': 'https://www.myscheme.gov.in/schemes/kcc',
        'helpline': '1800-180-1551 (Kisan Call Center)'
    },
    'PMKSY': {
        'name': 'PMKSY - Per Drop More Crop (Micro Irrigation Subsidy)',
        'category': 'Irrigation & Water',
        'benefits': '55% subsidy for Small & Marginal farmers and 45% subsidy for other farmers on installation of Drip Irrigation and Sprinkler Irrigation systems. State top-up subsidies often increase total subsidy to 70% - 80%!',
        'eligibility': 'Farmers owning cultivable land with an assured water source (well, borewell, canal, farm pond).',
        'documents': [
            'Aadhaar Card',
            'Land Record (7/12 & 8A / Khatauni) showing water source',
            'Electricity bill / Certificate of water source availability',
            'Bank passbook copy',
            'Quotation from government-empanelled micro-irrigation manufacturer'
        ],
        'how_to_apply': [
            'Step 1: Register on state micro-irrigation portal (e.g. Mahadbt for Maharashtra, e-Udyan for UP, etc.).',
            'Step 2: Select "Micro Irrigation (Drip/Sprinkler)" under PMKSY.',
            'Step 3: Upload 7/12 land extract and water availability proof.',
            'Step 4: Select empanelled drip supplier (e.g., Jain Irrigation, Netafim, EPC).',
            'Step 5: Field inspection is done by Taluka Agriculture Officer; post-verification subsidy is credited directly to bank.'
        ],
        'portal_url': 'https://pmksy.gov.in',
        'helpline': '1800-180-1551'
    },
    'SHC': {
        'name': 'Soil Health Card Scheme',
        'category': 'Soil Health & Fertility',
        'benefits': 'Free comprehensive soil testing report covering 12 parameters (N, P, K, S, Zn, Fe, Cu, Mn, Bo, pH, EC, Organic Carbon) with crop-wise customized fertilizer & micronutrient recommendations.',
        'eligibility': 'All agricultural landholders in India.',
        'documents': ['Soil sample collected from grid of 2.5 ha (irrigated) or 10 ha (rainfed)', 'Aadhaar / Farmer ID'],
        'how_to_apply': [
            'Step 1: Collect soil sample (V-shaped cut 15 cm deep, mix composite soil, dry in shade).',
            'Step 2: Submit sample to your nearest Krishi Vigyan Kendra (KVK) or District Soil Testing Lab.',
            'Step 3: Card is issued within 3 weeks and accessible online at https://soilhealth.dac.gov.in using your Aadhaar or mobile number.'
        ],
        'portal_url': 'https://soilhealth.dac.gov.in',
        'helpline': '011-24305591 / 1800-180-1551'
    },
    'e-NAM': {
        'name': 'e-NAM (National Agriculture Market)',
        'category': 'Market Linkage',
        'benefits': 'Pan-India electronic trading portal linking physical APMC mandis. Online transparent bidding, quality assaying, nationwide buyers, and direct bank settlement without middleman deductions.',
        'eligibility': 'All farmers possessing agricultural produce to sell.',
        'documents': ['Aadhaar Card', 'Bank Account Passbook', 'Mobile Number'],
        'how_to_apply': [
            'Step 1: Register on https://enam.gov.in or e-NAM Mobile App.',
            'Step 2: Bring produce to nearest e-NAM integrated APMC mandi gate.',
            'Step 3: Get electronic gate entry pass and produce quality assaying lab certificate.',
            'Step 4: Produce is put on online bidding across thousands of traders across India.',
            'Step 5: Accept highest bid and receive money directly into your Aadhaar-linked bank account on the same day.'
        ],
        'portal_url': 'https://enam.gov.in',
        'helpline': '1800-270-0224 (e-NAM Helpdesk)'
    }
}

class KisanNLPAssistant:
    def _extract_regex(self, text, pattern, default_val):
        match = re.search(pattern, text)
        if match:
            try:
                return float(match.group(1))
            except (ValueError, TypeError):
                pass
        return float(default_val)

    def process_query(self, message='', language='en', farmer_context=None):
        """
        Processes farmer query with intent detection, knowledge synthesis, and ML tool execution.
        """
        msg_clean = message.strip()
        msg_lower = msg_clean.lower()
        response_data = {
            'reply': '',
            'intent': 'general',
            'tool_card': None,
            'suggested_questions': []
        }

        # 1. Check for Crop Recommendation ML trigger
        if any(w in msg_lower for w in ['recommend crop', 'which crop', 'best crop', 'what crop', 'crop recommendation', 'soil suitability', 'suitable crop']):
            response_data['intent'] = 'crop_recommendation'
            
            # Extract numbers if provided (N, P, K, pH, rainfall)
            n_val = self._extract_regex(msg_lower, r'n\s*[:=]?\s*(\d+)', 80.0)
            p_val = self._extract_regex(msg_lower, r'p\s*[:=]?\s*(\d+)', 45.0)
            k_val = self._extract_regex(msg_lower, r'k\s*[:=]?\s*(\d+)', 40.0)
            ph_val = self._extract_regex(msg_lower, r'ph\s*[:=]?\s*([\d.]+)', 6.5)
            rain_val = self._extract_regex(msg_lower, r'rain(fall)?\s*[:=]?\s*(\d+)', 140.0)

            # Run ML prediction
            ml_res = crop_engine.recommend(N=n_val, P=p_val, K=k_val, ph=ph_val, rainfall=rain_val)
            primary = ml_res['primary_recommendation']
            top_crops = ml_res['top_recommendations']

            response_data['tool_card'] = {
                'tool_type': 'crop_recommendation_ml',
                'title': f'🌾 Crop Recommendation ML Analysis (Confidence: {top_crops[0]["confidence_pct"]}%)',
                'data': ml_res
            }

            reply_text = f"### 🌾 Soil & Agro-Climatic ML Crop Advisory\n\n"
            reply_text += f"Based on your soil parameters (**N: {n_val:.0f}, P: {p_val:.0f}, K: {k_val:.0f}, pH: {ph_val:.1f}, Rainfall: {rain_val:.0f}mm**), our trained Machine Learning agronomic model recommends:\n\n"
            for idx, c in enumerate(top_crops):
                reply_text += f"**{idx+1}. {c['crop']}** — Match Confidence: **{c['confidence_pct']}%**\n"
                reply_text += f"- **Season**: {c['season']} | **Expected Yield**: {c['expected_yield']}\n"
                reply_text += f"- **Government MSP Support**: ₹{c['government_msp_inr']}/quintal\n"
                reply_text += f"- **Agronomic Tip**: {c['guidance']}\n\n"

            reply_text += "\n#### 📋 What To Do Next:\n"
            reply_text += "1. **Get Certified Seed**: Purchase ICAR/NSC certified seeds from local Krishi Seva Kendra.\n"
            reply_text += "2. **Seed Treatment**: Treat seeds with *Trichoderma viride* (5g/kg) or *Rhizobium* before sowing to prevent root rot.\n"
            reply_text += "3. **Soil Health Card**: Verify local soil micronutrient deficiencies at your nearest Krishi Vigyan Kendra (KVK).\n"
            reply_text += "4. **Government Schemes**: Apply for certified seed subsidy under Sub-Mission on Seeds and Planting Material (SMSP).\n"

            response_data['reply'] = reply_text
            response_data['suggested_questions'] = [
                f"What is the fertilizer schedule for {primary}?",
                f"How do I prevent common pests in {primary}?",
                "How to apply for PM-KISAN subsidy?",
                "How to get Soil Health Card?"
            ]
            return response_data

        # 2. Check for Pest / Disease Diagnostic trigger
        if any(w in msg_lower for w in ['pest', 'disease', 'fungus', 'worm', 'borer', 'mildew', 'yellow leaf', 'curling', 'spot', 'rot', 'blight', 'insects', 'attack', 'dying', 'leaves turning', 'white powder', 'powder', 'cracking', 'damage', 'infestation']):
            response_data['intent'] = 'pest_disease'
            crop_detected = ''
            for c in ['grapes', 'cotton', 'wheat', 'rice', 'tomato', 'maize', 'sugarcane', 'banana', 'mango', 'soybean', 'potato']:
                if c in msg_lower:
                    crop_detected = c.capitalize()
                    break

            diag_res = pest_advisor.diagnose(crop=crop_detected, symptoms_text=msg_clean)
            
            if diag_res.get('detected'):
                p_diag = diag_res['primary_diagnosis']
                response_data['tool_card'] = {
                    'tool_type': 'pest_disease_diagnosis',
                    'title': f"🔍 Plant Doctor Diagnosis: {p_diag['disease_name']}",
                    'data': diag_res
                }

                reply_text = f"### 🔍 Plant Health Diagnosis: {p_diag['disease_name']}\n\n"
                reply_text += f"**Crop**: {p_diag['crop']} | **Severity**: {p_diag['severity']} | **Diagnostic Confidence**: **{p_diag['confidence_score']}%**\n\n"
                reply_text += f"**Symptoms Match**: {p_diag['symptoms_identified']}\n\n"
                reply_text += "#### 🛠️ What To Do Immediately (Action Plan):\n"
                reply_text += f"1. **Biological / Organic Treatment**:\n   - {p_diag['organic_control']}\n"
                reply_text += f"2. **Government CIBRC-Approved Chemical Control**:\n   - {p_diag['government_approved_chemical']}\n"
                reply_text += f"3. **Agronomic Prevention Steps**:\n   - {p_diag['prevention_action']}\n"
                reply_text += "\n> [!IMPORTANT]\n> Always spray pesticides in calm weather (early morning 6-9 AM or late afternoon 4-6 PM). Use personal protective gear and adhere strictly to the recommended water dilution.\n"
                reply_text += "\n**Toll-Free Kisan Call Center Helpline**: 1800-180-1551"

                response_data['reply'] = reply_text
            else:
                response_data['reply'] = (
                    "### 🌿 Plant Health General Advisory\n\n"
                    "For the symptoms described, here is the immediate protocol:\n\n"
                    "1. **Isolate Infected Foliage**: Clip and safely burn or compost diseased leaves to prevent airborne spore propagation.\n"
                    "2. **Broad Spectrum First Line Organic Spray**: Spray 0.5% Neem Oil (Azadirachtin 10,000 ppm @ 3-5 mL/L of water) with a few drops of liquid soap.\n"
                    "3. **Soil Moisture Check**: Ensure fields are not waterlogged; excess root moisture promotes fungal damping-off and root wilt.\n"
                    "4. **Expert Consultation**: Bring sample leaves in a sealed plastic bag to your nearest Krishi Vigyan Kendra (KVK) or block agricultural extension officer.\n\n"
                    "**Official Kisan Call Center**: Call 1800-180-1551 (6:00 AM to 10:00 PM all 7 days)."
                )

            response_data['suggested_questions'] = [
                "What is the fertilizer schedule for this crop?",
                "How to apply for PMFBY crop insurance?",
                "How to get drip irrigation subsidy?"
            ]
            return response_data

        # 3. Check for Fertilizer / NPK Calculator trigger
        if any(w in msg_lower for w in ['fertilizer', 'urea', 'dap', 'potash', 'mop', 'npk', 'how much fertilizer', 'dosage', 'bags of urea']):
            response_data['intent'] = 'fertilizer_calculator'
            crop_detected = 'Wheat'
            for c in ['Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Grapes', 'Tomato', 'Potato', 'Banana', 'Soybean', 'Chickpea', 'Mustard', 'Onion']:
                if c.lower() in msg_lower:
                    crop_detected = c
                    break

            # Extract land acres
            acres_match = re.search(r'(\d+(\.\d+)?)\s*(acre|acres|ac|bigha|hectare)', msg_lower)
            land_acres = float(acres_match.group(1)) if acres_match else 2.0
            if 'hectare' in msg_lower and acres_match:
                land_acres = land_acres * 2.47

            fert_res = fertilizer_calculator.calculate(crop=crop_detected, land_acres=land_acres)
            comm = fert_res['commercial_fertilizers_needed']

            response_data['tool_card'] = {
                'tool_type': 'fertilizer_calculator',
                'title': f"⚖️ Scientific Fertilizer Dosage for {crop_detected} ({land_acres} Acres)",
                'data': fert_res
            }

            reply_text = f"### ⚖️ Scientific Fertilizer Recommendation for {crop_detected} ({land_acres} Acres)\n\n"
            reply_text += f"To achieve optimal yield without degrading soil health, here is the exact fertilizer requirement:\n\n"
            reply_text += f"- **Urea (46% N)**: **{comm['urea_50kg_bags']} bags** ({comm['urea_total_kg']} kg)\n"
            reply_text += f"- **DAP (18:46:0)**: **{comm['dap_50kg_bags']} bags** ({comm['dap_total_kg']} kg)\n"
            reply_text += f"- **MOP - Potash (60% K2O)**: **{comm['mop_potash_50kg_bags']} bags** ({comm['mop_total_kg']} kg)\n"
            reply_text += f"- **Zinc Sulphate (21%)**: **{comm['zinc_sulphate_kg']} kg**\n"
            reply_text += f"- **Estimated Subsidized Cost**: ~₹{fert_res['estimated_subsidized_fertilizer_cost_inr']:,}\n\n"

            reply_text += "#### 📅 Split Application Schedule (How To Apply):\n"
            for s in fert_res['split_application_schedule']:
                reply_text += f"**1. {s['stage']}**\n"
                reply_text += f"   - Urea: {s['urea']} | DAP: {s['dap']} | Potash: {s['mop']}\n"
                reply_text += f"   - Tip: *{s['instruction']}*\n\n"

            reply_text += "\n> [!TIP]\n> Always apply Urea in moist soil followed by light irrigation. Avoid broadcasting Urea in standing water to prevent nitrogen evaporation.\n"

            response_data['reply'] = reply_text
            response_data['suggested_questions'] = [
                f"What are the common diseases in {crop_detected}?",
                "How to get Soil Health Card tested?",
                "How to apply for drip irrigation subsidy?"
            ]
            return response_data

        # 4. Check for Government Welfare Schemes (PM-KISAN, PMFBY, KCC, PMKSY, SHC, e-NAM)
        scheme_key = None
        if 'pm kisan' in msg_lower or 'pm-kisan' in msg_lower or 'kisan samman' in msg_lower or '6000' in msg_lower or 'installment' in msg_lower:
            scheme_key = 'PM-KISAN'
        elif 'fasal bima' in msg_lower or 'pmfby' in msg_lower or 'crop insurance' in msg_lower or 'insurance claim' in msg_lower or 'unseasonal rain loss' in msg_lower:
            scheme_key = 'PMFBY'
        elif 'kcc' in msg_lower or 'kisan credit' in msg_lower or 'credit card' in msg_lower or 'agri loan' in msg_lower or '4% loan' in msg_lower:
            scheme_key = 'KCC'
        elif 'drip' in msg_lower or 'sprinkler' in msg_lower or 'pmksy' in msg_lower or 'irrigation subsidy' in msg_lower or 'per drop' in msg_lower:
            scheme_key = 'PMKSY'
        elif 'soil health' in msg_lower or 'soil test' in msg_lower or 'soil card' in msg_lower:
            scheme_key = 'SHC'
        elif 'enam' in msg_lower or 'e-nam' in msg_lower or 'mandi' in msg_lower or 'sell produce' in msg_lower or 'msp market' in msg_lower:
            scheme_key = 'e-NAM'

        if scheme_key:
            sch = GOVERNMENT_SCHEMES_KNOWLEDGE[scheme_key]
            response_data['intent'] = 'government_scheme'
            response_data['tool_card'] = {
                'tool_type': 'government_scheme_card',
                'title': f"🏛️ Government Scheme: {sch['name']}",
                'data': sch
            }

            reply_text = f"### 🏛️ {sch['name']}\n\n"
            reply_text += f"**Category**: {sch['category']}\n\n"
            reply_text += f"#### 💰 Key Benefits:\n{sch['benefits']}\n\n"
            reply_text += f"#### 👥 Eligibility Criteria:\n{sch['eligibility']}\n\n"
            reply_text += "#### 📄 Documents Required:\n"
            for doc in sch['documents']:
                reply_text += f"- {doc}\n"
            reply_text += "\n#### 📝 How To Apply Step-by-Step:\n"
            for step in sch['how_to_apply']:
                reply_text += f"{step}\n"
            reply_text += f"\n- **Official Government Portal**: [{sch['portal_url']}]({sch['portal_url']})\n"
            reply_text += f"- **Toll-Free Helpline**: **{sch['helpline']}**\n"

            response_data['reply'] = reply_text
            response_data['suggested_questions'] = [
                "What documents do I need for Kisan Credit Card?",
                "How to claim insurance under PMFBY if rain destroys crop?",
                "How to apply for 55% drip irrigation subsidy?",
                "Recommend best crop for my soil"
            ]
            return response_data

        # 5. Check for Platform Usage Guide (How to use Kisan Udyan)
        if any(w in msg_lower for w in ['how to use', 'training', 'skill assessment', 'digital twin', 'predict outcome', 'simulator', 'longitudinal', 'kisan udyan']):
            response_data['intent'] = 'platform_guide'
            reply_text = (
                "### 🌾 How to Use the Kisan Udyan Platform (Step-by-Step Guide)\n\n"
                "Kisan Udyan is an integrated decision and livelihood platform designed for farmers, training providers, and government agricultural officers:\n\n"
                "1. **Farmer Digital Twin (Sidebar -> 'Farmer Digital Twin')**:\n"
                "   - View your 360° farmer profile, land acreage, existing skills, and personalized economic trajectory.\n\n"
                "2. **Skill Assessment & Certification (Sidebar -> 'Skill Master & Quiz')**:\n"
                "   - Take quick interactive quizzes in Smart Irrigation, Post-Harvest, and Organic Farming.\n"
                "   - Identify critical skill gaps and earn verifiable government skill ratings (Level 1-10).\n\n"
                "3. **Training Enrollment (Sidebar -> 'Training & Certification')**:\n"
                "   - Browse government-empanelled training courses by State Agri Universities and KVKs.\n"
                "   - Track daily attendance, take final practical assessments, and receive digital certificates.\n\n"
                "4. **AI Recommender & XAI (Sidebar -> 'AI Recommender & XAI')**:\n"
                "   - Machine Learning matches your farm profile with top-impact interventions based on crop suitability and historical ROI.\n\n"
                "5. **Outcome & Income Trajectory (Sidebar -> 'Outcome & Income Trajectory')**:\n"
                "   - Record verified crop yield and post-training annual income checkpoints (6M, 12M, 24M).\n\n"
                "6. **What-If Policy & ROI Simulator (Sidebar -> 'What-If Policy & ROI')**:\n"
                "   - For administrators: Simulate policy interventions, budgets, and predicted regional economic returns.\n"
            )
            response_data['reply'] = reply_text
            response_data['suggested_questions'] = [
                "Recommend best crop for my soil",
                "How to apply for PM-KISAN subsidy?",
                "What to do for plant pest diseases?",
                "How to calculate fertilizer dosage?"
            ]
            return response_data

        # 6. Default Comprehensive Government Farmer Advisor response
        response_data['intent'] = 'general'
        reply_text = (
            "### 🌾 Namaste! I am Kisan Sahayak — Your Government Agriculture AI Assistant\n\n"
            "I provide direct, actionable answers to **what to do** and **how to do** for Indian farmers and agricultural officers:\n\n"
            "#### 🚀 What I Can Do For You:\n"
            "- **🌾 Soil & Crop Selection (Machine Learning)**: Tell me your soil NPK, pH, or rainfall, and I will recommend the top 3 high-yield crops using our trained ML models.\n"
            "- **🔍 Plant Doctor & Pest Diagnosis**: Describe leaf symptoms or pest attacks on Grapes, Cotton, Wheat, Rice, Tomato, etc., and get instant organic remedies and CIBRC-approved chemicals.\n"
            "- **⚖️ Fertilizer Calculator**: Tell me your crop and acreage, and I will calculate the exact bags of Urea, DAP, and Potash with an optimal split application calendar.\n"
            "- **🏛️ Government Welfare Schemes**: Step-by-step application instructions, required documents, and portals for **PM-KISAN**, **PMFBY Crop Insurance**, **Kisan Credit Card (KCC)**, **Drip Irrigation (PMKSY)**, and **Soil Health Cards**.\n"
            "- **🎓 Training & Skill Certification**: Guide you through taking skill quizzes and earning certificates on the Kisan Udyan platform.\n\n"
            "**Official Toll-Free Agricultural Helplines**:\n"
            "- **Kisan Call Center**: `1800-180-1551` (Toll-Free, 6 AM to 10 PM in 22 languages)\n"
            "- **PM-KISAN Helpdesk**: `155261 / 1800-115-526`\n"
            "- **Crop Insurance Grievances**: `14447`\n"
        )
        response_data['reply'] = reply_text
        response_data['suggested_questions'] = [
            "🌱 Recommend best crop for N=90 P=45 K=40 pH=6.5",
            "🐛 My grapes have white powder on leaves. What to do?",
            "⚖️ Calculate fertilizer for 2 acres of Wheat",
            "🏛️ How to apply for PM-KISAN subsidy?",
            "💧 How to get 55% drip irrigation subsidy?"
        ]
        return response_data

kisan_nlp = KisanNLPAssistant()
