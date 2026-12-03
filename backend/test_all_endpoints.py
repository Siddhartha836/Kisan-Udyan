import os
import sys
import datetime
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'kisan_udyan.settings')

import django
django.setup()

from django.test import Client

client = Client()

print("="*70)
print("COMPREHENSIVE KISAN UDYAN HTTP ENDPOINT TEST SUITE")
print("="*70)

# 1. Test Login
print("\n[TEST 1] User Authentication (POST /api/accounts/login/)")
resp1 = client.post('/api/accounts/login/', {'username': 'superadmin', 'password': 'Admin@1234'}, content_type='application/json')
print(f"Status: {resp1.status_code}")
if resp1.status_code == 200:
    print(f"Logged in user: {resp1.json().get('user', {}).get('username')} | Role: {resp1.json().get('user', {}).get('role')}")
    token = resp1.json().get('tokens', {}).get('access')
    auth_header = {'HTTP_AUTHORIZATION': f'Bearer {token}'}
else:
    auth_header = {}

# 2. Test States Master API
print("\n[TEST 2] States Master API (GET /api/farmers-v2/states/)")
resp2 = client.get('/api/farmers-v2/states/')
print(f"Status: {resp2.status_code} | States count: {len(resp2.json())}")
assert resp2.status_code == 200

# 3. Test Districts Master API
print("\n[TEST 3] Districts Master API (GET /api/farmers-v2/districts/)")
resp3 = client.get('/api/farmers-v2/districts/')
print(f"Status: {resp3.status_code} | Districts count: {len(resp3.json())}")
assert resp3.status_code == 200

# 4. Test Farmers Master Dataset API
print("\n[TEST 4] Farmers Master API (GET /api/farmers-v2/farmers-master/)")
resp4 = client.get('/api/farmers-v2/farmers-master/')
data4 = resp4.json()
count = len(data4) if isinstance(data4, list) else data4.get('count', 0)
print(f"Status: {resp4.status_code} | Farmers in Database: {count}")
assert resp4.status_code == 200

# 5. Test Location Analytics API
print("\n[TEST 5] Location Analytics (GET /api/farmers-v2/farmers-master/location_analytics/)")
resp5 = client.get('/api/farmers-v2/farmers-master/location_analytics/')
print(f"Status: {resp5.status_code} | States: {len(resp5.json().get('state_analytics', []))} | Districts: {len(resp5.json().get('district_analytics', []))}")
assert resp5.status_code == 200

# 6. Test Skills Master Catalog
print("\n[TEST 6] Skills Master Catalog (GET /api/skills-v2/skills-master/)")
resp6 = client.get('/api/skills-v2/skills-master/')
print(f"Status: {resp6.status_code} | Skills count: {len(resp6.json())}")
assert resp6.status_code == 200

# 7. Test Training Courses Catalog
print("\n[TEST 7] Training Courses Catalog (GET /api/training-v2/courses/)")
resp7 = client.get('/api/training-v2/courses/')
print(f"Status: {resp7.status_code} | Courses available: {len(resp7.json())}")
assert resp7.status_code == 200

# 8. Test Training Enrollments
print("\n[TEST 8] Training Enrollments Roster (GET /api/training-v2/enrollments/)")
resp8 = client.get('/api/training-v2/enrollments/')
print(f"Status: {resp8.status_code} | Enrolled farmers: {len(resp8.json())}")
assert resp8.status_code == 200

# 9. Test AI Recommendation & XAI Engine
print("\n[TEST 9] AI Recommender Engine (GET /api/recommendations-v2/generate/?mode=hybrid)")
resp9 = client.get('/api/recommendations-v2/generate/?mode=hybrid')
top_recs = resp9.json().get('top_3_recommendations', [])
print(f"Status: {resp9.status_code} | Top Recommendation: {top_recs[0]['title'] if top_recs else 'None'} ({top_recs[0]['recommendation_score'] if top_recs else 0}%)")
assert resp9.status_code == 200

# 10. Test ML Gateway Prediction
print("\n[TEST 10] ML Gateway Outcome Prediction (POST /api/ml-gateway/predict/)")
ml_payload = {
    'age': 38,
    'land_size': 3.2,
    'income': 210000.0,
    'tech_score': 55.0,
    'skill_score': 54.0,
    'crop': 'Grapes',
    'district': 'Nashik'
}
resp10 = client.post('/api/ml-gateway/predict/', ml_payload, content_type='application/json')
print(f"Status: {resp10.status_code} | Success Prob: {resp10.json().get('success_percentage')}% | Predicted Income: ₹{resp10.json().get('predicted_future_income')} | Risk Tier: {resp10.json().get('dropout_risk_tier')}")
assert resp10.status_code == 200

# 11. Test ML Gateway Evaluation Metrics
print("\n[TEST 11] ML Gateway Model Evaluation Metrics (GET /api/ml-gateway/metrics/)")
resp11 = client.get('/api/ml-gateway/metrics/')
print(f"Status: {resp11.status_code} | Outcome Model Accuracy: {resp11.json().get('outcome_model', {}).get('accuracy') * 100}% | F1: {resp11.json().get('outcome_model', {}).get('f1')}")
assert resp11.status_code == 200

# 12. Test Executive Analytics Summary
print("\n[TEST 12] Executive Analytics Summary (GET /api/analytics/summary/)")
resp12 = client.get('/api/analytics/summary/')
print(f"Status: {resp12.status_code} | Total Farmers Profiled: {resp12.json().get('kpis', {}).get('total_farmers')}")
assert resp12.status_code == 200

# 13. Test District Analytics
print("\n[TEST 13] District Analytics (GET /api/analytics-v2/district-dashboard/?district=Nashik)")
resp13 = client.get('/api/analytics-v2/district-dashboard/?district=Nashik')
print(f"Status: {resp13.status_code} | District: {resp13.json().get('district')} | Avg Income: ₹{resp13.json().get('avg_income')}")
assert resp13.status_code == 200

# 14. Test What-If Policy Simulator
print("\n[TEST 14] Policy Simulator (POST /api/analytics-v2/policy-simulator/)")
sim_payload = {
    'target_farmers': 500,
    'intervention_name': 'Smart Drip & Fertigation Masterclass',
    'district': 'Nashik',
    'budget': 1250000.0
}
resp14 = client.post('/api/analytics-v2/policy-simulator/', sim_payload, content_type='application/json')
print(f"Status: {resp14.status_code} | ROI: {resp14.json().get('predicted_outcomes', {}).get('estimated_roi_multiplier')}")
assert resp14.status_code == 200

# 15. Test Notifications Alert Engine
print("\n[TEST 15] Notifications Alert Engine (GET /api/notifications-v2/alerts/)")
resp15 = client.get('/api/notifications-v2/alerts/')
print(f"Status: {resp15.status_code} | Notifications count: {len(resp15.json())}")
assert resp15.status_code == 200

# 16. Test Kisan Sahayak AI Chatbot: PM-KISAN Scheme Query
print("\n[TEST 16] Kisan AI Sahayak - PM-KISAN Inquiry (POST /api/chatbot/chat/)")
resp16 = client.post('/api/chatbot/chat/', {'message': 'How to apply for PM-KISAN subsidy?'}, content_type='application/json')
print(f"Status: {resp16.status_code} | Intent: {resp16.json().get('intent')} | Has Tool Card: {bool(resp16.json().get('tool_card'))}")
assert resp16.status_code == 200

# 17. Test Kisan Sahayak AI Chatbot: Soil-to-Crop ML Query
print("\n[TEST 17] Kisan AI Sahayak - Soil & Crop ML Inquiry (POST /api/chatbot/chat/)")
resp17 = client.post('/api/chatbot/chat/', {'message': 'Recommend best crop for soil with N=90, P=45, K=40, pH=6.5, rainfall=180mm'}, content_type='application/json')
print(f"Status: {resp17.status_code} | Intent: {resp17.json().get('intent')} | Recommended Crop: {resp17.json().get('tool_card', {}).get('data', {}).get('primary_recommendation')}")
assert resp17.status_code == 200

# 18. Test Kisan Sahayak AI Chatbot: Plant Doctor Pest Diagnosis Query
print("\n[TEST 18] Kisan AI Sahayak - Plant Doctor Inquiry (POST /api/chatbot/chat/)")
resp18 = client.post('/api/chatbot/chat/', {'message': 'My grapes have white powdery patches on leaves and berry cracking'}, content_type='application/json')
print(f"Status: {resp18.status_code} | Intent: {resp18.json().get('intent')} | Pathogen: {resp18.json().get('tool_card', {}).get('data', {}).get('primary_diagnosis', {}).get('disease_name')}")
assert resp18.status_code == 200

# 19. Test Direct Crop Recommendation ML Engine
print("\n[TEST 19] Direct Crop Recommendation ML (POST /api/chatbot/recommend-crop-ml/)")
resp19 = client.post('/api/chatbot/recommend-crop-ml/', {'N': 85, 'P': 45, 'K': 40, 'ph': 6.5, 'rainfall': 140}, content_type='application/json')
top = resp19.json().get('top_recommendations', [])
print(f"Status: {resp19.status_code} | Primary: {resp19.json().get('primary_recommendation')} | Confidence: {top[0]['confidence_pct']}% | MSP: ₹{top[0]['government_msp_inr']}/quintal")
assert resp19.status_code == 200

# 20. Test Direct Plant Doctor Pest Diagnostic API
print("\n[TEST 20] Direct Plant Doctor API (POST /api/chatbot/diagnose-pest/)")
resp20 = client.post('/api/chatbot/diagnose-pest/', {'crop': 'Cotton', 'symptoms_text': 'pink bollworm holes in bolls'}, content_type='application/json')
print(f"Status: {resp20.status_code} | Disease: {resp20.json().get('primary_diagnosis', {}).get('disease_name')} | Severity: {resp20.json().get('primary_diagnosis', {}).get('severity')}")
assert resp20.status_code == 200

# 21. Test Direct Fertilizer Dosage Calculator API
print("\n[TEST 21] Direct Fertilizer Calculator (POST /api/chatbot/calculate-fertilizer/)")
resp21 = client.post('/api/chatbot/calculate-fertilizer/', {'crop': 'Wheat', 'land_acres': 3.0}, content_type='application/json')
fert = resp21.json().get('commercial_fertilizers_needed', {})
print(f"Status: {resp21.status_code} | Urea Bags: {fert.get('urea_50kg_bags')} | DAP Bags: {fert.get('dap_50kg_bags')} | MOP Bags: {fert.get('mop_potash_50kg_bags')}")
assert resp21.status_code == 200

# 22. Test Government Schemes Directory
print("\n[TEST 22] Government Schemes Directory (GET /api/chatbot/schemes/)")
resp22 = client.get('/api/chatbot/schemes/')
print(f"Status: {resp22.status_code} | Schemes registered: {resp22.json().get('total')}")
assert resp22.status_code == 200

# 23. Test Scheme Eligibility Evaluator
print("\n[TEST 23] Scheme Eligibility Evaluator (POST /api/chatbot/check-eligibility/)")
resp23 = client.post('/api/chatbot/check-eligibility/', {'land_size': 3.0, 'crop': 'Cotton', 'state': 'Maharashtra'}, content_type='application/json')
print(f"Status: {resp23.status_code} | Eligible Schemes Count: {resp23.json().get('eligible_schemes_count')}")
assert resp23.status_code == 200

# 24. Test Super Admin Platform Functions Catalog
print("\n[TEST 24] Super Admin Platform Functions (GET /api/accounts/functions/)")
resp24 = client.get('/api/accounts/functions/', **auth_header)
print(f"Status: {resp24.status_code} | Platform Functions Managed: {len(resp24.json())}")
assert resp24.status_code == 200
assert len(resp24.json()) >= 14

# 25. Test Dynamic Function Toggle Switch
print("\n[TEST 25] Super Admin Dynamic Function Toggle (POST /api/accounts/functions/<id>/toggle/)")
fn_id = resp24.json()[0]['id']
resp25 = client.post(f'/api/accounts/functions/{fn_id}/toggle/', **auth_header)
print(f"Status: {resp25.status_code} | Result: {resp25.json().get('message')}")
assert resp25.status_code == 200
# Re-enable
client.post(f'/api/accounts/functions/{fn_id}/toggle/', **auth_header)

# 26. Test Super Admin User Management (List & Create)
print("\n[TEST 26] Super Admin User Management (GET & POST /api/accounts/users/)")
resp26_list = client.get('/api/accounts/users/', **auth_header)
print(f"Status: {resp26_list.status_code} | Total Registered Users: {len(resp26_list.json())}")
assert resp26_list.status_code == 200

test_username = f"temp_admin_test_{int(datetime.datetime.now().timestamp())}"
resp26_create = client.post('/api/accounts/users/', {
    'username': test_username,
    'first_name': 'Test',
    'last_name': 'Admin',
    'email': f"{test_username}@kisan.gov.in",
    'role': 'STATE_ADMIN',
    'state': 'Punjab',
    'district': 'Ludhiana',
    'password': 'TempAdminPass@123'
}, content_type='application/json', **auth_header)
print(f"Create User Status: {resp26_create.status_code} | Created: {resp26_create.json().get('username')}")
assert resp26_create.status_code == 201
# Clean up test user
client.delete(f"/api/accounts/users/{resp26_create.json()['id']}/", **auth_header)

# 27. Test Super Admin System Telemetry & Vitals
print("\n[TEST 27] Super Admin Platform Telemetry (GET /api/accounts/system-health/)")
resp27 = client.get('/api/accounts/system-health/', **auth_header)
print(f"Status: {resp27.status_code} | Total Farmers: {resp27.json().get('database_telemetry', {}).get('total_farmers')} | Accuracy: {resp27.json().get('ml_engine', {}).get('outcome_accuracy')}")
assert resp27.status_code == 200

# 28. Test Super Admin National Directive Broadcast
print("\n[TEST 28] Super Admin Directive Broadcast (POST /api/accounts/broadcast-alert/)")
resp28 = client.post('/api/accounts/broadcast-alert/', {
    'title': 'Automated Test Directive',
    'message': 'National harvest monitoring in progress.',
    'target_role': 'ALL'
}, content_type='application/json', **auth_header)
print(f"Status: {resp28.status_code} | Broadcast Result: {resp28.json().get('message')}")
assert resp28.status_code == 200

print("\n" + "="*70)
print("SUCCESS: ALL 28 HTTP ENDPOINT, ML & SUPERADMIN TESTS COMPLETED 100%!")
print("="*70)
