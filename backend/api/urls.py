from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    FarmerViewSet, TrainingProgramViewSet, EnrollmentViewSet, LongitudinalOutcomeViewSet,
    executive_summary_analytics, segmentation_analytics, run_policy_simulator, roi_analytics
)

router = DefaultRouter()
router.register(r'farmers', FarmerViewSet)
router.register(r'programs', TrainingProgramViewSet)
router.register(r'enrollments', EnrollmentViewSet)
router.register(r'outcomes', LongitudinalOutcomeViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('analytics/summary/', executive_summary_analytics, name='analytics-summary'),
    path('analytics/segmentation/', segmentation_analytics, name='analytics-segmentation'),
    path('analytics/roi/', roi_analytics, name='analytics-roi'),
    path('simulator/run/', run_policy_simulator, name='simulator-run'),
]
