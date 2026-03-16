from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
	ROLE_USER = "USER"
	ROLE_SELLER = "SELLER"
	ROLE_ADMIN = "ADMIN"

	ROLE_CHOICES = [
		(ROLE_USER, "User"),
		(ROLE_SELLER, "Seller"),
		(ROLE_ADMIN, "Admin"),
	]

	email = models.EmailField(unique=True)
	phone_number = models.CharField(max_length=30, blank=True, default="")
	location = models.CharField(max_length=120, blank=True, default="")
	gender = models.CharField(max_length=20, blank=True, default="")
	role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_USER)
	merchant_id = models.CharField(max_length=100, blank=True, default="")

	REQUIRED_FIELDS = ["email"]

	def save(self, *args, **kwargs):
		if self.is_superuser:
			self.role = self.ROLE_ADMIN
		super().save(*args, **kwargs)
