from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Order, SellerApplication, Service

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "username",
            "phone_number",
            "first_name",
            "last_name",
            "location",
            "gender",
            "password",
            "role",
        ]
        read_only_fields = ["id", "role"]
        extra_kwargs = {
            "email": {"required": True},
            "username": {"required": True},
            "phone_number": {"required": True},
            "first_name": {"required": True},
            "last_name": {"required": True},
            "location": {"required": True},
            "gender": {"required": True},
        }

    def validate(self, attrs):
        required_fields = [
            "email",
            "username",
            "phone_number",
            "first_name",
            "last_name",
            "location",
            "gender",
            "password",
        ]

        for field_name in required_fields:
            value = attrs.get(field_name)
            if isinstance(value, str):
                attrs[field_name] = value.strip()
                value = attrs[field_name]
            if value in [None, ""]:
                raise serializers.ValidationError({field_name: f"{field_name} is required."})

        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.role = User.ROLE_USER
        user.set_password(password)
        user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "phone_number",
            "first_name",
            "last_name",
            "location",
            "gender",
            "role",
            "paypal_merchant_id",
        ]
        read_only_fields = ["id", "role"]


class UserProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "last_name", "phone_number", "location", "gender", "paypal_merchant_id"]


class UserAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "phone_number",
            "first_name",
            "last_name",
            "location",
            "gender",
            "role",
            "paypal_merchant_id",
            "date_joined",
        ]


class SellerApplicationSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = SellerApplication
        fields = ["id", "user", "motivation", "status", "created_at", "reviewed_at"]


class SellerApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SellerApplication
        fields = ["motivation"]


class ServiceSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(source="seller.username", read_only=True)

    class Meta:
        model = Service
        fields = ["id", "seller", "seller_name", "title", "description", "category", "price", "is_active", "created_at"]
        read_only_fields = ["id", "seller", "seller_name", "created_at"]


class OrderSerializer(serializers.ModelSerializer):
    service_title = serializers.CharField(source="service.title", read_only=True)

    class Meta:
        model = Order
        fields = ["id", "service", "service_title", "paypal_order_id", "amount", "status", "created_at"]
        read_only_fields = ["id", "paypal_order_id", "amount", "status", "created_at"]
