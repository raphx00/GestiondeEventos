from django.contrib.auth import get_user_model
from rest_framework import serializers

from .validators import validate_ecuador_cedula

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["email", "password", "first_name", "last_name", "national_id"]

    def validate_national_id(self, value):
        if value:
            validate_ecuador_cedula(value)
            if User.objects.filter(national_id=value).exists():
                raise serializers.ValidationError("A user with this national ID already exists.")
        return value

    def create(self, validated_data):
        email = validated_data["email"]
        base_username = email.split("@")[0]
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1
        user = User.objects.create_user(
            username=username,
            email=email,
            password=validated_data["password"],
            first_name=validated_data.get("first_name", ""),
            last_name=validated_data.get("last_name", ""),
            national_id=validated_data.get("national_id", ""),
            role=User.Role.USER,
            is_active=False,
            is_verified=False,
        )
        return user


class VerifyCodeSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(max_length=6, min_length=6)


class ResendCodeSerializer(serializers.Serializer):
    email = serializers.EmailField()


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "name", "first_name", "last_name", "national_id", "role", "is_verified"]
        read_only_fields = ["id", "email", "role", "national_id", "is_verified"]

    def get_name(self, obj):
        return obj.get_full_name() or obj.username


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "last_name"]


class StaffSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "name", "email", "national_id", "role"]

    def get_name(self, obj):
        return obj.get_full_name() or obj.username


class StaffCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["email", "password", "name", "national_id", "role"]

    def validate_role(self, value):
        if value not in (User.Role.STAFF, User.Role.ADMIN):
            raise serializers.ValidationError("Role must be 'staff' or 'admin'.")
        return value

    def validate_national_id(self, value):
        if value:
            validate_ecuador_cedula(value)
            if User.objects.filter(national_id=value).exists():
                raise serializers.ValidationError("A user with this national ID already exists.")
        return value

    def create(self, validated_data):
        name = validated_data.pop("name", "")
        parts = name.split(" ", 1)
        first_name = parts[0]
        last_name = parts[1] if len(parts) > 1 else ""
        email = validated_data["email"]
        base_username = email.split("@")[0]
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1
        return User.objects.create_user(
            username=username,
            email=email,
            password=validated_data["password"],
            first_name=first_name,
            last_name=last_name,
            national_id=validated_data.get("national_id", ""),
            role=validated_data.get("role", User.Role.STAFF),
            is_active=True,
            is_verified=True,
        )
