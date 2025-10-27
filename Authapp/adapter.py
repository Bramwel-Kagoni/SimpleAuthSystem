from allauth.account.adapter import DefaultAccountAdapter
from allauth.account.models import EmailAddress
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from django.contrib.auth import get_user_model
from django.shortcuts import resolve_url

User = get_user_model()

class CustomAccountAdapter(DefaultAccountAdapter):
    def get_signup_redirect_url(self, request):
        return resolve_url("profile-onboarding")

class SocialAccountAdapter(DefaultSocialAccountAdapter):
    def pre_social_login(self, request, social_login):
        email = social_login.account.extra_data.get('email')
        if not email:
            return
        if not social_login.is_existing:
         existing_user = User.objects.filter(email=email).first()
         if existing_user:
            social_login.connect(request, existing_user)
        if social_login.is_existing:
            user = social_login.user
            email_address, created = EmailAddress.objects.get_or_create(user=user,email=email)
            if not email_address.verified:
                email_address.verified = True
                email_address.save()
    def save_user(self, request, social_login, form=None, commit=True):
        user = super(SocialAccountAdapter, self).save_user(request, social_login,form)
        email = user.email
        email_address, created = EmailAddress.objects.get_or_create(user=user, email=email)
        if not email_address.verified:
            email_address.verified = True
            email_address.save()

        return user
