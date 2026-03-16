from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AdminUserDetailView,
    AdminUserListView,
    MyTokenObtainPairView,
    RegisterView,
    UserProfileView,
)

urlpatterns = [
    path("login/", MyTokenObtainPairView.as_view(), name="users-login"),
    path("register/", RegisterView.as_view(), name="users-register"),
    path("profile/", UserProfileView.as_view(), name="users-profile"),
    path("refresh/", TokenRefreshView.as_view(), name="users-refresh"),
    path("admin/users/", AdminUserListView.as_view(), name="admin-users"),
    path("admin/users/<int:pk>/", AdminUserDetailView.as_view(), name="admin-users-detail"),
]
