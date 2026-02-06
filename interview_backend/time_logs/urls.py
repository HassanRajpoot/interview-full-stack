from django.urls import path
from . import views

urlpatterns = [
    path("time-logs", views.time_log_list),
    path("time-logs/<uuid:pk>", views.time_log_detail),
]
