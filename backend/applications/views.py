from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from users.permissions import IsAdminRole
from .models import SellerApplication
from .serializers import SellerApplicationSerializer


class ApplySellerView(APIView):
	permission_classes = [permissions.IsAuthenticated]

	def post(self, request):
		if request.user.role != "USER":
			return Response({"detail": "Only normal users can apply."}, status=status.HTTP_400_BAD_REQUEST)

		pending = SellerApplication.objects.filter(user=request.user, status=SellerApplication.STATUS_PENDING).exists()
		if pending:
			return Response({"detail": "Application already pending."}, status=status.HTTP_400_BAD_REQUEST)

		SellerApplication.objects.create(user=request.user)
		return Response(
			{"message": "Application submitted and waiting for admin approval."},
			status=status.HTTP_201_CREATED,
		)


class MySellerApplicationView(generics.ListAPIView):
	serializer_class = SellerApplicationSerializer
	permission_classes = [permissions.IsAuthenticated]

	def get_queryset(self):
		return SellerApplication.objects.filter(user=self.request.user)


class AdminSellerApplicationListView(generics.ListAPIView):
	serializer_class = SellerApplicationSerializer
	permission_classes = [permissions.IsAuthenticated, IsAdminRole]
	queryset = SellerApplication.objects.select_related("user").all()


class AdminSellerApplicationReviewView(APIView):
	permission_classes = [permissions.IsAuthenticated, IsAdminRole]

	def post(self, request, pk):
		action = request.data.get("action")

		try:
			application = SellerApplication.objects.select_related("user").get(pk=pk)
		except SellerApplication.DoesNotExist:
			return Response({"detail": "Application not found."}, status=status.HTTP_404_NOT_FOUND)

		if application.status != SellerApplication.STATUS_PENDING:
			return Response({"detail": "Application already reviewed."}, status=status.HTTP_400_BAD_REQUEST)

		if action == "approve":
			merchant_id = (request.data.get("merchant_id") or "").strip()
			if not merchant_id:
				return Response({"detail": "merchant_id is required for approval."}, status=status.HTTP_400_BAD_REQUEST)

			application.status = SellerApplication.STATUS_APPROVED
			application.merchant_id = merchant_id
			application.reviewed_at = timezone.now()
			application.save(update_fields=["status", "merchant_id", "reviewed_at"])

			user = application.user
			user.role = "SELLER"
			user.merchant_id = merchant_id
			user.save(update_fields=["role", "merchant_id"])
			return Response({"detail": "Application approved."})

		if action == "decline":
			decline_reason = (request.data.get("decline_reason") or "").strip()
			if not decline_reason:
				return Response({"detail": "decline_reason is required for decline."}, status=status.HTTP_400_BAD_REQUEST)

			application.status = SellerApplication.STATUS_DECLINED
			application.decline_reason = decline_reason
			application.reviewed_at = timezone.now()
			application.save(update_fields=["status", "decline_reason", "reviewed_at"])
			return Response({"detail": "Application declined."})

		return Response({"detail": "action must be approve or decline."}, status=status.HTTP_400_BAD_REQUEST)
