from django.contrib import admin

from .models import Expense, Income


@admin.register(Expense)
class ExpenseAdmin(admin.ModelAdmin):
    list_display = ["category", "amount", "date", "created_by"]
    list_filter = ["category", "date"]
    search_fields = ["description"]


@admin.register(Income)
class IncomeAdmin(admin.ModelAdmin):
    list_display = ["source", "amount", "date"]
    list_filter = ["date"]
