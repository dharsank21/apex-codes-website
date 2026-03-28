const navItems = document.querySelectorAll(".nav-item");
const viewMount = document.getElementById("view-mount");

let events = JSON.parse(localStorage.getItem("events")) || [];
let user = JSON.parse(localStorage.getItem("user"));

// DARK MODE
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

window.toggleDark = function () {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme",
        document.body.classList.contains("dark") ? "dark" : "light"
    );
};

// TOAST
function showToast(msg) {
    const t = document.getElementById("toast");
    t.innerText = msg;
    t.style.display = "block";
    setTimeout(() => t.style.display = "none", 2000);
}

// LOGIN
function renderLogin() {
    return `
    <div class="card">
        <h2>Login</h2>
        <input id="name" placeholder="Enter name">
        <button onclick="login()">Enter</button>
    </div>`;
}

window.login = function () {
    const name = document.getElementById("name").value;
    if (!name) return;

    localStorage.setItem("user", JSON.stringify({ name }));
    location.reload();
};

// DASHBOARD
function renderDashboard() {
    return `
    <h1>Dashboard</h1>
    <div class="grid">
        <div class="card">Events: ${events.length}</div>
        <div class="card">Score: ${events.length * 10}</div>
        <div class="card">Level: ${events.length > 5 ? "🔥 High" : "⚡ Low"}</div>
    </div>
    <canvas id="chart"></canvas>
    `;
}

// EVENTS
function renderEvents() {
    if (events.length === 0) {
        return `<h1>Events</h1><div class="card">No events yet 🚀</div>`;
    }

    return `
    <h1>Events</h1>
    <input id="eventName" placeholder="Event name">
    <input id="eventDate" type="date">
    <button onclick="addEvent()">Add</button>

    ${events.map((e, i) => `
        <div class="card">
            <h3>${e.name}</h3>
            <p>${e.date}</p>
            <button onclick="deleteEvent(${i})">Delete</button>
        </div>
    `).join("")}
    `;
}

window.addEvent = function () {
    const name = document.getElementById("eventName").value;
    const date = document.getElementById("eventDate").value;

    if (!name || !date) return;

    events.push({ name, date });
    localStorage.setItem("events", JSON.stringify(events));
    showToast("Event added 🎉");
    loadView("events");
};

window.deleteEvent = function (i) {
    events.splice(i, 1);
    localStorage.setItem("events", JSON.stringify(events));
    loadView("events");
};

// MEMBERS
function renderMembers() {
    return `<div class="card">Admin: ${user.name}</div>`;
}

// REWARDS
function renderRewards() {
    return `
    <div class="card">${user.name} - ${events.length * 10} pts</div>
    `;
}

// LOAD VIEW
function loadView(view) {
    if (view === "dashboard") {
        viewMount.innerHTML = renderDashboard();

        setTimeout(() => {
            new Chart(document.getElementById("chart"), {
                type: "bar",
                data: {
                    labels: ["Events","Score"],
                    datasets: [{
                        data: [events.length, events.length * 10]
                    }]
                }
            });
        }, 100);

    } else if (view === "events") {
        viewMount.innerHTML = renderEvents();
    } else if (view === "members") {
        viewMount.innerHTML = renderMembers();
    } else {
        viewMount.innerHTML = renderRewards();
    }
}

// NAVIGATION
navItems.forEach(item => {
    item.onclick = () => {
        navItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");
        loadView(item.dataset.view);
    };
});

// INIT
if (!user) {
    viewMount.innerHTML = renderLogin();
} else {
    document.getElementById("username").innerText = user.name;
    loadView("dashboard");
}