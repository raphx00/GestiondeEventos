from django.urls import path

from . import views

app_name = "payments"

urlpatterns = [
    path("create-session/", views.CreatePaymentSessionView.as_view(), name="create-session"),
    path("callback/", views.PaymentCallbackView.as_view(), name="callback"),
    path("status/<uuid:transaction_id>/", views.PaymentStatusView.as_view(), name="status"),
]
