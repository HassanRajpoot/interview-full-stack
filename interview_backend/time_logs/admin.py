from django.contrib import admin
from .models import TimeLog


@admin.register(TimeLog)
class TimeLogAdmin(admin.ModelAdmin):
    list_display = ("project", "user", "hours", "log_date", "status", "created_at")
    list_filter = ("status", "log_date")
    search_fields = ("notes",)
    raw_id_fields = ("project", "user")
