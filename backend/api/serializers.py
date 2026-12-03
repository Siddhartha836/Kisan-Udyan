from rest_framework import serializers
from .models import Farmer, Skill, FarmerSkill, TrainingProgram, Enrollment, LongitudinalOutcome
from .ml_engine.skill_gap import calculate_skill_gaps
from .ml_engine.segmentation import segment_farmer

class SkillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Skill
        fields = '__all__'


class FarmerSkillSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source='skill.name', read_only=True)
    skill_category = serializers.CharField(source='skill.category', read_only=True)

    class Meta:
        model = FarmerSkill
        fields = ['id', 'skill', 'skill_name', 'skill_category', 'proficiency_level', 'certified']


class TrainingProgramSerializer(serializers.ModelSerializer):
    class Meta:
        model = TrainingProgram
        fields = '__all__'


class LongitudinalOutcomeSerializer(serializers.ModelSerializer):
    program_title = serializers.CharField(source='program.title', read_only=True)
    farmer_name = serializers.CharField(source='farmer.name', read_only=True)

    class Meta:
        model = LongitudinalOutcome
        fields = '__all__'


class EnrollmentSerializer(serializers.ModelSerializer):
    program_details = TrainingProgramSerializer(source='program', read_only=True)

    class Meta:
        model = Enrollment
        fields = '__all__'


class FarmerSerializer(serializers.ModelSerializer):
    skills = FarmerSkillSerializer(many=True, read_only=True)
    skill_gaps = serializers.SerializerMethodField()
    cluster_info = serializers.SerializerMethodField()

    class Meta:
        model = Farmer
        fields = '__all__'

    def get_skill_gaps(self, obj):
        existing = {}
        if hasattr(obj, 'skills'):
            for fs in obj.skills.all():
                if hasattr(fs, 'skill') and fs.skill:
                    existing[fs.skill.category] = fs.proficiency_level
        return calculate_skill_gaps(obj, existing)

    def get_cluster_info(self, obj):
        cluster_code, cluster_name = segment_farmer(obj)
        return {'code': cluster_code, 'name': cluster_name}
