from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegisterView,
    LoginView,
    GoogleAuthView,
    SendOTPView,
    VerifyOTPView,
    GetDispatchLogsView,
    UserProfileView,
    ChangePasswordView,
    UserManagementViewSet,
    PlatformFunctionViewSet,
    SystemHealthView,
    BroadcastAlertView
)

router = DefaultRouter()
router.register(r'users', UserManagementViewSet, basename='user-management')
router.register(r'functions', PlatformFunctionViewSet, basename='platform-functions')

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('google-auth/', GoogleAuthView.as_view(), name='google-auth'),
    path('send-otp/', SendOTPView.as_view(), name='send-otp'),
    path('verify-otp/', VerifyOTPView.as_view(), name='verify-otp'),
    path('dispatch-logs/', GetDispatchLogsView.as_view(), name='dispatch-logs'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('system-health/', SystemHealthView.as_view(), name='system-health'),
    path('broadcast-alert/', BroadcastAlertView.as_view(), name='broadcast-alert'),
    path('', include(router.urls)),
]
