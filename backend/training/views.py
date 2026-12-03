from rest_framework import viewsets, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from farmers.models import Farmer
from .models import TrainingProgram, TrainingEnrollment

class TrainingProgramViewSet(viewsets.ModelViewSet):
    queryset = TrainingProgram.objects.all().order_by('-id')
    permission_classes = [permissions.AllowAny]

    def list(self, request, *args, **kwargs):
        programs = self.get_queryset()
        data = [{
            'id': p.id,
            'code': p.code,
            'title': p.title,
            'description': p.description,
            'duration_weeks': p.duration_weeks,
            'difficulty': p.difficulty,
            'cost': p.cost,
            'provider_name': p.provider_name,
            'eligible_crops': p.eligible_crops,
            'historical_roi_multiplier': p.historical_roi_multiplier
        } for p in programs]
        return Response(data)


class TrainingEnrollmentViewSet(viewsets.ModelViewSet):
    queryset = TrainingEnrollment.objects.all().order_by('-id')
    permission_classes = [permissions.AllowAny]

    def list(self, request, *args, **kwargs):
        enrollments = self.get_queryset()
        data = [{
            'id': e.id,
            'farmer_id': e.farmer.farmer_id,
            'farmer_name': e.farmer.name,
            'program_title': e.program.title,
            'status': e.status,
            'enrolled_date': str(e.enrolled_date),
            'attendance_pct': e.attendance_pct,
            'last_attendance': e.last_attendance_status,
            'assessment_score': e.assessment_score,
            'passed': e.passed,
            'certificate_id': e.certificate_id
        } for e in enrollments]
        return Response(data)

    def create(self, request, *args, **kwargs):
        farmer_id = request.data.get('farmer_id')
        program_id = request.data.get('program_id')

        # Support both numeric pk and farmer_id string (e.g. 'F10482')
        farmer = None
        try:
            pk = int(farmer_id)
            farmer = Farmer.objects.filter(id=pk).first() or Farmer.objects.filter(farmer_id=str(farmer_id)).first()
        except (TypeError, ValueError):
            farmer = Farmer.objects.filter(farmer_id=str(farmer_id)).first()

        program = TrainingProgram.objects.filter(id=program_id).first()

        if not farmer or not program:
            return Response({'error': 'Farmer or Program not found'}, status=status.HTTP_404_NOT_FOUND)

        enrollment, created = TrainingEnrollment.objects.get_or_create(
            farmer=farmer,
            program=program,
            defaults={'status': 'Enrolled'}
        )

        return Response({
            'message': 'Enrolled successfully!',
            'enrollment_id': enrollment.id,
            'farmer': farmer.name,
            'program': program.title,
            'status': enrollment.status
        }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def mark_trainee_attendance(request):
    """
    Function 34 — Attendance Tracking (Present, Absent, Partial)
    """
    enrollment_id = request.data.get('enrollment_id')
    status_choice = request.data.get('attendance_status', 'Present') # Present, Absent, Partial

    try:
        enrollment = TrainingEnrollment.objects.get(id=enrollment_id)
    except TrainingEnrollment.DoesNotExist:
        return Response({'error': 'Enrollment record not found'}, status=status.HTTP_404_NOT_FOUND)

    enrollment.last_attendance_status = status_choice
    if status_choice == 'Present':
        enrollment.attendance_pct = min(100.0, enrollment.attendance_pct + 5.0)
    elif status_choice == 'Absent':
        enrollment.attendance_pct = max(0.0, enrollment.attendance_pct - 15.0)
    elif status_choice == 'Partial':
        enrollment.attendance_pct = max(0.0, enrollment.attendance_pct - 5.0)

    enrollment.save()

    return Response({
        'enrollment_id': enrollment.id,
        'farmer_name': enrollment.farmer.name,
        'attendance_status': status_choice,
        'attendance_pct': enrollment.attendance_pct
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def certify_trainee(request):
    """
    Function 35 — Assessment & Certification Generator
    Stores assessment score, pass/fail, digital certificate ID.
    """
    enrollment_id = request.data.get('enrollment_id')
    score = int(request.data.get('assessment_score', 80))

    try:
        enrollment = TrainingEnrollment.objects.get(id=enrollment_id)
    except TrainingEnrollment.DoesNotExist:
        return Response({'error': 'Enrollment record not found'}, status=status.HTTP_404_NOT_FOUND)

    passed = score >= 60
    certificate_id = f"CERT-{enrollment.program.code}-{enrollment.id:04d}" if passed else None

    enrollment.assessment_score = score
    enrollment.passed = passed
    enrollment.certificate_id = certificate_id
    if passed:
        enrollment.status = 'Completed'

    enrollment.save()

    return Response({
        'enrollment_id': enrollment.id,
        'farmer_name': enrollment.farmer.name,
        'program': enrollment.program.title,
        'assessment_score': score,
        'passed': passed,
        'certificate_id': certificate_id,
        'status': enrollment.status
    })
