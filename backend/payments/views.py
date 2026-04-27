from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Payment
from .serializers import (
    CreatePaymentSessionSerializer,
    PaymentCallbackSerializer,
    PaymentSerializer,
)
from .services import create_payment_session, process_payment_callback


class CreatePaymentSessionView(APIView):
    """Create a payment session for a ticket purchase."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = CreatePaymentSessionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result, error = create_payment_session(
            user=request.user,
            purchase_id=serializer.validated_data["purchase_id"],
        )

        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)

        return Response(result, status=status.HTTP_201_CREATED)


class PaymentCallbackView(APIView):
    """
    Webhook endpoint for payment gateway callbacks.
    In production, verify the signature from the gateway.
    """

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PaymentCallbackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        result, error = process_payment_callback(
            transaction_id=serializer.validated_data["transaction_id"],
            new_status=serializer.validated_data["status"],
        )

        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)

        return Response(result)


class PaymentStatusView(APIView):
    """Get the status of a payment by transaction ID."""

    permission_classes = [IsAuthenticated]

    def get(self, request, transaction_id):
        try:
            payment = Payment.objects.get(
                transaction_id=transaction_id,
                user=request.user,
            )
        except Payment.DoesNotExist:
            return Response(
                {"detail": "Payment not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = PaymentSerializer(payment)
        return Response(serializer.data)
