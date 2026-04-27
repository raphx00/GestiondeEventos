from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User, VerificationCode


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ["email", "first_name", "last_name", "national_id", "role", "is_verified", "is_active"]
    list_filter = ["role", "is_active", "is_verified"]
    search_fields = ["email", "first_name", "last_name", "national_id"]
    ordering = ["-date_joined"]
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Extra", {"fields": ("role", "national_id", "is_verified")}),
    )


@admin.register(VerificationCode)
class VerificationCodeAdmin(admin.ModelAdmin):
    list_display = ["user", "code", "created_at", "expires_at"]
    list_filter = ["created_at"]
    search_fields = ["user__email"]
    readonly_fields = ["code", "created_at", "expires_at"]
