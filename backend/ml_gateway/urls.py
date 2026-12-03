from django.urls import path
from .views import gateway_predict_outcome, gateway_recommend_training, gateway_metrics

urlpatterns = [
    path('predict/', gateway_predict_outcome, name='gateway-predict'),
    path('recommend/', gateway_recommend_training, name='gateway-recommend'),
    path('metrics/', gateway_metrics, name='gateway-metrics'),
]
