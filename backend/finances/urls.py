from django.urls import path

from . import views

app_name = "finances"

urlpatterns = [
    path("expenses/", views.ExpenseListCreateView.as_view(), name="expense-list"),
    path("expenses/<int:pk>/", views.ExpenseDeleteView.as_view(), name="expense-delete"),
    path("dashboard/", views.DashboardView.as_view(), name="dashboard"),
]
