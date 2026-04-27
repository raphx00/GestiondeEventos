from django.conf import settings
from django.db import models


class Expense(models.Model):
    class Category(models.TextChoices):
        INGREDIENTS = "Ingredients", "Ingredients"
        STAFF = "Staff", "Staff"
        VENUE = "Venue", "Venue"
        MARKETING = "Marketing", "Marketing"
        EQUIPMENT = "Equipment", "Equipment"
        OTHER = "Other", "Other"

    category = models.CharField(max_length=20, choices=Category.choices)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)
    date = models.DateField()
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name="expenses_created",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.category} - ${self.amount} ({self.date})"


class Income(models.Model):
    """
    Income is auto-generated from paid ticket purchases.
    This model provides a ledger for financial tracking.
    """

    source = models.CharField(max_length=100, default="Ticket Sales")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    date = models.DateField()
    purchase = models.OneToOneField(
        "tickets.TicketPurchase",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="income_record",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-date"]

    def __str__(self):
        return f"{self.source} - ${self.amount} ({self.date})"
