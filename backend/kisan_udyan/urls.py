from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/accounts/', include('accounts.urls')),
    path('api/farmers-v2/', include('farmers.urls')),
    path('api/skills-v2/', include('skills.urls')),
    path('api/training-v2/', include('training.urls')),
    path('api/recommendations-v2/', include('recommendations.urls')),
    path('api/outcomes-v2/', include('outcomes.urls')),
    path('api/analytics-v2/', include('analytics.urls')),
    path('api/notifications-v2/', include('notifications.urls')),
    path('api/ml-gateway/', include('ml_gateway.urls')),
    path('api/chatbot/', include('chatbot.urls')),
    path('api/', include('api.urls')),
]
