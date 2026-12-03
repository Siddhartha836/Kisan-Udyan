from rest_framework import serializers
from .models import Farmer, State, District

class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = State
        fields = '__all__'


class DistrictSerializer(serializers.ModelSerializer):
    state_name = serializers.CharField(source='state.name', read_only=True)

    class Meta:
        model = District
        fields = ['id', 'state', 'state_name', 'code', 'name']


class FarmerMasterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Farmer
        fields = '__all__'


class FarmerRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Farmer
        fields = [
            'name', 'age', 'gender', 'education',
            'state', 'district', 'block', 'village',
            'land_size', 'primary_crop', 'irrigation_type',
            'current_income', 'occupation', 'tech_adoption_score'
        ]
