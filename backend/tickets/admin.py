from django.contrib import admin

from .models import Ticket, TicketPurchase


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ["name", "price", "available"]
    search_fields = ["name"]


@admin.register(TicketPurchase)
class TicketPurchaseAdmin(admin.ModelAdmin):
    list_display = ["order_id", "user", "ticket", "quantity", "total_price", "status", "purchase_date"]
    list_filter = ["status", "purchase_date"]
    search_fields = ["order_id", "user__email"]
    readonly_fields = ["order_id"]
