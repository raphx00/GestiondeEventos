import random
import string
from datetime import timedelta

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "admin", "Admin"
        STAFF = "staff", "Staff"
        USER = "user", "User"

    role = models.CharField(max_length=10, choices=Role.choices, default=Role.USER)
    email = models.EmailField(unique=True)
    national_id = models.CharField(
        max_length=20, unique=True, blank=True, null=True,
        verbose_name="Cédula / National ID",
    )
    is_verified = models.BooleanField(default=False)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "first_name"]

    class Meta:
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.get_full_name()} ({self.role})"

    @property
    def is_admin_role(self):
        return self.role == self.Role.ADMIN

    @property
    def is_staff_role(self):
        return self.role == self.Role.STAFF


class VerificationCode(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="verification_codes")
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Code for {self.user.email} ({self.code})"

    @property
    def is_expired(self):
        return timezone.now() > self.expires_at

    @classmethod
    def generate_for_user(cls, user):
        from django.conf import settings
        from django.core.mail import send_mail

        # Delete any existing codes for this user
        cls.objects.filter(user=user).delete()
        code = "".join(random.choices(string.digits, k=6))
        vc = cls.objects.create(
            user=user,
            code=code,
            expires_at=timezone.now() + timedelta(minutes=15),
        )

        # Send verification email
        send_mail(
            subject="Account Verification",
            message=(
                f"Hello {user.first_name},\n\n"
                f"Your verification code is:\n\n"
                f"    {code}\n\n"
                f"This code will expire in 15 minutes.\n\n"
                f"If you did not request this, ignore this email."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )

        return vc
