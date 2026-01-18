from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import JsonResponse
from django.shortcuts import render, redirect
from rest_framework_simplejwt.tokens import RefreshToken
from Authapp.forms import LoginForm, UserRegisterForm


# Create your views here.


def index_view(request):
    return render(request, "index.html")
def login_view(request):
    if request.method == 'POST':
        form = LoginForm(request.POST)

        # ✅ Handle AJAX request (no reload)
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            if form.is_valid():
                email = form.cleaned_data['email']
                password = form.cleaned_data['password']
                user = authenticate(request, email=email, password=password)

                if user is not None:
                    login(request, user)
                    refresh = RefreshToken.for_user(user)
                    return JsonResponse({
                        'success': True,
                        'message': f"Welcome back, {user.email}!",
                        'redirect_url': '/' , # redirect path after successful login
                        "access": str(refresh.access_token),
                        "refresh": str(refresh),
                    })
                else:
                    return JsonResponse({
                        'success': False,
                        'errors': {'__all__': ['Invalid email or password.']}
                    })
            else:
                return JsonResponse({'success': False, 'errors': form.errors})

        # ✅ Normal POST (fallback)
        else:
            if form.is_valid():
                email = form.cleaned_data['email']
                password = form.cleaned_data['password']
                user = authenticate(request, email=email, password=password)
                if user is not None:
                    login(request, user)
                    return redirect('index')
                else:
                    form.add_error(None, "Invalid email or password.")
    else:
        form = LoginForm()

    return render(request, 'login.html', {'form': form})

def logout_view(request):
    # ✅ Handle AJAX logout (triggered by JS fetch)
    if request.headers.get('X-Requested-With') == 'XMLHttpRequest' and request.method == 'POST':
        logout(request)
        return JsonResponse({'success': True, 'redirect_url': '/login/'})

    # ✅ If user just visits the page normally
    if request.user.is_authenticated:
        user = request.user
        context = {
            'username': user.get_full_name() or user.username,
            'email': user.email,
        }
        return render(request, 'logout.html', context)
    else:
        # If already logged out, redirect to login
        return redirect('logsapp:login')
def register_view(request):
    form = UserRegisterForm(request.POST or None)

    if request.method == "POST":
        if request.headers.get("x-requested-with") == "XMLHttpRequest":
            if form.is_valid():
                try:
                    user = form.save()
                    login(request,user,backend='django.contrib.auth.backends.ModelBackend')
                    refresh = RefreshToken.for_user(user)
                    return JsonResponse({
                        "success": True,
                        "message": "Account created successfully 🎉",
                        "redirect_url": "/",
                        "access": str(refresh.access_token),
                        "refresh": str(refresh),
                    })
                except IntegrityError:
                    return JsonResponse({
                        "success": False,
                        "errors": {"email": ["An account with this email already exists."]}
                    })
            else:
                return JsonResponse({
                    "success": False,
                    "errors": form.errors
                })

    # Render normally on GET
    return render(request, "register.html", {"form": form})
