from django.contrib.auth import authenticate, get_user_model
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Order, SellerApplication, Service
from .paypal_client import capture_paypal_order, create_paypal_order
from .permissions import IsAdminRole, IsSellerOrAdminRole, IsUserRole
from .serializers import (
	RegisterSerializer,
	SellerApplicationCreateSerializer,
	SellerApplicationSerializer,
	ServiceSerializer,
	UserAdminSerializer,
	UserProfileUpdateSerializer,
	UserSerializer,
)

User = get_user_model()


def _tokens_for_user(user):
	refresh = RefreshToken.for_user(user)
	return {
		"refresh": str(refresh),
		"access": str(refresh.access_token),
	}


class RegisterView(generics.CreateAPIView):
	serializer_class = RegisterSerializer
	permission_classes = [permissions.AllowAny]


class LoginView(APIView):
	permission_classes = [permissions.AllowAny]

	def post(self, request):
		email = request.data.get("email")
		username = request.data.get("username")
		password = request.data.get("password")

		if not password or (not email and not username):
			return Response({"detail": "email/username and password are required."}, status=status.HTTP_400_BAD_REQUEST)

		if email and not username:
			try:
				user_for_email = User.objects.get(email=email)
				username = user_for_email.username
			except User.DoesNotExist:
				username = None

		if not username:
			return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)

		user = authenticate(username=username, password=password)
		if not user:
			return Response({"detail": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)

		return Response({"tokens": _tokens_for_user(user), "user": UserSerializer(user).data})


class AuthMeView(APIView):
	permission_classes = [permissions.IsAuthenticated]

	def get(self, request):
		return Response(UserSerializer(request.user).data)

	def patch(self, request):
		serializer = UserProfileUpdateSerializer(request.user, data=request.data, partial=True)
		serializer.is_valid(raise_exception=True)
		serializer.save()
		return Response(UserSerializer(request.user).data)


class SellerApplicationCreateView(generics.CreateAPIView):
	serializer_class = SellerApplicationCreateSerializer
	permission_classes = [permissions.IsAuthenticated, IsUserRole]

	def create(self, request, *args, **kwargs):
		has_pending = SellerApplication.objects.filter(
			user=request.user,
			status=SellerApplication.STATUS_PENDING,
		).exists()
		if has_pending:
			return Response({"detail": "You already have a pending application."}, status=status.HTTP_400_BAD_REQUEST)

		serializer = self.get_serializer(data=request.data)
		serializer.is_valid(raise_exception=True)
		SellerApplication.objects.create(
			user=request.user,
			motivation=serializer.validated_data.get("motivation", ""),
		)
		return Response({"detail": "Seller application submitted."}, status=status.HTTP_201_CREATED)


class SellerApplicationMyListView(generics.ListAPIView):
	serializer_class = SellerApplicationSerializer
	permission_classes = [permissions.IsAuthenticated]

	def get_queryset(self):
		return SellerApplication.objects.filter(user=self.request.user)


class ServiceListCreateView(generics.ListCreateAPIView):
	serializer_class = ServiceSerializer

	def get_permissions(self):
		if self.request.method == "POST":
			return [permissions.IsAuthenticated(), IsSellerOrAdminRole()]
		return [permissions.AllowAny()]

	def get_queryset(self):
		return Service.objects.filter(is_active=True).select_related("seller")

	def perform_create(self, serializer):
		serializer.save(seller=self.request.user)


class ServiceMyListView(generics.ListAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.IsAuthenticated, IsSellerOrAdminRole]

	def get_queryset(self):
		if self.request.user.role == User.ROLE_ADMIN:
			return Service.objects.all().select_related("seller")
		return Service.objects.filter(seller=self.request.user).select_related("seller")


class ServiceDetailView(generics.RetrieveAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.AllowAny]
	queryset = Service.objects.filter(is_active=True).select_related("seller")


class ServiceUpdateDeleteView(generics.RetrieveUpdateDestroyAPIView):
	serializer_class = ServiceSerializer
	permission_classes = [permissions.IsAuthenticated, IsSellerOrAdminRole]
	queryset = Service.objects.all().select_related("seller")

	def update(self, request, *args, **kwargs):
		service = self.get_object()
		if request.user.role != User.ROLE_ADMIN and service.seller_id != request.user.id:
			return Response({"detail": "You can only update your own services."}, status=status.HTTP_403_FORBIDDEN)
		return super().update(request, *args, **kwargs)

	def destroy(self, request, *args, **kwargs):
		service = self.get_object()
		if request.user.role != User.ROLE_ADMIN and service.seller_id != request.user.id:
			return Response({"detail": "You can only remove your own services."}, status=status.HTTP_403_FORBIDDEN)
		service.is_active = False
		service.save(update_fields=["is_active"])
		return Response({"detail": "Service removed."}, status=status.HTTP_200_OK)


class AdminUsersView(generics.ListAPIView):
	serializer_class = UserAdminSerializer
	permission_classes = [permissions.IsAuthenticated, IsAdminRole]
	queryset = User.objects.all().order_by("-id")


class AdminSellerApplicationsView(generics.ListAPIView):
	serializer_class = SellerApplicationSerializer
	permission_classes = [permissions.IsAuthenticated, IsAdminRole]

	def get_queryset(self):
		status_filter = self.request.query_params.get("status")
		query = SellerApplication.objects.all().select_related("user")
		if status_filter:
			query = query.filter(status=status_filter)
		return query


class AdminSellerApplicationReviewView(APIView):
	permission_classes = [permissions.IsAuthenticated, IsAdminRole]

	def patch(self, request, pk):
		action = request.data.get("action")
		if action not in ["APPROVE", "REJECT"]:
			return Response({"detail": "action must be APPROVE or REJECT."}, status=status.HTTP_400_BAD_REQUEST)

		try:
			application = SellerApplication.objects.select_related("user").get(pk=pk)
		except SellerApplication.DoesNotExist:
			return Response({"detail": "Application not found."}, status=status.HTTP_404_NOT_FOUND)

		if application.status != SellerApplication.STATUS_PENDING:
			return Response({"detail": "Application already reviewed."}, status=status.HTTP_400_BAD_REQUEST)

		application.status = (
			SellerApplication.STATUS_APPROVED if action == "APPROVE" else SellerApplication.STATUS_REJECTED
		)
		application.reviewed_by = request.user
		application.reviewed_at = timezone.now()
		application.save(update_fields=["status", "reviewed_by", "reviewed_at"])

		if action == "APPROVE":
			user = application.user
			user.role = User.ROLE_SELLER
			user.save(update_fields=["role"])

		return Response({"detail": f"Application {application.status.lower()}."})


class PaymentConfigView(APIView):
	permission_classes = [permissions.AllowAny]

	def get(self, request):
		from django.conf import settings

		return Response({"clientId": settings.PAYPAL_CLIENT_ID})


class PaymentCreateOrderView(APIView):
	permission_classes = [permissions.IsAuthenticated]

	def post(self, request):
		service_id = request.data.get("service_id")
		if not service_id:
			return Response({"detail": "service_id is required."}, status=status.HTTP_400_BAD_REQUEST)

		try:
			service = Service.objects.select_related("seller").get(pk=service_id, is_active=True)
		except Service.DoesNotExist:
			return Response({"detail": "Service not found."}, status=status.HTTP_404_NOT_FOUND)

		if not service.seller.paypal_merchant_id:
			return Response(
				{"detail": "Seller PayPal merchant ID is missing. Ask seller to update profile."},
				status=status.HTTP_400_BAD_REQUEST,
			)

		try:
			paypal_result = create_paypal_order(
				amount=service.price,
				description=service.title,
				merchant_id=service.seller.paypal_merchant_id,
			)
		except Exception as exc:
			return Response({"detail": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

		paypal_order_id = paypal_result.id
		Order.objects.create(
			user=request.user,
			service=service,
			paypal_order_id=paypal_order_id,
			amount=service.price,
			status=Order.STATUS_CREATED,
		)

		return Response({"orderID": paypal_order_id})


class PaymentCaptureOrderView(APIView):
	permission_classes = [permissions.IsAuthenticated]

	def post(self, request):
		paypal_order_id = request.data.get("paypal_order_id")
		if not paypal_order_id:
			return Response({"detail": "paypal_order_id is required."}, status=status.HTTP_400_BAD_REQUEST)

		try:
			order = Order.objects.get(paypal_order_id=paypal_order_id, user=request.user)
		except Order.DoesNotExist:
			return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)

		try:
			capture_result = capture_paypal_order(paypal_order_id)
			order.status = Order.STATUS_CAPTURED
			order.save(update_fields=["status"])
			return Response(
				{
					"detail": "Payment captured.",
					"result": {
						"id": getattr(capture_result, "id", paypal_order_id),
						"status": getattr(capture_result, "status", "COMPLETED"),
					},
				}
			)
		except Exception as exc:
			order.status = Order.STATUS_FAILED
			order.save(update_fields=["status"])
			return Response({"detail": str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
