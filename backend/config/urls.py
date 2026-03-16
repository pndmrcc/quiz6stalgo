"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import include, path
from django.shortcuts import redirect
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


def root_view(request):
    return redirect("/api/v1/")


@api_view(["GET"])
@permission_classes([AllowAny])
def get_routes(request):
    return Response(
        {
            "title": "Get Routes",
            "GET": [
                "/api/v1/",
                "/api/v1/users/profile/",
                "/api/v1/users/admin/users/",
                "/api/v1/applications/mine/",
                "/api/v1/applications/admin/list/",
                "/api/v1/services/list/",
                "/api/v1/services/<pk>/",
                "/api/v1/services/manage/",
                "/api/v1/services/manage/<pk>/",
                "/api/v1/orders/history/",
                "/api/v1/orders/paypal-config/",
            ],
            "POST": [
                "/api/v1/users/login/",
                "/api/v1/users/register/",
                "/api/v1/users/refresh/",
                "/api/v1/applications/apply/",
                "/api/v1/applications/admin/<pk>/review/",
                "/api/v1/services/manage/",
                "/api/v1/orders/create/",
                "/api/v1/chat/ask/",
            ],
            "PUT/PATCH": [
                "/api/v1/users/profile/",
                "/api/v1/users/admin/users/<pk>/",
                "/api/v1/services/manage/<pk>/",
            ],
            "DELETE": [
                "/api/v1/users/admin/users/<pk>/",
                "/api/v1/services/manage/<pk>/",
            ],
        }
    )

urlpatterns = [
    path('', root_view),
    path('admin/', admin.site.urls),
    path('api/v1/', get_routes, name='get-routes'),
    path('api/v1/users/', include('users.urls')),
    path('api/v1/applications/', include('applications.urls')),
    path('api/v1/services/', include('services.urls')),
    path('api/v1/orders/', include('orders.urls')),
    path('api/v1/chat/', include('chat.urls')),
]
