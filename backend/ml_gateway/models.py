from django.db import models
from farmers.models import Farmer

class MLPredictionLog(models.Model):
    farmer = models.ForeignKey(Farmer, on_delete=models.CASCADE, null=True, blank=True, related_name='ml_prediction_logs')
    prediction_type = models.CharField(max_length=50, default='OUTCOME_INCOME_RISK')
    input_features = models.JSONField(default=dict)
    prediction_output = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Prediction for {self.farmer.name if self.farmer else 'Anonymous'} at {self.created_at}"
