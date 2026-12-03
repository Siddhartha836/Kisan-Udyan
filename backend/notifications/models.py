from django.db import models
from django.conf import settings
from farmers.models import Farmer

class Notification(models.Model):
    TYPE_CHOICES = [
        ('TRAINING_REMINDER', 'Training Reminder'),
        ('FOLLOWUP_DUE', 'Follow-up Checkpoint Due'),
        ('HIGH_RISK_FARMER', 'High Dropout Risk Alert'),
        ('NEW_RECOMMENDATION', 'New AI Recommendation'),
        ('CERTIFICATE_ISSUED', 'Certification Completed'),
        ('OUTCOME_PENDING', 'Outcome Submission Pending'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='notifications')
    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, null=True, blank=True, related_name='notifications')
    title = models.CharField(max_length=150)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='TRAINING_REMINDER')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.notification_type}] {self.title}"
