from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone
import datetime

class User(AbstractUser):
    ROLE_CHOICES = [
        ('FARMER', 'Farmer'),
        ('PROVIDER', 'Training Provider'),
        ('DISTRICT_ADMIN', 'District Administrator'),
        ('STATE_ADMIN', 'State Administrator'),
        ('SUPER_ADMIN', 'Super Administrator'),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='FARMER')
    phone = models.CharField(max_length=15, blank=True, null=True)
    state = models.CharField(max_length=50, blank=True, null=True)
    district = models.CharField(max_length=50, blank=True, null=True)
    avatar_url = models.CharField(max_length=255, blank=True, null=True)
    google_id = models.CharField(max_length=255, blank=True, null=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class PhoneOTP(models.Model):
    phone_number = models.CharField(max_length=20, db_index=True)
    otp_code = models.CharField(max_length=6)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    def is_valid(self):
        return not self.is_verified and timezone.now() < self.expires_at

    def __str__(self):
        return f"OTP for {self.phone_number}: {self.otp_code} (Verified: {self.is_verified})"


class PlatformFunction(models.Model):
    """
    Super Admin Dynamic Function Governance & Feature Toggles.
    Allows Superadmin to dynamically add, remove, enable, or disable any platform function.
    """
    key = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, default='Core Intelligence')
    description = models.TextField(blank=True, null=True)
    is_enabled = models.BooleanField(default=True)
    roles_allowed = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        status = "ENABLED" if self.is_enabled else "DISABLED"
        return f"{self.name} [{self.key}] - {status}"
