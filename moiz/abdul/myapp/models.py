from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator, RegexValidator, RegexValidator

# Create your models here.

class donor(models.Model):
    name = models.CharField(max_length=50)
    age = models.IntegerField(validators=[MinValueValidator(18), MaxValueValidator(65)])
    blood_group = models.CharField(max_length=3)
    phone = models.CharField(max_length=15, validators=[RegexValidator(r'^\d{3,4}-\d{7}$', 'Phone must be like 0300-1234567')])

    def __str__(self):
        return self.name
    
class hospital(models.Model):
    name = models.CharField(max_length=60)
    city = models.CharField(max_length=30)
    phone = models.CharField(max_length=15, validators=[RegexValidator(r'^\d{3,4}-\d{7}$', 'Phone must be like 042-1234567')])
    email = models.EmailField()

    def __str__(self):
        return self.name
    
class bloodrequest(models.Model):
    hospital_name = models.CharField(max_length=60)
    blood_group = models.CharField(max_length=3)
    units_needed = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(10)])
    urgency = models.CharField(max_length=10)

    def __str__(self):
        return self.hospital_name
    
class donation(models.Model):
    donor_name = models.CharField(max_length=50)
    hospital_name = models.CharField(max_length=60)
    units_given = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(3)])
    donation_date = models.DateField()

    def __str__(self):
        return self.donor_name
       