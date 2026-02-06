from rest_framework import serializers
from .models import Project


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ("id", "name", "description", "billing_rate", "status", "created_at")
        read_only_fields = ("id", "created_at")

    def validate_billing_rate(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("Billing rate must be non-negative.")
        return value
