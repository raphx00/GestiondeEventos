from django.contrib.auth import authenticate, get_user_model
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import VerificationCode
from .permissions import IsAdmin
from .serializers import (
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    ResendCodeSerializer,
    StaffCreateSerializer,
    StaffSerializer,
    UserSerializer,
    VerifyCodeSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Generate verification code and send email
        VerificationCode.generate_for_user(user)

        return Response(
            {
                "message": "Verification code sent.",
                "email": user.email,
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        code = serializer.validated_data["code"]

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"detail": "User not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if user.is_verified:
            return Response(
                {"detail": "Account is already verified."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        vc = user.verification_codes.first()
        if not vc:
            return Response(
                {"detail": "No verification code found. Request a new one."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if vc.is_expired:
            return Response(
                {"detail": "Verification code has expired. Request a new one."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if vc.code != code:
            return Response(
                {"detail": "Invalid verification code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Activate user
        user.is_active = True
        user.is_verified = True
        user.save(update_fields=["is_active", "is_verified"])

        # Clean up used code
        vc.delete()

        # Return token so user is logged in immediately
        refresh = RefreshToken.for_user(user)
        return Response({
            "message": "Account verified successfully.",
            "token": str(refresh.access_token),
            "refresh": str(refresh),
            "user": {
                "id": user.id,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "national_id": user.national_id or "",
                "email": user.email,
                "name": user.get_full_name() or user.username,
                "role": user.role,
            },
        })


class ResendCodeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            # Don't reveal if email exists
            return Response({"message": "If the account exists, a new code has been sent."})

        if user.is_verified:
            return Response(
                {"detail": "Account is already verified."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        VerificationCode.generate_for_user(user)

        return Response({
            "message": "Verification code sent.",
        })


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        password = serializer.validated_data["password"]

        # Check if user exists and is verified before attempting auth
        try:
            user_check = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {"detail": "Invalid credentials."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if not user_check.is_verified:
            return Response(
                {"detail": "Account not verified. Please enter your verification code.",
                 "requires_verification": True,
                 "email": email},
                status=status.HTTP_403_FORBIDDEN,
            )

        if not user_check.is_active:
            return Response(
                {"detail": "Account is deactivated."},
                status=status.HTTP_403_FORBIDDEN,
            )

        user = authenticate(request, email=email, password=password)
        if user is None:
            return Response(
                {"detail": "Invalid credentials."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "token": str(refresh.access_token),
                "refresh": str(refresh),
                "user": {
                    "id": user.id,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "national_id": user.national_id or "",
                    "email": user.email,
                    "name": user.get_full_name() or user.username,
                    "role": user.role,
                },
            }
        )


class MeView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ProfileUpdateSerializer
        return UserSerializer

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        serializer = self.get_serializer(self.request.user, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        # Return full user data after update
        return Response(UserSerializer(self.request.user).data)


class StaffListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdmin]
    queryset = User.objects.filter(role__in=["admin", "staff"]).order_by("-date_joined")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return StaffCreateSerializer
        return StaffSerializer


class StaffDeleteView(generics.DestroyAPIView):
    permission_classes = [IsAdmin]
    queryset = User.objects.filter(role__in=["admin", "staff"])
