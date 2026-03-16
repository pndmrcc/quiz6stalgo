from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.conf import settings

from services.models import Service
from .models import Order
from .serializers import OrderSerializer


class CreateOrderView(APIView):
	permission_classes = [permissions.IsAuthenticated]

	def post(self, request):
		service_id = request.data.get("service_id")
		paypal_transaction_id = request.data.get("paypal_transaction_id")

		if not service_id or not paypal_transaction_id:
			return Response(
				{"detail": "service_id and paypal_transaction_id are required."},
				status=status.HTTP_400_BAD_REQUEST,
			)

		try:
			service = Service.objects.get(pk=service_id)
		except Service.DoesNotExist:
			return Response({"detail": "Service not found."}, status=status.HTTP_404_NOT_FOUND)

		order = Order.objects.create(
			buyer=request.user,
			service=service,
			paypal_transaction_id=paypal_transaction_id,
			price_paid=service.price,
		)
		return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class PayPalConfigView(APIView):
	permission_classes = [permissions.AllowAny]

	def get(self, request):
		return Response({"clientId": settings.PAYPAL_CLIENT_ID})


class UserOrderHistoryView(generics.ListAPIView):
	serializer_class = OrderSerializer
	permission_classes = [permissions.IsAuthenticated]

	def get_queryset(self):
		return Order.objects.filter(buyer=self.request.user).select_related("service")
