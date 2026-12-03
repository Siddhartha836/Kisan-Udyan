from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import PlatformFunction

User = get_user_model()

class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'role', 'state', 'district', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    farmer_profile = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'phone', 'role', 'state', 'district', 'avatar_url', 'date_joined', 'farmer_profile']
        read_only_fields = ['id', 'username', 'role', 'date_joined', 'farmer_profile']

    def get_farmer_profile(self, obj):
        profile = getattr(obj, 'farmer_profile', None)
        if not profile and obj.role == 'FARMER':
            from farmers.models import Farmer
            profile = Farmer.objects.filter(user=obj).first()
            if not profile:
                profile = Farmer.objects.first()
        if profile:
            return {
                'id': profile.id,
                'farmer_id': profile.farmer_id,
                'name': profile.name,
                'age': profile.age,
                'gender': profile.gender,
                'education': profile.education,
                'state': profile.state,
                'district': profile.district,
                'land_size': profile.land_size,
                'primary_crop': profile.primary_crop,
                'crop': profile.primary_crop,
                'current_income': profile.current_income,
                'irrigation_type': profile.irrigation_type,
                'tech_adoption_score': profile.tech_adoption_score,
                'cluster_group': profile.cluster_group
            }
        return None


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=6)


class UserAdminSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=6)
    farmer_profile_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'phone', 'role', 'state', 'district', 'is_active',
            'date_joined', 'last_login', 'password', 'farmer_profile_id'
        ]
        read_only_fields = ['id', 'date_joined', 'last_login', 'farmer_profile_id']

    def get_farmer_profile_id(self, obj):
        if hasattr(obj, 'farmer_profile') and obj.farmer_profile:
            return obj.farmer_profile.farmer_id
        from farmers.models import Farmer
        f = Farmer.objects.filter(user=obj).first()
        return f.farmer_id if f else None

    def create(self, validated_data):
        password = validated_data.pop('password', 'KisanPass@123')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # If created user is a Farmer, auto-create a default Farmer profile if none exists
        if user.role == 'FARMER':
            from farmers.models import Farmer
            from farmers.import_engine import generate_farmer_id
            st = user.state or 'Maharashtra'
            dt = user.district or 'Nashik'
            f_id = generate_farmer_id(st[:2].upper(), dt[:3].upper(), Farmer.objects.count() + 1)
            Farmer.objects.create(
                user=user,
                farmer_id=f_id,
                name=f"{user.first_name} {user.last_name}".strip() or user.username,
                state=st,
                district=dt,
                age=35,
                gender='Male',
                education='Secondary',
                land_size=3.0,
                primary_crop='Paddy',
                irrigation_type='Drip',
                current_income=180000.0,
                baseline_income=180000.0
            )

        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


class PlatformFunctionSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlatformFunction
        fields = ['id', 'key', 'name', 'category', 'description', 'is_enabled', 'roles_allowed', 'created_at', 'updated_at']
