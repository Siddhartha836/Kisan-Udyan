from rest_framework import viewsets, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Avg, Count
from farmers.models import Farmer
from .models import Skill, FarmerSkill, get_proficiency_label

class SkillViewSet(viewsets.ModelViewSet):
    queryset = Skill.objects.all().order_by('name')
    permission_classes = [permissions.AllowAny]
    
    def list(self, request, *args, **kwargs):
        skills = self.get_queryset()
        data = [{
            'id': s.id,
            'code': s.code,
            'name': s.name,
            'category': s.category,
            'description': s.description,
            'benchmark_score': s.benchmark_score
        } for s in skills]
        return Response(data)


class FarmerSkillViewSet(viewsets.ModelViewSet):
    queryset = FarmerSkill.objects.all()
    permission_classes = [permissions.AllowAny]


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def take_skill_assessment_quiz(request):
    """
    Function 28 & 29 — Skill Assessment Quiz Engine
    Computes score (0-100) and standardized level: Beginner, Intermediate, Advanced, Expert.
    Accepts farmer_id as either a Django PK (int) or farmer_id string (e.g. 'F10482').
    """
    farmer_id = request.data.get('farmer_id')
    skill_id = request.data.get('skill_id')
    answers = request.data.get('answers', [])  # List of 10 boolean or score answers

    # Try PK lookup first, then fall back to farmer_id string
    farmer = None
    try:
        pk = int(farmer_id)
        farmer = Farmer.objects.filter(id=pk).first() or Farmer.objects.filter(farmer_id=str(farmer_id)).first()
    except (TypeError, ValueError):
        farmer = Farmer.objects.filter(farmer_id=str(farmer_id)).first()

    skill = Skill.objects.filter(id=skill_id).first()

    if not farmer or not skill:
        return Response({'error': 'Farmer or Skill not found'}, status=status.HTTP_404_NOT_FOUND)

    # Compute score from quiz answers
    if isinstance(answers, list) and len(answers) > 0:
        correct_count = sum(1 for a in answers if a is True or a == 1 or a == 'correct')
        score = int((correct_count / len(answers)) * 100)
    else:
        score = int(request.data.get('score', 65))

    score = max(0, min(100, score))
    label = get_proficiency_label(score)
    skill_level = max(1, min(10, int(score / 10)))

    farmer_skill, created = FarmerSkill.objects.update_or_create(
        farmer=farmer,
        skill=skill,
        defaults={
            'assessment_score': score,
            'skill_level': skill_level,
            'verified': True
        }
    )

    return Response({
        'farmer_id': farmer.farmer_id,
        'skill_name': skill.name,
        'assessment_score': score,
        'proficiency_label': label,
        'skill_level': skill_level,
        'verified': True
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def regional_skill_gap_analytics(request):
    """
    Function 30 — Regional Skill-Gap Calculation Engine
    District -> Current Skill Avg -> Required Skill -> Gap
    """
    district = request.query_params.get('district', '')
    
    qs = FarmerSkill.objects.all()
    if district:
        qs = qs.filter(farmer__district__iexact=district)

    gaps = []
    skills = Skill.objects.all()

    for s in skills:
        avg_score = qs.filter(skill=s).aggregate(Avg('assessment_score'))['assessment_score__avg'] or 35.0
        req_score = s.benchmark_score
        gap_score = max(0.0, req_score - avg_score)

        gaps.append({
            'skill_id': s.id,
            'skill_name': s.name,
            'category': s.category,
            'district': district or 'All Districts',
            'current_skill_avg': round(avg_score, 1),
            'required_skill_benchmark': req_score,
            'skill_gap_score': round(gap_score, 1),
            'severity': 'CRITICAL' if gap_score > 40 else ('HIGH' if gap_score > 25 else 'MODERATE')
        })

    return Response({'regional_skill_gaps': gaps})
