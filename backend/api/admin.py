from django.contrib import admin
from .models import Order, SellerApplication, Service, User

admin.site.register(User)
admin.site.register(SellerApplication)
admin.site.register(Service)
admin.site.register(Order)
