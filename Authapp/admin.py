from django.contrib import admin

from Authapp.models import CustomUser


# Register your models here.


@admin.register(CustomUser)
class CustomUserAdmin(admin.ModelAdmin):
    list_display = ("email", "username", "first_name", "last_name", "is_active", "is_staff")
    search_fields = ("email", "username", "first_name", "last_name")
    list_filter = ("is_active", "is_staff")
    ordering = ("email",)

