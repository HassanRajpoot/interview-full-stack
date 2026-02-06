"""
URL configuration; all API routes under /api/
"""
from django.urls import path, include

urlpatterns = [
    path("api/", include("accounts.urls")),
    path("api/", include("projects.urls")),
    path("api/", include("time_logs.urls")),
]
