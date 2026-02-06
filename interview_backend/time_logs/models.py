import uuid
from django.db import models
from django.conf import settings
from projects.models import Project


class TimeLog(models.Model):
    class Status(models.TextChoices):
        TODO = "todo", "Todo"
        IN_PROGRESS = "in-progress", "In Progress"
        DONE = "done", "Done"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="time_logs")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="time_logs"
    )
    hours = models.DecimalField(max_digits=6, decimal_places=2)
    notes = models.TextField(blank=True)
    log_date = models.DateField()
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.TODO
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-log_date", "-created_at"]
        indexes = [
            models.Index(fields=["project", "status"]),
            models.Index(fields=["project", "log_date"]),
            models.Index(fields=["user", "log_date"]),
        ]

    def __str__(self):
        return f"{self.project.name} - {self.hours}h"
