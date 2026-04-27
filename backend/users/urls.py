from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

app_name = "users"

urlpatterns = [
    path("register/", views.RegisterView.as_view(), name="register"),
    path("verify/", views.VerifyView.as_view(), name="verify"),
    path("resend-code/", views.ResendCodeView.as_view(), name="resend-code"),
    path("login/", views.LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", views.MeView.as_view(), name="me"),
    path("profile/", views.ProfileView.as_view(), name="profile"),
    path("staff/", views.StaffListCreateView.as_view(), name="staff-list"),
    path("staff/<int:pk>/", views.StaffDeleteView.as_view(), name="staff-delete"),
]
