from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from .models import Project
from .serializers import ProjectSerializer
from .permissions import ProjectPermission


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated, ProjectPermission])
def project_list(request):
    if request.method == "GET":
        projects = Project.objects.all().order_by("-created_at")
        serializer = ProjectSerializer(projects, many=True)
        return Response(serializer.data)
    # POST
    serializer = ProjectSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated, ProjectPermission])
def project_detail(request, pk):
    project = get_object_or_404(Project, pk=pk)
    if request.method == "GET":
        serializer = ProjectSerializer(project)
        return Response(serializer.data)
    # PATCH
    serializer = ProjectSerializer(project, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated, ProjectPermission])
def project_archive(request, pk):
    project = get_object_or_404(Project, pk=pk)
    project.status = Project.Status.ARCHIVED
    project.save(update_fields=["status"])
    return Response(ProjectSerializer(project).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def billing_summary(request, pk):
    from .billing import get_billing_summary
    project = get_object_or_404(Project, pk=pk)
    summary = get_billing_summary(project)
    response = Response(summary)
    response["Cache-Control"] = "private, max-age=30"
    return response
