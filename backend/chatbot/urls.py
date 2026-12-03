from django.urls import path
from .views import (
    chat_message,
    recommend_crop_ml,
    diagnose_pest,
    calculate_fertilizer,
    list_government_schemes,
    check_scheme_eligibility
)

urlpatterns = [
    path('chat/', chat_message, name='chatbot-message'),
    path('recommend-crop-ml/', recommend_crop_ml, name='chatbot-recommend-crop-ml'),
    path('diagnose-pest/', diagnose_pest, name='chatbot-diagnose-pest'),
    path('calculate-fertilizer/', calculate_fertilizer, name='chatbot-calculate-fertilizer'),
    path('schemes/', list_government_schemes, name='chatbot-schemes'),
    path('check-eligibility/', check_scheme_eligibility, name='chatbot-check-eligibility'),
]
