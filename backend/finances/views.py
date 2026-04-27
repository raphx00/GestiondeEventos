from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from users.permissions import IsAdmin, IsStaffRole

from .models import Expense
from .serializers import ExpenseSerializer
from .services import get_dashboard_data


class ExpenseListCreateView(generics.ListCreateAPIView):
    """List all expenses or create a new one. Staff and admin only."""

    permission_classes = [IsStaffRole]
    serializer_class = ExpenseSerializer
    queryset = Expense.objects.all()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ExpenseDeleteView(generics.DestroyAPIView):
    """Delete an expense. Staff and admin only."""

    permission_classes = [IsStaffRole]
    serializer_class = ExpenseSerializer
    queryset = Expense.objects.all()


class DashboardView(APIView):
    """
    Return aggregated dashboard data matching the frontend DashboardData interface.
    Staff and admin only.
    """

    permission_classes = [IsStaffRole]

    def get(self, request):
        data = get_dashboard_data()
        return Response(data)
