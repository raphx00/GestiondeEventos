from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Ticket, TicketPurchase
from .serializers import BuyTicketSerializer, TicketPurchaseSerializer, TicketSerializer
from .services import buy_ticket


class TicketListView(generics.ListAPIView):
    """List all available ticket types."""

    permission_classes = [AllowAny]
    serializer_class = TicketSerializer
    queryset = Ticket.objects.all()
    pagination_class = None


class BuyTicketView(APIView):
    """Purchase tickets for the authenticated user."""

    permission_classes = [IsAuthenticated]

    def post(self, request, ticket_id):
        serializer = BuyTicketSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        purchase, error = buy_ticket(
            user=request.user,
            ticket_id=ticket_id,
            quantity=serializer.validated_data["quantity"],
        )

        if error:
            return Response({"detail": error}, status=status.HTTP_400_BAD_REQUEST)

        return Response(
            {
                "success": True,
                "orderId": purchase.order_id,
            },
            status=status.HTTP_201_CREATED,
        )


class UserTicketsView(generics.ListAPIView):
    """Get all ticket purchases for the authenticated user."""

    permission_classes = [IsAuthenticated]
    serializer_class = TicketPurchaseSerializer

    def get_queryset(self):
        return TicketPurchase.objects.filter(user=self.request.user)
