async function refreshAccessToken() {
    const refresh = localStorage.getItem("refresh_token");

    const response = await fetch("/api/auth/token/refresh/", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ refresh })
    });

    const data = await response.json();

    if (data.access) {
        localStorage.setItem("access_token", data.access);
        return data.access;
    } else {
        localStorage.clear();
        window.location.href = "/login/";
    }
}
