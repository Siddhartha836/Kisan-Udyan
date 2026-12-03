import uuid
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import ChatSession, ChatMessage, GovernmentScheme, CropKnowledge
from .ml_engine.crop_recommender import crop_engine
from .ml_engine.pest_disease_advisor import pest_advisor
from .ml_engine.fertilizer_calculator import fertilizer_calculator
from .ml_engine.nlp_assistant import kisan_nlp, GOVERNMENT_SCHEMES_KNOWLEDGE

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def chat_message(request):
    """
    Main conversational endpoint for Kisan AI Sahayak.
    Handles user queries, runs NLP intent recognition, triggers ML engines, and stores chat history.
    """
    data = request.data
    user_msg = data.get('message', '').strip()
    session_id = data.get('session_id') or str(uuid.uuid4())
    language = data.get('language', 'en')
    farmer_id = data.get('farmer_id')

    if not user_msg:
        return Response({'error': 'Message text is required'}, status=status.HTTP_400_BAD_REQUEST)

    # Get or create chat session
    session, _ = ChatSession.objects.get_or_create(
        session_id=session_id,
        defaults={'farmer_id': farmer_id, 'language': language}
    )

    # Save user message
    ChatMessage.objects.create(
        session=session,
        sender='user',
        content=user_msg
    )

    # Process query via NLP Assistant & ML engines
    processed = kisan_nlp.process_query(
        message=user_msg,
        language=language,
        farmer_context={'farmer_id': farmer_id}
    )

    # Save bot message
    ChatMessage.objects.create(
        session=session,
        sender='assistant',
        content=processed['reply'],
        intent=processed['intent'],
        metadata={'tool_card': processed['tool_card']}
    )

    return Response({
        'session_id': session_id,
        'reply': processed['reply'],
        'intent': processed['intent'],
        'tool_card': processed['tool_card'],
        'suggested_questions': processed['suggested_questions']
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def recommend_crop_ml(request):
    """
    Direct Machine Learning Crop Recommendation API.
    Input: N, P, K, temperature, humidity, ph, rainfall
    Output: Top 3 recommended crops with confidence score, season, yield, and MSP.
    """
    data = request.data
    try:
        n_val = float(data.get('nitrogen', data.get('N', 80.0)))
        p_val = float(data.get('phosphorus', data.get('P', 45.0)))
        k_val = float(data.get('potassium', data.get('K', 40.0)))
        temp_val = float(data.get('temperature', 25.0))
        hum_val = float(data.get('humidity', 75.0))
        ph_val = float(data.get('ph', 6.5))
        rain_val = float(data.get('rainfall', 150.0))
    except (ValueError, TypeError) as e:
        return Response({'error': f'Invalid numeric parameters: {str(e)}'}, status=status.HTTP_400_BAD_REQUEST)

    result = crop_engine.recommend(
        N=n_val,
        P=p_val,
        K=k_val,
        temperature=temp_val,
        humidity=hum_val,
        ph=ph_val,
        rainfall=rain_val
    )
    return Response(result)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def diagnose_pest(request):
    """
    Direct Crop Pest and Disease Diagnostic API.
    Input: crop, symptoms_text, selected_symptoms
    Output: Disease, confidence score, organic remedy, CIBRC chemical treatment, prevention steps.
    """
    data = request.data
    crop = data.get('crop', '')
    symptoms_text = data.get('symptoms_text', '')
    selected_symptoms = data.get('selected_symptoms', [])

    result = pest_advisor.diagnose(
        crop=crop,
        symptoms_text=symptoms_text,
        selected_symptoms=selected_symptoms
    )
    return Response(result)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def calculate_fertilizer(request):
    """
    Scientific Fertilizer Dosage Calculator API.
    Input: crop, land_acres, soil_fertility_level
    Output: Exact bags & kg of Urea, DAP, MOP, Zinc Sulphate, and split schedule.
    """
    data = request.data
    crop = data.get('crop', 'Wheat')
    try:
        land_acres = float(data.get('land_acres', 1.0))
    except (ValueError, TypeError):
        land_acres = 1.0
    fertility = data.get('soil_fertility_level', 'Medium')

    result = fertilizer_calculator.calculate(
        crop=crop,
        land_acres=land_acres,
        soil_fertility_level=fertility
    )
    return Response(result)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def list_government_schemes(request):
    """
    Returns full catalog of Central & State Government Agricultural schemes with search & filtering.
    """
    search = request.query_params.get('search', '').lower()
    category = request.query_params.get('category', '')

    schemes_list = []
    for code, s in GOVERNMENT_SCHEMES_KNOWLEDGE.items():
        if category and category.lower() not in s['category'].lower():
            continue
        if search and (search not in code.lower() and search not in s['name'].lower() and search not in s['benefits'].lower()):
            continue
        schemes_list.append({
            'code': code,
            'name': s['name'],
            'category': s['category'],
            'benefits': s['benefits'],
            'eligibility': s['eligibility'],
            'documents': s['documents'],
            'how_to_apply': s['how_to_apply'],
            'portal_url': s['portal_url'],
            'helpline': s['helpline']
        })

    return Response({'schemes': schemes_list, 'total': len(schemes_list)})


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def check_scheme_eligibility(request):
    """
    Instant Scheme Eligibility Evaluator.
    Input: land_size, crop, state, income, is_landowner
    Output: Eligible schemes, estimated financial benefit, and required actions.
    """
    data = request.data
    try:
        land_size = float(data.get('land_size', 2.5))
    except (ValueError, TypeError):
        land_size = 2.5

    crop = data.get('crop', 'Wheat')
    state = data.get('state', 'Maharashtra')
    is_landowner = data.get('is_landowner', True)

    eligible = []
    # 1. PM-KISAN
    if is_landowner:
        eligible.append({
            'code': 'PM-KISAN',
            'name': 'Pradhan Mantri Kisan Samman Nidhi',
            'status': 'Eligible',
            'benefit': '₹6,000/year direct cash transfer (3 x ₹2,000 installments)',
            'action': 'Register on pmkisan.gov.in with 7/12 land record & Aadhaar'
        })

    # 2. PMFBY Crop Insurance
    eligible.append({
        'code': 'PMFBY',
        'name': 'Pradhan Mantri Fasal Bima Yojana',
        'status': 'Eligible',
        'benefit': f'Full crop coverage for {crop} at only 1.5% - 2% premium',
        'action': 'Apply via Bank or pmfby.gov.in before cutoff date'
    })

    # 3. KCC Loan
    loan_limit = min(300000, max(50000, int(land_size * 50000)))
    eligible.append({
        'code': 'KCC',
        'name': 'Kisan Credit Card (Subsidized 4% Loan)',
        'status': 'Eligible',
        'benefit': f'Concessional crop credit up to ₹{loan_limit:,} at 4% interest',
        'action': 'Submit single-page KCC form to nearest bank'
    })

    # 4. PMKSY Micro-Irrigation Subsidy
    subsidy_rate = '55% Subsidy (Small Farmer)' if land_size <= 5.0 else '45% Subsidy'
    eligible.append({
        'code': 'PMKSY',
        'name': 'Drip & Sprinkler Micro Irrigation Subsidy',
        'status': 'Eligible',
        'benefit': f'{subsidy_rate} on drip installation equipment',
        'action': f'Apply on {state} Agriculture DBT portal with water source proof'
    })

    # 5. Soil Health Card
    eligible.append({
        'code': 'SHC',
        'name': 'Soil Health Card Scheme',
        'status': 'Eligible',
        'benefit': '100% Free laboratory soil test across 12 parameters',
        'action': 'Drop soil sample at nearest KVK or Block Agriculture Office'
    })

    return Response({
        'farmer_profile': {
            'land_size_acres': land_size,
            'crop': crop,
            'state': state
        },
        'eligible_schemes_count': len(eligible),
        'eligible_schemes': eligible
    })
