from django.shortcuts import render
from .forms import loginform
from . import models 

def home(request):
    return render(request, 'home.html')

def login(request):
    form = loginform()
    return render(request, 'login.html', {'form': form})

def signup(request):
    return render(request, 'signup.html')

def Donor(request):
    donors = models.donor.objects.all()
    return render(request, 'donor.html', {'donors': donors})

def contact(request):
    return render(request, 'contact.html')

def hospital(request):
    hospitals = models.hospital.objects.all()
    return render(request, 'hospital.html', {'hospitals': hospitals})
