from django.db import models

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

    CLUSTER_CHOICES = [
        ('Cluster A', 'High-Potential Adopters'),
        ('Cluster B', 'Low-Skill High-Risk'),
        ('Cluster C', 'High-Performing Adopters'),
        ('Cluster D', 'Traditional Farming Dependent'),
    ]

    farmer_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='Male')
    education = models.CharField(max_length=30, choices=EDUCATION_CHOICES, default='Secondary')
    state = models.CharField(max_length=50)
    district = models.CharField(max_length=50)
    land_size = models.FloatField(help_text="Land size in acres")
    crop = models.CharField(max_length=50)
    irrigation_type = models.CharField(max_length=50, default='Traditional')
    production_tonnes = models.FloatField(default=0.0)
    current_income = models.FloatField(help_text="Annual income in INR")
    tech_adoption_score = models.FloatField(default=50.0, help_text="0 to 100")
    cluster_group = models.CharField(max_length=30, choices=CLUSTER_CHOICES, default='Cluster D')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.farmer_id} - {self.name} ({self.district}, {self.state})"


class Skill(models.Model):
    CATEGORY_CHOICES = [
        ('Digital Agriculture', 'Digital Agriculture'),
        ('Post-Harvest Management', 'Post-Harvest Management'),
        ('Smart Irrigation', 'Smart Irrigation'),
        ('Market Access', 'Market Access'),
        ('Export Standards', 'Export Standards'),
        ('Basic Farming', 'Basic Farming'),
    ]

    code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=40, choices=CATEGORY_CHOICES)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.name} ({self.category})"


class FarmerSkill(models.Model):
    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE)
    proficiency_level = models.IntegerField(default=1, help_text="Level 1 to 10")
    certified = models.BooleanField(default=False)

    class Meta:
        unique_together = ('farmer', 'skill')

    def __str__(self):
        return f"{self.farmer.name} - {self.skill.name}: Level {self.proficiency_level}"


class TrainingProgram(models.Model):
    code = models.CharField(max_length=20, unique=True)
    title = models.CharField(max_length=150)
    category = models.CharField(max_length=50)
    target_crop = models.CharField(max_length=100)
    duration_weeks = models.IntegerField(default=4)
    provider_name = models.CharField(max_length=100)
    cost_per_farmer = models.FloatField(default=2500.0)
    historical_roi_multiplier = models.FloatField(default=2.0)
    description = models.TextField(blank=True)

    def __str__(self):
        return f"{self.code} - {self.title}"


class Enrollment(models.Model):
    STATUS_CHOICES = [
        ('Enrolled', 'Enrolled'),
        ('In Progress', 'In Progress'),
        ('Completed', 'Completed'),
        ('Dropped Out', 'Dropped Out'),
    ]

    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='enrollments')
    program = models.ForeignKey(TrainingProgram, on_delete=models.CASCADE)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Enrolled')
    enrolled_date = models.DateField(auto_now_add=True)
    completed_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.farmer.name} -> {self.program.title} ({self.status})"


class LongitudinalOutcome(models.Model):
    CHECKPOINT_CHOICES = [
        ('1M', '1 Month Checkpoint'),
        ('3M', '3 Month Checkpoint'),
        ('6M', '6 Month Checkpoint'),
        ('12M', '12 Month Checkpoint'),
        ('24M', '24 Month Checkpoint'),
    ]

    EVIDENCE_CHOICES = [
        ('Self Declaration', 'Self Declaration'),
        ('Supporting Receipt', 'Supporting Receipt'),
        ('Provider Audit', 'Provider Audit'),
        ('Third Party Inspection', 'Third Party Inspection'),
    ]

    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='outcomes')
    program = models.ForeignKey(TrainingProgram, on_delete=models.CASCADE)
    checkpoint = models.CharField(max_length=10, choices=CHECKPOINT_CHOICES)
    income_after = models.FloatField(help_text="Income at checkpoint")
    skill_adoption_pct = models.FloatField(help_text="Adoption score 0-100%")
    self_employed = models.BooleanField(default=True)
    evidence_type = models.CharField(max_length=30, choices=EVIDENCE_CHOICES, default='Self Declaration')
    confidence_score = models.FloatField(default=75.0, help_text="0 to 100%")
    updated_at = models.DateField(auto_now=True)

    def __str__(self):
        return f"{self.farmer.farmer_id} - {self.checkpoint} Outcome: +{self.income_after - self.farmer.current_income:.0f}"
