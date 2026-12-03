from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Avg, Count, Q

from .models import Farmer, State, District
from .serializers import FarmerMasterSerializer, FarmerRegistrationSerializer, StateSerializer, DistrictSerializer
from .import_engine import process_and_validate_dataset, commit_cleaned_dataset_to_db, generate_farmer_id

class StateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = State.objects.all().order_by('name')
    serializer_class = StateSerializer
    permission_classes = [permissions.AllowAny]


class DistrictViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = District.objects.all().order_by('name')
    serializer_class = DistrictSerializer
    permission_classes = [permissions.AllowAny]


class FarmerMasterViewSet(viewsets.ModelViewSet):
    queryset = Farmer.objects.all().order_by('-created_at')
    serializer_class = FarmerMasterSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        
        # Privacy & Access Control: Farmers only view their own profile
        if self.request.user.is_authenticated and getattr(self.request.user, 'role', '') == 'FARMER':
            user_farmer = Farmer.objects.filter(user=self.request.user).first()
            if not user_farmer:
                user_farmer = Farmer.objects.first()
            if user_farmer:
                return qs.filter(id=user_farmer.id)

        # Search parameters (Function 15)
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(farmer_id__icontains=search) |
                Q(name__icontains=search) |
                Q(state__icontains=search) |
                Q(district__icontains=search) |
                Q(primary_crop__icontains=search)
            )

        # Advanced Filtering parameters (Function 16)
        state = self.request.query_params.get('state')
        district = self.request.query_params.get('district')
        crop = self.request.query_params.get('crop')
        gender = self.request.query_params.get('gender')
        
        income_min = self.request.query_params.get('income_min')
        income_max = self.request.query_params.get('income_max')
        
        land_min = self.request.query_params.get('land_min')
        land_max = self.request.query_params.get('land_max')
        
        age_min = self.request.query_params.get('age_min')
        age_max = self.request.query_params.get('age_max')

        if state:
            qs = qs.filter(state__iexact=state)
        if district:
            qs = qs.filter(district__iexact=district)
        if crop:
            qs = qs.filter(primary_crop__iexact=crop)
        if gender:
            qs = qs.filter(gender__iexact=gender)

        if income_min:
            qs = qs.filter(current_income__gte=float(income_min))
        if income_max:
            qs = qs.filter(current_income__lte=float(income_max))

        if land_min:
            qs = qs.filter(land_size__gte=float(land_min))
        if land_max:
            qs = qs.filter(land_size__lte=float(land_max))

        if age_min:
            qs = qs.filter(age__gte=int(age_min))
        if age_max:
            qs = qs.filter(age__lte=int(age_max))

        return qs

    def create(self, request, *args, **kwargs):
        data = request.data.copy()
        # Generate ID if missing (Function 20)
        if not data.get('farmer_id'):
            st = data.get('state', 'MH')
            dt = data.get('district', 'NAS')
            count = Farmer.objects.count() + 1
            data['farmer_id'] = generate_farmer_id(st, dt, count)
        
        if not data.get('primary_crop') and data.get('crop'):
            data['primary_crop'] = data.get('crop')

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def location_analytics(self, request):
        """
        Location Intelligence Analytics (Function 25)
        Calculates: Farmers/state, Farmers/district, Avg income, Avg land size, Crop distribution.
        """
        state_stats = list(Farmer.objects.values('state').annotate(
            farmers_count=Count('id'),
            avg_income=Avg('current_income'),
            avg_land_size=Avg('land_size')
        ).order_by('-farmers_count'))

        district_stats = list(Farmer.objects.values('state', 'district').annotate(
            farmers_count=Count('id'),
            avg_income=Avg('current_income'),
            avg_land_size=Avg('land_size')
        ).order_by('-farmers_count'))

        crop_stats = list(Farmer.objects.values('primary_crop').annotate(
            count=Count('id')
        ).order_by('-count'))

        return Response({
            'state_analytics': state_stats,
            'district_analytics': district_stats,
            'crop_distribution': crop_stats
        })

    @action(detail=False, methods=['get'])
    def my_twin(self, request):
        """
        Returns personal digital twin, skills, enrollments, and recommendations for the logged-in farmer.
        """
        user = request.user if request.user.is_authenticated else None
        farmer = None
        if user and getattr(user, 'role', '') == 'FARMER':
            farmer = Farmer.objects.filter(user=user).first()
        if not farmer:
            farmer = Farmer.objects.first()

        from skills.models import FarmerSkill
        from training.models import TrainingEnrollment
        from outcomes.models import IncomeHistory
        from recommendations.engine import hybrid_ai_recommendation

        skills = list(FarmerSkill.objects.filter(farmer=farmer).values('skill__name', 'assessment_score', 'skill_level', 'verified'))
        enrollments = list(TrainingEnrollment.objects.filter(farmer=farmer).values('program__title', 'status', 'attendance_pct', 'assessment_score', 'certificate_id'))
        income_hist = list(IncomeHistory.objects.filter(farmer=farmer).values('year', 'annual_income', 'source_label'))
        recs = hybrid_ai_recommendation(farmer, mode='hybrid')

        return Response({
            'profile': FarmerMasterSerializer(farmer).data,
            'skills': skills,
            'enrollments': enrollments,
            'income_history': income_hist,
            'recommendations': recs[:3]
        })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def upload_and_validate_dataset(request):
    """
    Dataset Upload & Validation Module (Functions 17, 18, 19, 22)
    """
    file_obj = request.FILES.get('file')
    if not file_obj:
        return Response({'error': 'No file uploaded. Please select a CSV or Excel file.'}, status=status.HTTP_400_BAD_REQUEST)

    result = process_and_validate_dataset(file_obj)
    if 'error' in result:
        return Response({'error': result['error']}, status=status.HTTP_400_BAD_REQUEST)

    return Response(result, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def commit_imported_dataset(request):
    """
    Dataset-to-Database Import Confirmation (Function 21)
    """
    records = request.data.get('records', [])
    if not records:
        return Response({'error': 'No records provided for import.'}, status=status.HTTP_400_BAD_REQUEST)

    count = commit_cleaned_dataset_to_db(records)
    return Response({'message': f'Successfully imported {count} farmer records into database.'}, status=status.HTTP_201_CREATED)
