// ==========================
// 🔐 Toggle Password Visibility
// ==========================
const togglePassword = document.getElementById('togglePassword');
const passwordField = document.getElementById('password');

if (togglePassword && passwordField) {
    togglePassword.addEventListener('click', function () {
        const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordField.setAttribute('type', type);
        this.classList.toggle('fa-eye');
        this.classList.toggle('fa-eye-slash');
    });
}

// ==========================
// 💪 Password Strength Indicator
// ==========================
const passwordInput = document.getElementById('password');
const strengthBar = document.getElementById('passwordStrengthBar');
const strengthText = document.getElementById('passwordStrengthText');

if (passwordInput && strengthBar && strengthText) {
    passwordInput.addEventListener('input', function () {
        const password = this.value;
        let strength = 0;
        let text = 'Password strength';
        let color = '#e9ecef';

        if (password.length >= 8) strength += 25;
        if (/[A-Z]/.test(password)) strength += 25;
        if (/[0-9]/.test(password)) strength += 25;
        if (/[^A-Za-z0-9]/.test(password)) strength += 25;

        strengthBar.style.width = `${strength}%`;

        if (strength < 50) {
            color = '#f72585';
            text = 'Weak password';
        } else if (strength < 75) {
            color = '#ff9e00';
            text = 'Medium password';
        } else {
            color = '#4cc9f0';
            text = 'Strong password';
        }

        strengthBar.style.backgroundColor = color;
        strengthText.textContent = text;
        strengthText.style.color = color;
    });
}
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("registerForm");
    const errorContainer = document.getElementById("errorContainer");

    if (!form) return;

    form.addEventListener("submit", async function (e) {
        e.preventDefault(); // ⛔ Prevent page reload

        const formData = new FormData(form);
        errorContainer.innerHTML = ""; // Clear previous messages

        try {
            const response = await fetch(form.action, {
                method: "POST",
                body: formData,
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    "X-CSRFToken": document.querySelector("[name=csrfmiddlewaretoken]").value,
                },
            });

            const data = await response.json();

            if (data.success) {

                // ✅ STORE JWT TOKENS (NEW)
                if (data.access && data.refresh) {
                    localStorage.setItem("access_token", data.access);
                    localStorage.setItem("refresh_token", data.refresh);
                }

                // ✅ Success message
                errorContainer.innerHTML = `
        <p style="color:#4cc9f0;font-weight:600;text-align:center;">
            ${data.message}
        </p>
    `;

                // Redirect after short delay
                setTimeout(() => {
                    window.location.href = data.redirect_url || "/";
                }, 1500);
            } else if (data.errors) {
                // ❌ Display validation errors
                for (const [field, messages] of Object.entries(data.errors)) {
                    messages.forEach(msg => {
                        const p = document.createElement("p");
                        p.textContent = msg;
                        p.style.color = "#f72585";
                        p.style.marginBottom = "5px";
                        errorContainer.appendChild(p);
                    });
                }
            } else {
                errorContainer.innerHTML = `<p style="color:#f72585;">Something went wrong. Please try again.</p>`;
            }
        } catch (err) {
            console.error("❌ AJAX Error:", err);
            errorContainer.innerHTML = `<p style="color:#f72585;">Network error. Please try again later.</p>`;
        }
    });
});


// ==========================
// 🌍 Language Selector (Optional)
// ==========================
const languageSelector = document.getElementById('language');
if (languageSelector) {
    languageSelector.addEventListener('change', function () {
        alert(`Language changed to ${this.options[this.selectedIndex].text}`);
    });
}
