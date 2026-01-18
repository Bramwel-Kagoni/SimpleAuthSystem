document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('loginForm');
    const emailField = document.getElementById('email');
    const passwordField = document.getElementById('password');
    const togglePassword = document.getElementById('togglePassword');

    // 👁️ Toggle password visibility
    if (togglePassword && passwordField) {
        togglePassword.addEventListener('click', function () {
            const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordField.setAttribute('type', type);
            this.classList.toggle('fa-eye-slash');
        });
    }

    // 🧾 Handle form submission (AJAX)
    if (loginForm) {
        loginForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const email = emailField.value.trim();
            const password = passwordField.value.trim();
            const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

            // Clear previous inline errors
            document.querySelectorAll('.error-inline').forEach(el => el.remove());

            // Simple client-side validation
            let hasError = false;
            if (!email) {
                showInlineError(emailField, "Email is required");
                hasError = true;
            }
            if (!password) {
                showInlineError(passwordField, "Password is required");
                hasError = true;
            }
            if (hasError) return;

            // Disable submit while logging in
            const submitBtn = this.querySelector('.btn');
            submitBtn.textContent = 'Signing in...';
            submitBtn.disabled = true;

            try {
                const response = await fetch(loginForm.action, {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'Content-Type': 'application/x-www-form-urlencoded',
                        'X-CSRFToken': csrfToken,
                    },
                    body: new URLSearchParams({email, password}),
                });

                const data = await response.json();

                if (data.success) {

                    // ✅ STORE JWT TOKENS (NEW)
                    if (data.access && data.refresh) {
                        localStorage.setItem("access_token", data.access);
                        localStorage.setItem("refresh_token", data.refresh);
                    }

                    // ✅ Redirect to home or dashboard
                    window.location.href = data.redirect_url || '/';

                } else if (data.errors) {
                    // ⚠️ Show server validation errors
                    for (const field in data.errors) {
                        const input = document.getElementById(field);
                        if (input) {
                            showInlineError(input, data.errors[field]);
                        } else {
                            showInlineError(loginForm, data.errors[field]);
                        }
                    }
                } else {
                    showInlineError(loginForm, data.error || "Invalid credentials.");
                }

            } catch (err) {
                alert("An error occurred. Please try again later.");
            }

            submitBtn.textContent = 'Sign In';
            submitBtn.disabled = false;
        });
    }

    // 🧩 Helper for inline errors
    function showInlineError(input, message) {
        // Find the closest .form-group wrapper
        const formGroup = input.closest('.form-group');
        if (!formGroup) return;

        // Remove old error message if it exists
        let existingError = formGroup.querySelector('.error-inline');
        if (existingError) existingError.remove();

        // Create a new styled error element
        const error = document.createElement('div');
        error.classList.add('error-inline');
        error.textContent = message;
        error.style.color = '#f72585';
        error.style.fontSize = '0.9rem';
        error.style.marginTop = '6px';
        error.style.fontWeight = '500';
        error.style.textAlign = 'left';

        // Append the error under the input field
        formGroup.appendChild(error);
    }

});
