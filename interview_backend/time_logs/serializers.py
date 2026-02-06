from decimal import Decimal, ROUND_HALF_UP
from rest_framework import serializers
from django.db.models import Sum
from .models import TimeLog
from projects.models import Project

_TWO_PLACES = Decimal("0.01")


def _normalize_hours(value):
    """Coerce hours to Decimal with exactly 2 decimal places; whole numbers stay whole (7 -> 7.00)."""
    if value is None:
        return value
    try:
        d = Decimal(str(value))
    except (TypeError, ValueError, Exception):
        return value
    if d <= 0:
        return value
    return d.quantize(_TWO_PLACES, rounding=ROUND_HALF_UP)


def _hours_to_number(value):
    """Return int for whole numbers, else float rounded to 2 places, so API returns 7 not 6.99."""
    if value is None:
        return value
    d = Decimal(str(value))
    if d % 1 == 0:
        return int(d)
    return round(float(d), 2)


class TimeLogSerializer(serializers.ModelSerializer):
    project_id = serializers.UUIDField(read_only=True)
    user_id = serializers.UUIDField(read_only=True)

    class Meta:
        model = TimeLog
        fields = (
            "id",
            "project_id",
            "user_id",
            "hours",
            "notes",
            "log_date",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "project_id", "user_id", "created_at")

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if "hours" in data and data["hours"] is not None:
            data["hours"] = _hours_to_number(instance.hours)
        return data

    def validate_hours(self, value):
        if value is not None and float(value) <= 0:
            raise serializers.ValidationError("Hours must be positive.")
        return _normalize_hours(value)

    def validate_total_hours_per_day(self, user, project_id, log_date, hours, instance=None):
        qs = TimeLog.objects.filter(user=user, project_id=project_id, log_date=log_date)
        if instance:
            qs = qs.exclude(pk=instance.pk)
        total = qs.aggregate(s=Sum("hours"))["s"] or 0
        total_f = float(total)
        hours_f = float(hours)
        if total_f + hours_f > 12:
            msg = (
                "Total hours per day for this project cannot exceed 12. "
                "You already have {:.2f} hours for this day; adding {:.2f} would exceed the limit."
            ).format(total_f, hours_f)
            raise serializers.ValidationError({"hours": msg})

    def validate(self, attrs):
        user = self.context["request"].user
        project_id = attrs.get("project_id") or (self.instance and self.instance.project_id)
        log_date = attrs.get("log_date") or (self.instance and self.instance.log_date)
        hours = attrs.get("hours") or (self.instance and self.instance.hours)
        if "hours" in attrs and attrs["hours"] is not None:
            attrs["hours"] = _normalize_hours(attrs["hours"])
        if project_id and log_date and attrs.get("hours") is not None:
            self.validate_total_hours_per_day(user, project_id, log_date, attrs["hours"], self.instance)
        return attrs


class TimeLogCreateSerializer(serializers.ModelSerializer):
    project_id = serializers.UUIDField(write_only=True)
    user_id = serializers.UUIDField(required=False, read_only=True)
    notes = serializers.CharField(required=False, allow_blank=True, default="")
    status = serializers.ChoiceField(
        choices=TimeLog.Status.choices, required=False, default=TimeLog.Status.TODO
    )

    class Meta:
        model = TimeLog
        fields = (
            "id",
            "project_id",
            "user_id",
            "hours",
            "notes",
            "log_date",
            "status",
            "created_at",
        )
        read_only_fields = ("id", "user_id", "created_at")

    def validate_hours(self, value):
        if value is not None and float(value) <= 0:
            raise serializers.ValidationError("Hours must be positive.")
        return _normalize_hours(value)

    def validate_project_id(self, value):
        if not Project.objects.filter(pk=value).exists():
            raise serializers.ValidationError("Project not found.")
        return value

    def validate_total_hours_per_day(self, user, project_id, log_date, hours, instance=None):
        qs = TimeLog.objects.filter(user=user, project_id=project_id, log_date=log_date)
        if instance:
            qs = qs.exclude(pk=instance.pk)
        total = qs.aggregate(s=Sum("hours"))["s"] or 0
        total_f = float(total)
        hours_f = float(hours)
        if total_f + hours_f > 12:
            msg = (
                "Total hours per day for this project cannot exceed 12. "
                "You already have {:.2f} hours for this day; adding {:.2f} would exceed the limit."
            ).format(total_f, hours_f)
            raise serializers.ValidationError({"hours": msg})

    def validate(self, attrs):
        user = self.context["request"].user
        project_id = attrs.get("project_id")
        log_date = attrs.get("log_date")
        hours = attrs.get("hours")
        if "hours" in attrs and attrs["hours"] is not None:
            attrs["hours"] = _normalize_hours(attrs["hours"])
        if project_id and log_date and hours is not None:
            self.validate_total_hours_per_day(user, project_id, log_date, attrs.get("hours") or hours)
        return attrs

    def create(self, validated_data):
        project_id = validated_data.pop("project_id")
        project = Project.objects.get(pk=project_id)
        return TimeLog.objects.create(
            project=project,
            user=self.context["request"].user,
            **validated_data,
        )
