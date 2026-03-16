from django.urls import path

from .views import ServiceDetailView, ServiceListView, SellerServiceDetailView, SellerServiceManageView

urlpatterns = [
    path("list/", ServiceListView.as_view(), name="services-list"),
    path("<int:pk>/", ServiceDetailView.as_view(), name="services-detail"),
    path("manage/", SellerServiceManageView.as_view(), name="services-manage"),
    path("manage/<int:pk>/", SellerServiceDetailView.as_view(), name="services-manage-detail"),
]
