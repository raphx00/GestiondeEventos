from rest_framework import serializers

from .models import Payment


class CreatePaymentSessionSerializer(serializers.Serializer):
    purchase_id = serializers.IntegerField()


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "transaction_id",
            "amount",
            "status",
            "gateway_session_id",
            "created_at",
            "updated_at",
        ]


class PaymentCallbackSerializer(serializers.Serializer):
    transaction_id = serializers.UUIDField()
    status = serializers.ChoiceField(choices=["approved", "rejected"])
