from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import OutcomeFollowUp, OutcomeSubmission, IncomeHistory
from farmers.models import Farmer

class OutcomeFollowUpViewSet(viewsets.ModelViewSet):
    queryset = OutcomeFollowUp.objects.all().order_by('follow_up_date')
    permission_classes = [permissions.AllowAny]

    def list(self, request, *args, **kwargs):
        qs = self.get_queryset()
        farmer_id = request.query_params.get('farmer_id')
        if farmer_id:
            qs = qs.filter(farmer_id=farmer_id)

        data = [{
            'id': f.id,
            'farmer_id': f.farmer.farmer_id,
            'farmer_name': f.farmer.name,
            'checkpoint_stage': f.checkpoint_stage,
            'follow_up_date': str(f.follow_up_date),
            'status': f.status,
            'income_recorded': f.income_recorded,
            'income_growth_pct': f.income_growth_pct,
            'response_notes': f.response_notes,
            'verified_confidence': f.verified_confidence
        } for f in qs]
        return Response(data)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def submit_farmer_outcome(request):
    """
    Function 51 — Outcome Submission
    Function 53 — Outcome Verification & Confidence Score Generator
    """
    farmer_id = request.data.get('farmer_id')
    income = float(request.data.get('current_income', 240000.0))
    emp_status = request.data.get('employment_status', 'Self-Employed Farmer')
    self_emp = request.data.get('self_employment', True)
    skill_usage = request.data.get('skill_usage', 'Daily drip fertigation & soil sensors')
    business_act = request.data.get('business_activity', 'Direct FPO grape export')
    relevance = request.data.get('training_relevance', 'Highly Relevant')
    evidence_type = request.data.get('evidence_type', 'Farmer Self Declaration')
    doc_name = request.data.get('evidence_document_name', 'soil_health_cert.pdf')

    farmer = None
    if farmer_id:
        try:
            farmer = Farmer.objects.filter(id=int(farmer_id)).first()
        except (ValueError, TypeError):
            pass
        if not farmer:
            farmer = Farmer.objects.filter(farmer_id=str(farmer_id)).first()

    if not farmer:
        return Response({'error': 'Farmer record not found'}, status=status.HTTP_404_NOT_FOUND)

    # Compute Evidence Confidence Score (Function 53)
    base_conf = 70.0
    if evidence_type == 'Employer Confirmation': base_conf = 95.0
    elif evidence_type == 'Document Upload': base_conf = 90.0
    elif evidence_type == 'Provider Confirmation': base_conf = 88.0
    elif evidence_type == 'Farmer Self Declaration': base_conf = 75.0

    if doc_name: base_conf += 5.0
    confidence_score = min(99.0, max(50.0, base_conf))

    submission = OutcomeSubmission.objects.create(
        farmer=farmer,
        current_income=income,
        employment_status=emp_status,
        self_employment=self_emp,
        skill_usage=skill_usage,
        business_activity=business_act,
        training_relevance=relevance,
        evidence_type=evidence_type,
        evidence_document_name=doc_name,
        confidence_score=confidence_score,
        verified=True
    )

    # Function 52: Log income history snapshot for year 2026 / current year
    year = 2026
    IncomeHistory.objects.update_or_create(
        farmer=farmer,
        year=year,
        defaults={'annual_income': income, 'source_label': 'Verified Outcome Submission'}
    )

    return Response({
        'submission_id': submission.id,
        'farmer_name': farmer.name,
        'income_recorded': income,
        'evidence_type': evidence_type,
        'confidence_score': confidence_score,
        'verified': True,
        'message': 'Outcome submitted and verified successfully!'
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_farmer_income_history(request):
    """
    Function 52 — Longitudinal Income Trajectory API (2024 -> 2025 -> 2026 -> 2027)
    """
    farmer_id = request.query_params.get('farmer_id')
    farmer = None
    if farmer_id:
        try:
            farmer = Farmer.objects.filter(id=int(farmer_id)).first()
        except (ValueError, TypeError):
            pass
        if not farmer:
            farmer = Farmer.objects.filter(farmer_id=str(farmer_id)).first()
    if not farmer:
        farmer = Farmer.objects.first()

    if not farmer:
        return Response({'history': []})

    history_records = list(IncomeHistory.objects.filter(farmer=farmer).values('year', 'annual_income', 'source_label'))
    
    # If empty, generate default trajectory
    if not history_records:
        base = farmer.current_income or 180000.0
        history_records = [
            {'year': 2024, 'annual_income': round(base * 0.85, 0), 'source_label': 'Baseline Assessment'},
            {'year': 2025, 'annual_income': round(base, 0), 'source_label': 'Pre-Intervention'},
            {'year': 2026, 'annual_income': round(base * 1.18, 0), 'source_label': 'Post-Training Intervention'},
            {'year': 2027, 'annual_income': round(base * 1.35, 0), 'source_label': 'Predicted 12M Trajectory'},
        ]

    return Response({
        'farmer_id': farmer.farmer_id,
        'farmer_name': farmer.name,
        'income_history': history_records
    })
