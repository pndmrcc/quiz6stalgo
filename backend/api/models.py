from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
	ROLE_USER = "USER"
	ROLE_SELLER = "SELLER"
	ROLE_ADMIN = "ADMIN"

	ROLE_CHOICES = [
		(ROLE_USER, "User"),
		(ROLE_SELLER, "Seller"),
		(ROLE_ADMIN, "Admin"),
	]

	role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_USER)
	phone_number = models.CharField(max_length=30, blank=True, default="")
	location = models.CharField(max_length=120, blank=True, default="")
	gender = models.CharField(max_length=20, blank=True, default="")
	paypal_merchant_id = models.CharField(max_length=100, blank=True, default="")

	def save(self, *args, **kwargs):
		if self.is_superuser and self.role != self.ROLE_ADMIN:
			self.role = self.ROLE_ADMIN
		super().save(*args, **kwargs)


class SellerApplication(models.Model):
	STATUS_PENDING = "PENDING"
	STATUS_APPROVED = "APPROVED"
	STATUS_REJECTED = "REJECTED"

	STATUS_CHOICES = [
		(STATUS_PENDING, "Pending"),
		(STATUS_APPROVED, "Approved"),
		(STATUS_REJECTED, "Rejected"),
	]

	user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="seller_applications")
	motivation = models.TextField(blank=True, default="")
	status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
	reviewed_by = models.ForeignKey(
		User,
		on_delete=models.SET_NULL,
		null=True,
		blank=True,
		related_name="reviewed_seller_applications",
	)
	reviewed_at = models.DateTimeField(null=True, blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["-id"]


class Service(models.Model):
	seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name="services")
	title = models.CharField(max_length=120)
	description = models.TextField()
	category = models.CharField(max_length=80)
	price = models.DecimalField(max_digits=10, decimal_places=2)
	is_active = models.BooleanField(default=True)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["-id"]


class Order(models.Model):
	STATUS_CREATED = "CREATED"
	STATUS_CAPTURED = "CAPTURED"
	STATUS_FAILED = "FAILED"

	STATUS_CHOICES = [
		(STATUS_CREATED, "Created"),
		(STATUS_CAPTURED, "Captured"),
		(STATUS_FAILED, "Failed"),
	]

	user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders")
	service = models.ForeignKey(Service, on_delete=models.CASCADE, related_name="orders")
	paypal_order_id = models.CharField(max_length=120, unique=True)
	amount = models.DecimalField(max_digits=10, decimal_places=2)
	status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_CREATED)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ["-id"]
