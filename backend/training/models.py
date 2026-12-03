from django.db import models
from django.conf import settings
from farmers.models import Farmer
from skills.models import Skill

class TrainingProgram(models.Model):
    DIFFICULTY_CHOICES = [
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
        ('Expert', 'Expert'),
    ]

    code = models.CharField(max_length=20, unique=True)
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=50, default='Agriculture')
    description = models.TextField(blank=True)
    duration_weeks = models.IntegerField(default=4)
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES, default='Intermediate')
    cost = models.FloatField(default=2500.0, help_text="Cost per farmer in INR")
    
    provider_name = models.CharField(max_length=100)
    provider_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='managed_programs')
    
    skills = models.ManyToManyField(Skill, blank=True, related_name='training_programs')
    eligible_crops = models.CharField(max_length=200, default='All Crops')
    historical_roi_multiplier = models.FloatField(default=2.2)

    def __str__(self):
        return f"{self.code} - {self.title} ({self.provider_name})"


class TrainingEnrollment(models.Model):
    STATUS_CHOICES = [
        ('Enrolled', 'Enrolled'),
        ('In Progress', 'In Progress'),
        ('Completed', 'Completed'),
        ('Dropped Out', 'Dropped Out'),
    ]

    ATTENDANCE_CHOICES = [
        ('Present', 'Present'),
        ('Absent', 'Absent'),
        ('Partial', 'Partial'),
    ]

    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='master_enrollments')
    program = models.ForeignKey(TrainingProgram, on_delete=models.CASCADE, related_name='enrollments')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Enrolled')
    enrolled_date = models.DateField(auto_now_add=True)
    completed_date = models.DateField(null=True, blank=True)
    
    # Function 34: Attendance tracking
    attendance_pct = models.FloatField(default=100.0, help_text="0 to 100%")
    last_attendance_status = models.CharField(max_length=15, choices=ATTENDANCE_CHOICES, default='Present')
    
    # Function 35: Assessment & certification
    assessment_score = models.IntegerField(null=True, blank=True, help_text="0 to 100")
    passed = models.BooleanField(default=False)
    certificate_id = models.CharField(max_length=50, blank=True, null=True, help_text="Format: CERT-TRN101-0001")

    def __str__(self):
        return f"{self.farmer.name} -> {self.program.title} ({self.status})"
