from rest_framework import serializers

from .models import Expense, Income


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = ["id", "category", "amount", "description", "date", "created_by"]
        read_only_fields = ["id", "created_by"]


class IncomeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Income
        fields = ["id", "source", "amount", "date"]


class FinancialSummarySerializer(serializers.Serializer):
    totalIncome = serializers.DecimalField(max_digits=12, decimal_places=2)
    totalExpenses = serializers.DecimalField(max_digits=12, decimal_places=2)
    profit = serializers.DecimalField(max_digits=12, decimal_places=2)
    ticketsSold = serializers.IntegerField()
    incomeByMonth = serializers.ListField()
    expenseDistribution = serializers.ListField()
    expenses = ExpenseSerializer(many=True)
    staff = serializers.ListField()
