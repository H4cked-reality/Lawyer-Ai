from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, ChatSession, ChatMessage

class CustomUserAdmin(UserAdmin):
    model = CustomUser
    list_display = ['username', 'email', 'is_staff']

admin.site.register(CustomUser, CustomUserAdmin)
admin.site.register(ChatSession )
admin.site.register(ChatMessage)