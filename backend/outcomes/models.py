from django.db import models
from farmers.models import Farmer
from training.models import TrainingEnrollment

class OutcomeFollowUp(models.Model):
    CHECKPOINT_CHOICES = [
        ('1_month', '1 Month Follow-up'),
        ('3_months', '3 Months Follow-up'),
        ('6_months', '6 Months Follow-up'),
        ('12_months', '12 Months Follow-up'),
    ]

    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Completed', 'Completed'),
        ('Overdue', 'Overdue'),
    ]

    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='follow_ups')
    enrollment = models.ForeignKey(TrainingEnrollment, on_delete=models.SET_NULL, null=True, blank=True, related_name='follow_ups')
    checkpoint_stage = models.CharField(max_length=20, choices=CHECKPOINT_CHOICES, default='1_month')
    follow_up_date = models.DateField()
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='Pending')
    
    income_recorded = models.FloatField(null=True, blank=True, help_text="Verified annual income in INR")
    income_growth_pct = models.FloatField(default=0.0)
    response_notes = models.TextField(blank=True, default="Farmer adopted drip fertigation technology successfully.")
    verified_confidence = models.FloatField(default=85.0, help_text="Evidence confidence score 0-100%")

    def __str__(self):
        return f"{self.farmer.name} - {self.checkpoint_stage} ({self.status})"


class IncomeHistory(models.Model):
    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='income_history')
    year = models.IntegerField(help_text="e.g. 2025")
    annual_income = models.FloatField(help_text="Income in INR")
    source_label = models.CharField(max_length=50, default="Farm Production & Direct Sales")
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('farmer', 'year')
        ordering = ['year']

    def __str__(self):
        return f"{self.farmer.name} - {self.year}: ₹{self.annual_income:,.0f}"


class OutcomeSubmission(models.Model):
    EVIDENCE_CHOICES = [
        ('Employer Confirmation', 'Employer Confirmation'),
        ('Document Upload', 'Document Upload'),
        ('Farmer Self Declaration', 'Farmer Self Declaration'),
        ('Provider Confirmation', 'Provider Confirmation'),
    ]

    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, related_name='outcome_submissions')
    enrollment = models.ForeignKey(TrainingEnrollment, on_delete=models.SET_NULL, null=True, blank=True)
    
    current_income = models.FloatField()
    employment_status = models.CharField(max_length=50, default='Self-Employed Farmer')
    self_employment = models.BooleanField(default=True)
    skill_usage = models.CharField(max_length=100, default='Daily drip fertigation & soil sensors')
    business_activity = models.CharField(max_length=100, default='Direct FPO grape export')
    training_relevance = models.CharField(max_length=50, default='Highly Relevant')

    evidence_type = models.CharField(max_length=50, choices=EVIDENCE_CHOICES, default='Farmer Self Declaration')
    evidence_document_name = models.CharField(max_length=150, blank=True, null=True, default='soil_health_cert.pdf')
    confidence_score = models.FloatField(default=85.0, help_text="Generated Evidence Confidence Score 0-100%")
    verified = models.BooleanField(default=True)
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.farmer.name} - Outcome Submission (Confidence: {self.confidence_score}%)"
