from django.db import models
from django.conf import settings


class SellerApplication(models.Model):
	STATUS_PENDING = "PENDING"
	STATUS_APPROVED = "APPROVED"
	STATUS_DECLINED = "DECLINED"

	STATUS_CHOICES = [
		(STATUS_PENDING, "Pending"),
		(STATUS_APPROVED, "Approved"),
		(STATUS_DECLINED, "Declined"),
	]

	user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="seller_applications")
	status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
	decline_reason = models.TextField(blank=True, default="")
	merchant_id = models.CharField(max_length=100, blank=True, default="")
	reviewed_at = models.DateTimeField(null=True, blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["-id"]
