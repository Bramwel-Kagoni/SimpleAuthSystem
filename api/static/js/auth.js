function authFetch(url, options = {}) {
    const token = localStorage.getItem("access_token");

    options.headers = {
        ...options.headers,
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
    };

    return fetch(url, options);
}
