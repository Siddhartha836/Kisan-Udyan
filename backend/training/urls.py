from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TrainingProgramViewSet, TrainingEnrollmentViewSet,
    mark_trainee_attendance, certify_trainee
)

router = DefaultRouter()
router.register(r'courses', TrainingProgramViewSet)
router.register(r'enrollments', TrainingEnrollmentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('mark-attendance/', mark_trainee_attendance, name='training-mark-attendance'),
    path('certify/', certify_trainee, name='training-certify'),
]
