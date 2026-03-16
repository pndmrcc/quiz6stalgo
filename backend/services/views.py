from rest_framework import generics, permissions, status
from rest_framework.response import Response

from users.permissions import IsSellerRole
from .models import Service
from .serializers import ServiceSerializer


class ServiceListView(generics.ListAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.AllowAny]
	queryset = Service.objects.filter(is_active=True).select_related("seller")


class ServiceDetailView(generics.RetrieveAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.AllowAny]
	queryset = Service.objects.filter(is_active=True).select_related("seller")


class SellerServiceManageView(generics.ListCreateAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.IsAuthenticated, IsSellerRole]

	def get_queryset(self):
		if self.request.user.role == "ADMIN":
			return Service.objects.all().select_related("seller")
		return Service.objects.filter(seller=self.request.user).select_related("seller")

	def perform_create(self, serializer):
		serializer.save(seller=self.request.user)


class SellerServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.IsAuthenticated, IsSellerRole]
	queryset = Service.objects.all().select_related("seller")

	def _is_owner_or_admin(self, service):
		return self.request.user.role == "ADMIN" or service.seller_id == self.request.user.id

	def update(self, request, *args, **kwargs):
		service = self.get_object()
		if not self._is_owner_or_admin(service):
			return Response({"detail": "You can only edit your own services."}, status=status.HTTP_403_FORBIDDEN)
		return super().update(request, *args, **kwargs)

	def destroy(self, request, *args, **kwargs):
		service = self.get_object()
		if not self._is_owner_or_admin(service):
			return Response({"detail": "You can only delete your own services."}, status=status.HTTP_403_FORBIDDEN)
		return super().destroy(request, *args, **kwargs)
