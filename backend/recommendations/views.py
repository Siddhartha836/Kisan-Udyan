from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from farmers.models import Farmer
from .engine import hybrid_ai_recommendation, rule_based_recommendations, similarity_engine

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_recommendations_api(request):
    """
    Function 36 — Rule-Based Baseline Engine
    Function 37 — Farmer KNN Similarity Engine
    Function 38 — Hybrid AI Training Recommendation Engine
    Function 39 — Explainable AI (XAI) Why Reasons Generator
    """
    farmer_id = request.query_params.get('farmer_id')
    mode = request.query_params.get('mode', 'hybrid') # 'rule_based', 'similarity', 'hybrid'

    if not farmer_id:
        # Default to first farmer if unprovided
        farmer = Farmer.objects.first()
    else:
        farmer = None
        try:
            farmer = Farmer.objects.filter(id=int(farmer_id)).first()
        except (ValueError, TypeError):
            pass
        if not farmer:
            farmer = Farmer.objects.filter(farmer_id=str(farmer_id)).first()

    if not farmer:
        return Response({'error': 'Farmer not found'}, status=status.HTTP_404_NOT_FOUND)

    recommendations = hybrid_ai_recommendation(farmer, mode=mode)
    similar_farmers = similarity_engine.find_similar_farmers(farmer)

    return Response({
        'farmer_id': farmer.farmer_id,
        'farmer_name': farmer.name,
        'crop': farmer.primary_crop,
        'state': farmer.state,
        'district': farmer.district,
        'engine_mode': mode,
        'top_3_recommendations': recommendations,
        'similar_farmers_found': len(similar_farmers)
    })
