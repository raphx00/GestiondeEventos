from django.conf import settings
from django.db import models


class Ticket(models.Model):
    name = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.TextField(blank=True)
    available = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["price"]

    def __str__(self):
        return f"{self.name} - ${self.price}"


class TicketPurchase(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PAID = "paid", "Paid"
        CANCELLED = "cancelled", "Cancelled"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="ticket_purchases",
    )
    ticket = models.ForeignKey(Ticket, on_delete=models.PROTECT, related_name="purchases")
    quantity = models.PositiveIntegerField(default=1)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    purchase_date = models.DateField(auto_now_add=True)
    purchase_time = models.TimeField(auto_now_add=True)
    order_id = models.CharField(max_length=50, unique=True, editable=False)

    class Meta:
        ordering = ["-purchase_date", "-purchase_time"]

    def __str__(self):
        return f"Order {self.order_id} - {self.user.email}"

    def save(self, *args, **kwargs):
        if not self.order_id:
            import time
            self.order_id = f"ORD-{int(time.time() * 1000)}"
        if not self.total_price:
            self.total_price = self.ticket.price * self.quantity
        super().save(*args, **kwargs)
