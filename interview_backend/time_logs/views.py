import uuid
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.core.paginator import Paginator

from accounts.models import User
from projects.billing import invalidate_billing_cache
from .models import TimeLog
from .serializers import TimeLogSerializer, TimeLogCreateSerializer


def get_queryset(request):
    qs = TimeLog.objects.all()
    if request.user.role == User.Role.EMPLOYEE:
        qs = qs.filter(user=request.user)
    return qs


def _valid_uuid(value):
    if not value:
        return None
    try:
        return uuid.UUID(str(value))
    except (ValueError, TypeError):
        return None


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def time_log_list(request):
    if request.method == "GET":
        qs = get_queryset(request)
        project_id = request.query_params.get("project_id")
        if project_id:
            pid = _valid_uuid(project_id)
            if pid is None:
                return Response(
                    {"project_id": ["Invalid project ID."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            qs = qs.filter(project_id=pid)
        status_filter = request.query_params.get("status")
        if status_filter:
            qs = qs.filter(status=status_filter)
        log_date_from = request.query_params.get("log_date_from")
        if log_date_from:
            qs = qs.filter(log_date__gte=log_date_from)
        log_date_to = request.query_params.get("log_date_to")
        if log_date_to:
            qs = qs.filter(log_date__lte=log_date_to)
        page = request.query_params.get("page")
        limit = request.query_params.get("limit")
        if limit is not None:
            try:
                limit = min(int(limit), 100)
            except ValueError:
                limit = 20
        else:
            limit = 100
        if page is not None:
            try:
                page = max(1, int(page))
            except ValueError:
                page = 1
            paginator = Paginator(qs, limit)
            page_obj = paginator.get_page(page)
            items = TimeLogSerializer(page_obj.object_list, many=True).data
            return Response({"items": items, "total": paginator.count})
        items = TimeLogSerializer(qs[:500], many=True).data
        return Response(items)
    # POST
    serializer = TimeLogCreateSerializer(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)
    obj = serializer.save()
    invalidate_billing_cache(obj.project_id)
    return Response(
        TimeLogSerializer(obj).data,
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET", "PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def time_log_detail(request, pk):
    qs = get_queryset(request)
    log = get_object_or_404(qs, pk=pk)
    if request.method == "GET":
        return Response(TimeLogSerializer(log).data)
    if request.method == "DELETE":
        project_id = log.project_id
        log.delete()
        invalidate_billing_cache(project_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
    # PATCH
    serializer = TimeLogSerializer(
        log, data=request.data, partial=True, context={"request": request}
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    invalidate_billing_cache(log.project_id)
    return Response(serializer.data)
