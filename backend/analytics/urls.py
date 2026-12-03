from django.urls import path
from .views import (
    farmer_analytics_dashboard, district_analytics_dashboard,
    state_analytics_dashboard, provider_performance_scorecard,
    intervention_roi_calculator, what_if_policy_simulator
)

urlpatterns = [
    path('farmer-dashboard/', farmer_analytics_dashboard, name='analytics-farmer'),
    path('district-dashboard/', district_analytics_dashboard, name='analytics-district'),
    path('state-dashboard/', state_analytics_dashboard, name='analytics-state'),
    path('provider-scorecard/', provider_performance_scorecard, name='analytics-provider'),
    path('roi-calculator/', intervention_roi_calculator, name='analytics-roi-calc'),
    path('policy-simulator/', what_if_policy_simulator, name='analytics-simulator'),
]
