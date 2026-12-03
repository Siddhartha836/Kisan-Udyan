from django.db import models
from django.conf import settings

class State(models.Model):
    code = models.CharField(max_length=10, unique=True)
    name = models.CharField(max_length=50, unique=True)

    def __str__(self):
        return f"{self.name} ({self.code})"


class District(models.Model):
    state = models.ForeignKey(State, on_delete=models.CASCADE, related_name='districts')
    code = models.CharField(max_length=10)
    name = models.CharField(max_length=50)

    class Meta:
        unique_together = ('state', 'name')

    def __str__(self):
        return f"{self.name}, {self.state.name}"


class Farmer(models.Model):
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]

    EDUCATION_CHOICES = [
        ('Primary', 'Primary'),
        ('Secondary', 'Secondary'),
        ('Higher Secondary', 'Higher Secondary'),
        ('Graduate', 'Graduate'),
        ('Post Graduate', 'Post Graduate'),
    ]

    farmer_id = models.CharField(max_length=30, unique=True, help_text="Format: KS-MH-NAS-000001")
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='farmer_profile')
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='Male')
    education = models.CharField(max_length=30, choices=EDUCATION_CHOICES, default='Secondary')
    
    state = models.CharField(max_length=50)
    district = models.CharField(max_length=50)
    block = models.CharField(max_length=50, default='Central')
    village = models.CharField(max_length=50, default='Gram')
    
    land_size = models.FloatField(help_text="Land size in acres")
    primary_crop = models.CharField(max_length=50, help_text="Crop name e.g. Grapes")
    irrigation_type = models.CharField(max_length=50, default='Traditional')
    production_tonnes = models.FloatField(default=0.0)
    
    current_income = models.FloatField(help_text="Annual income in INR")
    occupation = models.CharField(max_length=50, default='Agriculture')
    tech_adoption_score = models.FloatField(default=50.0, help_text="0 to 100")
    cluster_group = models.CharField(max_length=30, default='Cluster D')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.farmer_id} - {self.name} ({self.district}, {self.state})"
