const STORAGE_KEYS = {
    users: "lms_users_v1",
    session: "lms_session_v1"
};

function getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || "[]");
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

function getSession() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.session) || "null");
}

function setSession(user) {
    if (user) {
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(user));
    } else {
        localStorage.removeItem(STORAGE_KEYS.session);
    }
    syncAuthUI();
}

function showAuthMode(mode) {
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const isSignup = mode === "signup";
    loginForm.classList.toggle("hidden", isSignup);
    signupForm.classList.toggle("hidden", !isSignup);
}

function showSection(sectionId) {
    const session = getSession();
    const targetId = !session ? "authSection" : sectionId;

    document.querySelectorAll(".panel").forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.section === targetId);
    });
}

function setAuthMessage(text) {
    document.getElementById("authMessage").textContent = text;
}

function syncAuthUI() {
    const session = getSession();
    const navMenu = document.getElementById("navMenu");
    const label = document.getElementById("currentUserLabel");
    const logoutBtn = document.getElementById("logoutBtn");

    if (session) {
        navMenu.classList.remove("hidden");
        label.textContent = `${session.name} (${session.email})`;
        logoutBtn.classList.remove("hidden");
    } else {
        navMenu.classList.add("hidden");
        label.textContent = "Guest";
        logoutBtn.classList.add("hidden");
        showAuthMode("login");
        showSection("authSection");
    }
}

document.getElementById("showSignupBtn").addEventListener("click", () => {
    setAuthMessage("");
    showAuthMode("signup");
});

document.getElementById("showLoginBtn").addEventListener("click", () => {
    setAuthMessage("");
    showAuthMode("login");
});

document.getElementById("navMenu").addEventListener("click", (event) => {
    const btn = event.target.closest(".nav-btn");
    if (!btn) return;
    showSection(btn.dataset.section);
});

document.getElementById("signupForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim().toLowerCase();
    const password = document.getElementById("signupPassword").value;

    const users = getUsers();
    if (users.some((u) => u.email === email)) {
        setAuthMessage("An account with that email already exists.");
        return;
    }

    const newUser = { name, email, password };
    users.push(newUser);
    saveUsers(users);
    setSession({ name: newUser.name, email: newUser.email });
    event.target.reset();
    setAuthMessage(`Account created. Logged in as ${newUser.name}.`);
    showSection("dashboardSection");
});

document.getElementById("loginForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const user = getUsers().find((u) => u.email === email && u.password === password);
    if (!user) {
        setAuthMessage("Invalid email or password.");
        return;
    }

    setSession({ name: user.name, email: user.email });
    event.target.reset();
    setAuthMessage(`Welcome back, ${user.name}.`);
    showSection("dashboardSection");
});

document.getElementById("logoutBtn").addEventListener("click", () => {
    setSession(null);
    setAuthMessage("You have been logged out.");
});

syncAuthUI();
