from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OutcomeFollowUpViewSet, submit_farmer_outcome, get_farmer_income_history

router = DefaultRouter()
router.register(r'followups', OutcomeFollowUpViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('submit/', submit_farmer_outcome, name='outcome-submit'),
    path('income-history/', get_farmer_income_history, name='outcome-income-history'),
]
