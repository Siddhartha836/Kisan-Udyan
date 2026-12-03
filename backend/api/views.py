from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django.db.models import Avg, Count, Sum, Q

from .models import Farmer, Skill, FarmerSkill, TrainingProgram, Enrollment, LongitudinalOutcome
from .serializers import (
    FarmerSerializer, SkillSerializer, FarmerSkillSerializer,
    TrainingProgramSerializer, EnrollmentSerializer, LongitudinalOutcomeSerializer
)

from .ml_engine.skill_gap import calculate_skill_gaps, DOMAINS
from .ml_engine.segmentation import segment_farmer, get_cluster_insights
from .ml_engine.predictor import predictor
from .ml_engine.recommender import recommend_trainings_for_farmer
from .ml_engine.verifier import calculate_outcome_confidence
from .ml_engine.simulator import run_what_if_simulation


class FarmerViewSet(viewsets.ModelViewSet):
    queryset = Farmer.objects.all().order_by('-created_at')
    serializer_class = FarmerSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        state = self.request.query_params.get('state')
        district = self.request.query_params.get('district')
        crop = self.request.query_params.get('crop')
        search = self.request.query_params.get('search')

        if state:
            qs = qs.filter(state__iexact=state)
        if district:
            qs = qs.filter(district__iexact=district)
        if crop:
            qs = qs.filter(crop__iexact=crop)
        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(farmer_id__icontains=search))
        return qs

    @action(detail=True, methods=['get'])
    def digital_twin(self, request, pk=None):
        farmer = self.get_object()
        serializer = self.get_serializer(farmer)
        
        # Existing skills
        skills_qs = FarmerSkill.objects.filter(farmer=farmer)
        existing_skills = {fs.skill.category: fs.proficiency_level for fs in skills_qs}
        
        gaps = calculate_skill_gaps(farmer, existing_skills)
        cluster_code, cluster_name = segment_farmer(farmer)
        
        # Available training recommendations
        all_programs = TrainingProgram.objects.all()
        recs = recommend_trainings_for_farmer(farmer, all_programs, existing_skills)
        
        # Longitudinal history
        outcomes = LongitudinalOutcome.objects.filter(farmer=farmer).order_by('checkpoint')
        outcomes_data = LongitudinalOutcomeSerializer(outcomes, many=True).data

        return Response({
            'profile': serializer.data,
            'skill_gaps': gaps,
            'cluster': {'code': cluster_code, 'name': cluster_name},
            'top_recommendations': recs[:3],
            'longitudinal_outcomes': outcomes_data
        })

    @action(detail=True, methods=['get'])
    def recommendations(self, request, pk=None):
        farmer = self.get_object()
        skills_qs = FarmerSkill.objects.filter(farmer=farmer)
        existing_skills = {fs.skill.category: fs.proficiency_level for fs in skills_qs}
        
        programs = TrainingProgram.objects.all()
        recs = recommend_trainings_for_farmer(farmer, programs, existing_skills)
        return Response({'farmer_id': farmer.farmer_id, 'recommendations': recs})

    @action(detail=True, methods=['post'])
    def predict_outcome(self, request, pk=None):
        farmer = self.get_object()
        program_id = request.data.get('program_id')
        try:
            program = TrainingProgram.objects.get(id=program_id)
        except TrainingProgram.DoesNotExist:
            return Response({'error': 'Program not found'}, status=status.HTTP_404_NOT_FOUND)

        prediction = predictor.predict_farmer_outcome(farmer, program)
        return Response({
            'farmer_id': farmer.farmer_id,
            'farmer_name': farmer.name,
            'program_title': program.title,
            'prediction': prediction
        })


class TrainingProgramViewSet(viewsets.ModelViewSet):
    queryset = TrainingProgram.objects.all()
    serializer_class = TrainingProgramSerializer


class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.all()
    serializer_class = EnrollmentSerializer


class LongitudinalOutcomeViewSet(viewsets.ModelViewSet):
    queryset = LongitudinalOutcome.objects.all()
    serializer_class = LongitudinalOutcomeSerializer

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        
        # Calculate Evidence Confidence Score
        confidence = calculate_outcome_confidence(data)
        data['confidence_score'] = confidence['confidence_score']
        
        serializer = self.get_serializer(data=data)
        serializer.is_validate_or_fail = True
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        headers = self.get_success_headers(serializer.data)
        res_data = serializer.data
        res_data['confidence_details'] = confidence
        return Response(res_data, status=status.HTTP_201_CREATED, headers=headers)


@api_view(['GET'])
def executive_summary_analytics(request):
    state = request.query_params.get('state')
    farmers_qs = Farmer.objects.all()
    if state:
        farmers_qs = farmers_qs.filter(state__iexact=state)

    total_farmers = farmers_qs.count()
    avg_income = farmers_qs.aggregate(Avg('current_income'))['current_income__avg'] or 0.0
    avg_tech_adoption = farmers_qs.aggregate(Avg('tech_adoption_score'))['tech_adoption_score__avg'] or 0.0
    
    total_trainings = TrainingProgram.objects.count()
    total_enrollments = Enrollment.objects.count()
    completed_enrollments = Enrollment.objects.filter(status='Completed').count()

    # Skill Gap Summary across farmers
    farmers = farmers_qs[:100]
    all_gaps = [calculate_skill_gaps(f) for f in farmers]
    
    domain_avg_gaps = {}
    for domain in DOMAINS:
        domain_avg_gaps[domain] = round(sum(g.get(domain, 0) for g in all_gaps) / max(1, len(all_gaps)), 1)

    # Distribution breakdown: If state is selected, show district-level breakdown of that state
    if state:
        state_counts = list(
            farmers_qs.values('district')
            .annotate(count=Count('id'), avg_income=Avg('current_income'))
            .order_by('-count')
        )
        for sc in state_counts:
            sc['state'] = sc.pop('district')
    else:
        state_counts = list(
            Farmer.objects.values('state')
            .annotate(count=Count('id'), avg_income=Avg('current_income'))
            .order_by('-count')
        )

    # Crop distribution
    crop_counts = list(farmers_qs.values('crop').annotate(count=Count('id')).order_by('-count'))

    return Response({
        'kpis': {
            'total_farmers': total_farmers,
            'avg_annual_income_inr': round(avg_income, 2),
            'avg_tech_adoption_score': round(avg_tech_adoption, 1),
            'total_trainings_available': total_trainings,
            'total_enrollments': total_enrollments,
            'completion_rate_pct': round((completed_enrollments / max(1, total_enrollments)) * 100, 1)
        },
        'domain_skill_gaps': domain_avg_gaps,
        'state_distribution': state_counts,
        'crop_distribution': crop_counts
    })


@api_view(['GET'])
def segmentation_analytics(request):
    state = request.query_params.get('state')
    farmers = Farmer.objects.all()
    if state:
        farmers = farmers.filter(state__iexact=state)

    clusters = {'Cluster A': 0, 'Cluster B': 0, 'Cluster C': 0, 'Cluster D': 0}
    
    for f in farmers:
        c_code, _ = segment_farmer(f)
        clusters[c_code] = clusters.get(c_code, 0) + 1

    insights = get_cluster_insights()
    data = []
    total = max(1, len(farmers))
    
    for c_code, count in clusters.items():
        info = insights.get(c_code, {})
        data.append({
            'cluster_code': c_code,
            'name': info.get('name', c_code),
            'count': count,
            'percentage': round((count / total) * 100, 1),
            'description': info.get('desc', ''),
            'strategy': info.get('strategy', '')
        })
        
    return Response({'clusters': data})


@api_view(['POST'])
def run_policy_simulator(request):
    population_size = int(request.data.get('target_population_size', 5000))
    state = request.data.get('state', '')
    district = request.data.get('district', '')
    crop = request.data.get('crop', '')
    program_id = request.data.get('program_id')

    qs = Farmer.objects.all()
    if state:
        qs = qs.filter(state__iexact=state)
    if district:
        qs = qs.filter(district__iexact=district)
    if crop:
        qs = qs.filter(crop__iexact=crop)

    try:
        program = TrainingProgram.objects.get(id=program_id) if program_id else TrainingProgram.objects.first()
    except TrainingProgram.DoesNotExist:
        program = TrainingProgram.objects.first()

    simulation = run_what_if_simulation(qs, program, population_size)
    return Response({'simulation': simulation})


@api_view(['GET'])
def roi_analytics(request):
    programs = TrainingProgram.objects.all()
    roi_list = []
    
    for p in programs:
        enrollments = Enrollment.objects.filter(program=p)
        total_participants = enrollments.count()
        completed = enrollments.filter(status='Completed').count()
        
        total_cost = total_participants * p.cost_per_farmer
        est_economic_impact = total_cost * p.historical_roi_multiplier * 1.8
        
        roi_list.append({
            'program_id': p.id,
            'code': p.code,
            'title': p.title,
            'category': p.category,
            'cost_per_farmer': p.cost_per_farmer,
            'participants_count': total_participants,
            'completion_rate_pct': round((completed / max(1, total_participants)) * 100, 1) if total_participants else 88.0,
            'roi_multiplier': p.historical_roi_multiplier,
            'estimated_economic_impact_inr': est_economic_impact
        })
        
    return Response({'roi_analytics': roi_list})
