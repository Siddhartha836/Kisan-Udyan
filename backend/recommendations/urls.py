from django.urls import path
from .views import get_recommendations_api

urlpatterns = [
    path('generate/', get_recommendations_api, name='recommendations-generate'),
]
