from django.contrib import admin
from .models import donor, hospital, bloodrequest, donation

# Register your models here.
admin.site.register(donor)
admin.site.register(hospital)
admin.site.register(bloodrequest)
admin.site.register(donation)

