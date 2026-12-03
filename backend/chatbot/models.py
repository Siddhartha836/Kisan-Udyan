from django.db import models
from django.conf import settings

class GovernmentScheme(models.Model):
    CATEGORY_CHOICES = [
        ('Income Support', 'Income Support & Subsidies'),
        ('Crop Insurance', 'Crop Insurance & Risk Mitigation'),
        ('Irrigation & Water', 'Irrigation & Water Management'),
        ('Soil Health', 'Soil Health & Fertility'),
        ('Credit & Loans', 'Credit, Loans & Financial Inclusion'),
        ('Machinery & Tools', 'Farm Mechanization & Equipment'),
        ('Market Linkage', 'Market Linkage & Fair Price (e-NAM)'),
        ('Organic Farming', 'Organic & Natural Farming'),
    ]

    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    ministry = models.CharField(max_length=200, default='Ministry of Agriculture & Farmers Welfare, Govt of India')
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='Income Support')
    benefits = models.TextField(help_text="Financial assistance or subsidy provided")
    eligibility_criteria = models.TextField(help_text="Who is eligible")
    required_documents = models.TextField(help_text="Documents required for application")
    how_to_apply = models.TextField(help_text="Step-by-step application instructions")
    official_portal_url = models.CharField(max_length=255, blank=True, null=True)
    helpline_number = models.CharField(max_length=100, default='1800-180-1551 (Kisan Call Center)')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} - {self.name}"


class CropKnowledge(models.Model):
    crop_name = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=50, default='Cereal')
    season = models.CharField(max_length=50, default='Kharif') # Kharif, Rabi, Zaid
    soil_type = models.CharField(max_length=150, default='Alluvial or Black soil')
    ph_range = models.CharField(max_length=50, default='6.0 - 7.5')
    water_requirement = models.CharField(max_length=150, default='Moderate')
    msp_price_inr = models.FloatField(default=0.0, help_text="MSP in INR per quintal (100 kg)")
    fertilizer_guideline = models.TextField(blank=True)
    common_pests = models.TextField(blank=True)
    how_to_cultivate = models.TextField(blank=True)

    def __str__(self):
        return self.crop_name


class ChatSession(models.Model):
    session_id = models.CharField(max_length=100, unique=True)
    farmer_id = models.CharField(max_length=50, blank=True, null=True)
    language = models.CharField(max_length=10, default='en')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Session {self.session_id} ({self.language})"


class ChatMessage(models.Model):
    SENDER_CHOICES = [
        ('user', 'User / Farmer'),
        ('assistant', 'Kisan AI Sahayak'),
    ]

    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='messages')
    sender = models.CharField(max_length=15, choices=SENDER_CHOICES)
    content = models.TextField()
    intent = models.CharField(max_length=50, default='general')
    metadata = models.JSONField(default=dict, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.sender}] {self.content[:40]}..."
