from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SkillViewSet, FarmerSkillViewSet, take_skill_assessment_quiz, regional_skill_gap_analytics

router = DefaultRouter()
router.register(r'skills-master', SkillViewSet)
router.register(r'farmer-skills', FarmerSkillViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('assess-quiz/', take_skill_assessment_quiz, name='skill-assess-quiz'),
    path('regional-gap/', regional_skill_gap_analytics, name='skill-regional-gap'),
]
