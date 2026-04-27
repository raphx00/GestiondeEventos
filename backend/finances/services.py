from collections import defaultdict
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db.models import Sum

from tickets.models import TicketPurchase

from .models import Expense, Income

User = get_user_model()


def get_dashboard_data():
    """
    Aggregate financial data for the dashboard.
    Returns data matching the frontend DashboardData interface.
    """
    # Totals
    total_income = Income.objects.aggregate(total=Sum("amount"))["total"] or Decimal("0")
    total_expenses = Expense.objects.aggregate(total=Sum("amount"))["total"] or Decimal("0")
    profit = total_income - total_expenses

    # Tickets sold
    tickets_sold = (
        TicketPurchase.objects.filter(status=TicketPurchase.Status.PAID).aggregate(
            total=Sum("quantity")
        )["total"]
        or 0
    )

    # Income by month
    income_by_month = _get_income_by_month()

    # Expense distribution by category
    expense_distribution = list(
        Expense.objects.values("category")
        .annotate(amount=Sum("amount"))
        .order_by("-amount")
    )
    expense_distribution = [
        {"category": e["category"], "amount": float(e["amount"])}
        for e in expense_distribution
    ]

    # All expenses
    expenses = list(
        Expense.objects.values("id", "category", "amount", "date", "description")
    )
    for e in expenses:
        e["amount"] = float(e["amount"])
        e["date"] = str(e["date"])

    # Staff list
    staff = list(
        User.objects.filter(role__in=["admin", "staff"]).values(
            "id", "first_name", "last_name", "email", "role"
        )
    )
    for s in staff:
        s["name"] = f"{s.pop('first_name')} {s.pop('last_name')}".strip()

    return {
        "totalIncome": float(total_income),
        "totalExpenses": float(total_expenses),
        "profit": float(profit),
        "ticketsSold": tickets_sold,
        "incomeByMonth": income_by_month,
        "expenseDistribution": expense_distribution,
        "expenses": expenses,
        "staff": staff,
    }


def _get_income_by_month():
    """Build monthly income/expense data for charts."""
    months_data = defaultdict(lambda: {"income": Decimal("0"), "expenses": Decimal("0")})

    for income in Income.objects.all():
        key = income.date.strftime("%b %Y")
        months_data[key]["income"] += income.amount

    for expense in Expense.objects.all():
        key = expense.date.strftime("%b %Y")
        months_data[key]["expenses"] += expense.amount

    result = []
    for month, data in sorted(months_data.items()):
        result.append(
            {
                "month": month,
                "income": float(data["income"]),
                "expenses": float(data["expenses"]),
            }
        )

    return result
