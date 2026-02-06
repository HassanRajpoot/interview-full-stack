from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ("email", "role", "name", "is_staff")
    list_filter = ("role",)
    search_fields = ("email", "name")
    ordering = ("email",)
    fieldsets = BaseUserAdmin.fieldsets + (("Extra", {"fields": ("role", "name")}),)
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ("Extra", {"fields": ("email", "role", "name")}),
    )
