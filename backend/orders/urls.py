from django.urls import path

from .views import CreateOrderView, PayPalConfigView, UserOrderHistoryView

urlpatterns = [
    path("paypal-config/", PayPalConfigView.as_view(), name="orders-paypal-config"),
    path("create/", CreateOrderView.as_view(), name="orders-create"),
    path("history/", UserOrderHistoryView.as_view(), name="orders-history"),
]
