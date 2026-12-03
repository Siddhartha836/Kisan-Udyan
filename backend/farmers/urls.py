from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    FarmerMasterViewSet, StateViewSet, DistrictViewSet,
    upload_and_validate_dataset, commit_imported_dataset
)

router = DefaultRouter()
router.register(r'farmers-master', FarmerMasterViewSet)
router.register(r'states', StateViewSet)
router.register(r'districts', DistrictViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('upload-dataset/', upload_and_validate_dataset, name='farmer-upload-dataset'),
    path('commit-import/', commit_imported_dataset, name='farmer-commit-import'),
]
