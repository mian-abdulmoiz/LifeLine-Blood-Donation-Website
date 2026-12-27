from django.contrib import admin
from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),
    path('login/', views.login, name='login'),
    path('signup/', views.signup, name='signup'),
    path('Donor/', views.Donor, name='Donor'),
    path('contact/', views.contact, name='contact'),
    path('hospital/', views.hospital, name='hospital'),
    path('logout/', views.logout, name='logout'),
]    