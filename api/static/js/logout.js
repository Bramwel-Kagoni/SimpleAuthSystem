document.addEventListener('DOMContentLoaded', function () {
    const cancelBtn = document.getElementById('cancelBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const loading = document.getElementById('loading');
    const successMessage = document.getElementById('successMessage');

    // Cancel button - go back to previous page
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
            window.history.back();
        });
    }

    // Logout button - JWT + Django logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async function () {

            loading.style.display = 'block';

            const access = localStorage.getItem("access_token");
            const refresh = localStorage.getItem("refresh_token");
            const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;

            try {
                // 1️⃣ BLACKLIST JWT FIRST (if exists)
                if (access && refresh) {
                    await fetch("/api/auth/logout/", {
                        method: "POST",
                        headers: {
                            "Authorization": `Bearer ${access}`,
                            "Content-Type": "application/json",
                            "X-CSRFToken": csrfToken
                        },
                        body: JSON.stringify({ refresh: refresh })
                    });
                }

                // 2️⃣ ALWAYS CLEAR LOCAL TOKENS
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");

                // 3️⃣ DJANGO SESSION LOGOUT (your existing logic)
                const response = await fetch("/logout/", {
                    method: 'POST',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRFToken': csrfToken,
                    },
                });

                const data = await response.json();
                loading.style.display = 'none';

                if (data.success) {
                    successMessage.style.display = 'block';
                    setTimeout(() => {
                        window.location.href = data.redirect_url;
                    }, 2000);
                }

            } catch (error) {
                loading.style.display = 'none';

                // Even if API fails — force local cleanup
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");

                alert('Logout failed. Please try again.');
                console.error(error);
            }
        });
    }
});
