"""
Payment service layer.

This module is structured for future integration with a real payment gateway
(e.g., PlaceToPay). Replace the mock logic with actual API calls.
"""

import uuid

from tickets.models import TicketPurchase

from .models import Payment


def create_payment_session(user, purchase_id):
    """
    Create a payment session for a ticket purchase.

    In production, this would call the payment gateway API to create
    a session and return a redirect URL.
    """
    try:
        purchase = TicketPurchase.objects.get(pk=purchase_id, user=user)
    except TicketPurchase.DoesNotExist:
        return None, "Purchase not found."

    if hasattr(purchase, "payment"):
        return None, "Payment already exists for this purchase."

    if purchase.status != TicketPurchase.Status.PENDING:
        return None, "Purchase is not in pending status."

    # Create payment record
    payment = Payment.objects.create(
        user=user,
        purchase=purchase,
        amount=purchase.total_price,
        status=Payment.Status.PENDING,
        gateway_session_id=f"SESSION-{uuid.uuid4().hex[:12].upper()}",
    )

    # --- MOCK: In production, call payment gateway here ---
    # Example PlaceToPay flow:
    #   response = placetopay_client.create_session(
    #       amount=payment.amount,
    #       reference=str(payment.transaction_id),
    #       return_url=f"{settings.FRONTEND_URL}/payment/result",
    #       cancel_url=f"{settings.FRONTEND_URL}/payment/cancel",
    #   )
    #   redirect_url = response["processUrl"]
    # ---

    redirect_url = f"https://mock-gateway.example.com/pay/{payment.gateway_session_id}"

    return {
        "payment_id": payment.id,
        "transaction_id": str(payment.transaction_id),
        "redirect_url": redirect_url,
        "status": payment.status,
    }, None


def process_payment_callback(transaction_id, new_status):
    """
    Process a payment gateway callback/webhook.

    In production, this would verify the callback signature and
    update the payment status based on the gateway response.
    """
    try:
        payment = Payment.objects.select_related("purchase").get(
            transaction_id=transaction_id
        )
    except Payment.DoesNotExist:
        return None, "Payment not found."

    if payment.status != Payment.Status.PENDING:
        return None, "Payment already processed."

    # Update payment status
    payment.status = new_status
    payment.save(update_fields=["status", "updated_at"])

    # Update ticket purchase status
    purchase = payment.purchase
    if new_status == Payment.Status.APPROVED:
        purchase.status = TicketPurchase.Status.PAID
    elif new_status == Payment.Status.REJECTED:
        purchase.status = TicketPurchase.Status.CANCELLED
        # Restore ticket availability
        ticket = purchase.ticket
        ticket.available += purchase.quantity
        ticket.save(update_fields=["available"])

    purchase.save(update_fields=["status"])

    return {
        "transaction_id": str(payment.transaction_id),
        "status": payment.status,
        "purchase_status": purchase.status,
    }, None
