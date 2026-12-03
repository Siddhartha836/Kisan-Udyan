from django.db import models
from farmers.models import Farmer

def get_proficiency_label(score):
    if score <= 30:
        return 'Beginner'
    elif score <= 60:
        return 'Intermediate'
    elif score <= 80:
        return 'Advanced'
    else:
        return 'Expert'

class Skill(models.Model):
    CATEGORY_CHOICES = [
        ('Digital Agriculture', 'Digital Agriculture'),
        ('Post-Harvest Management', 'Post-Harvest Management'),
        ('Smart Irrigation', 'Smart Irrigation'),
        ('Organic Farming', 'Organic Farming'),
        ('Farm Machinery', 'Farm Machinery'),
        ('Digital Marketing', 'Digital Marketing'),
        ('Food Processing', 'Food Processing'),
        ('Export Standards', 'Export Standards'),
        ('Basic Farming', 'Basic Farming'),
    ]

    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES)
    description = models.TextField(blank=True)
    benchmark_score = models.IntegerField(default=75, help_text="Required skill score 0-100")

    def __str__(self):
        return f"{self.name} ({self.category})"


class FarmerSkill(models.Model):
    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='master_skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE)
    skill_level = models.IntegerField(default=2, help_text="Level 1 to 10")
    assessment_score = models.IntegerField(default=45, help_text="0 to 100")
    verified = models.BooleanField(default=False)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('farmer', 'skill')

    @property
    def proficiency_label(self):
        return get_proficiency_label(self.assessment_score)

    def __str__(self):
        return f"{self.farmer.name} - {self.skill.name}: {self.assessment_score}/100 ({self.proficiency_label})"
