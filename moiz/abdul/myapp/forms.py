from django import forms


class loginform(forms.Form):
    username = forms.CharField(
        max_length=50,
        widget=forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Enter username'})
    )
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={'class': 'form-control', 'placeholder': 'Enter password'})
    )

class signupform(forms.Form):
    username = forms.CharField(
        max_length=50,
        widget=forms.TextInput(attrs={'class':'form-control', 'placeholder':'Enter username'})
    )
    email = forms.EmailField(
        widget=forms.EmailInput(attrs={'class':'form-control', 'placeholder':'Enter your email'})
    )
    password=forms.CharField(
        widget=forms.PasswordInput(attrs={'class':'form-control', 'palceholder':'Create a password'})
    )
    confirm_password=forms.CharField(
        widget=forms.PasswordInput(attrs={'class':'from-control', 'placeholder': 'Enter passsword again'})
    )