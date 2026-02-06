from django.urls import path
from . import views

urlpatterns = [
    path("projects", views.project_list),
    path("projects/<uuid:pk>", views.project_detail),
    path("projects/<uuid:pk>/archive", views.project_archive),
    path("projects/<uuid:pk>/billing-summary", views.billing_summary),
]
