from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    AdminSellerApplicationReviewView,
    AdminSellerApplicationsView,
    AdminUsersView,
    AuthMeView,
    LoginView,
    PaymentCaptureOrderView,
    PaymentConfigView,
    PaymentCreateOrderView,
    RegisterView,
    SellerApplicationCreateView,
    SellerApplicationMyListView,
    ServiceDetailView,
    ServiceListCreateView,
    ServiceMyListView,
    ServiceUpdateDeleteView,
)

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", AuthMeView.as_view(), name="me"),

    path("applications/seller/", SellerApplicationCreateView.as_view(), name="seller-application-create"),
    path("applications/me/", SellerApplicationMyListView.as_view(), name="seller-application-mine"),

    path("services/", ServiceListCreateView.as_view(), name="service-list-create"),
    path("services/mine/", ServiceMyListView.as_view(), name="service-mine"),
    path("services/<int:pk>/", ServiceDetailView.as_view(), name="service-detail"),
    path("services/<int:pk>/manage/", ServiceUpdateDeleteView.as_view(), name="service-manage"),

    path("admin/users/", AdminUsersView.as_view(), name="admin-users"),
    path("admin/seller-applications/", AdminSellerApplicationsView.as_view(), name="admin-applications"),
    path("admin/seller-applications/<int:pk>/", AdminSellerApplicationReviewView.as_view(), name="admin-application-review"),

    path("payments/config/", PaymentConfigView.as_view(), name="paypal-config"),
    path("payments/create-order/", PaymentCreateOrderView.as_view(), name="paypal-create-order"),
    path("payments/capture-order/", PaymentCaptureOrderView.as_view(), name="paypal-capture-order"),
]
