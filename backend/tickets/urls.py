from django.urls import path

from . import views

app_name = "tickets"

urlpatterns = [
    path("", views.TicketListView.as_view(), name="ticket-list"),
    path("<int:ticket_id>/buy/", views.BuyTicketView.as_view(), name="buy-ticket"),
    path("my/", views.UserTicketsView.as_view(), name="user-tickets"),
]
