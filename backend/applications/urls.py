from django.urls import path

from .views import (
    AdminSellerApplicationListView,
    AdminSellerApplicationReviewView,
    ApplySellerView,
    MySellerApplicationView,
)

urlpatterns = [
    path("apply/", ApplySellerView.as_view(), name="apply-seller"),
    path("mine/", MySellerApplicationView.as_view(), name="my-seller-applications"),
    path("admin/list/", AdminSellerApplicationListView.as_view(), name="admin-seller-applications"),
    path("admin/<int:pk>/review/", AdminSellerApplicationReviewView.as_view(), name="admin-seller-review"),
]
