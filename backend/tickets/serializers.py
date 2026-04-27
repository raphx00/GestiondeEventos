from rest_framework import serializers

from .models import Ticket, TicketPurchase


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ["id", "name", "price", "description", "available"]


class BuyTicketSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(min_value=1)


class TicketPurchaseSerializer(serializers.ModelSerializer):
    ticket_name = serializers.CharField(source="ticket.name", read_only=True)
    ticket_id = serializers.CharField(source="ticket.id", read_only=True)

    class Meta:
        model = TicketPurchase
        fields = [
            "id",
            "order_id",
            "ticket_id",
            "ticket_name",
            "quantity",
            "total_price",
            "status",
            "purchase_date",
            "purchase_time",
        ]
