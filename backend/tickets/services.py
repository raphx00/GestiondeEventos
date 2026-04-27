from django.db import transaction

from .models import Ticket, TicketPurchase


def buy_ticket(user, ticket_id, quantity):
    """
    Process a ticket purchase. Returns (purchase, error_message).
    """
    try:
        ticket = Ticket.objects.select_for_update().get(pk=ticket_id)
    except Ticket.DoesNotExist:
        return None, "Ticket not found."

    if ticket.available < quantity:
        return None, f"Only {ticket.available} tickets available."

    with transaction.atomic():
        ticket.available -= quantity
        ticket.save(update_fields=["available"])

        purchase = TicketPurchase.objects.create(
            user=user,
            ticket=ticket,
            quantity=quantity,
            total_price=ticket.price * quantity,
            status=TicketPurchase.Status.PENDING,
        )

    return purchase, None
