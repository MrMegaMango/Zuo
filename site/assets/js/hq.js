const clock = document.querySelector("[data-hq-clock]");
const clockFormat = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
});

function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = clockFormat.format(now);
}

updateClock();
clock.parentElement.hidden = false;
let clockTimer = window.setInterval(updateClock, 1000);
document.addEventListener("visibilitychange", () => {
    window.clearInterval(clockTimer);
    if (!document.hidden) {
        updateClock();
        clockTimer = window.setInterval(updateClock, 1000);
    }
});

const root = document.documentElement;
const themeToggle = document.querySelector("[data-hq-theme-toggle]");
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
function activeTheme() {
    return root.dataset.hqTheme || (systemTheme.matches ? "dark" : "light");
}

function labelThemeToggle() {
    const next = activeTheme() === "dark" ? "light" : "dark";
    themeToggle.ariaLabel = "Switch to " + next + " theme";
    themeToggle.title = themeToggle.ariaLabel;
}

themeToggle.addEventListener("click", () => {
    root.dataset.hqTheme = activeTheme() === "dark" ? "light" : "dark";
    try { localStorage.setItem("pref-theme", root.dataset.hqTheme); } catch {}
    labelThemeToggle();
});
labelThemeToggle();
systemTheme.addEventListener("change", labelThemeToggle);
themeToggle.hidden = false;

const mobileMenu = document.querySelector(".hq-mobile-menu");
document.addEventListener("click", (event) => {
    if (!mobileMenu.contains(event.target) || event.target.closest("a")) mobileMenu.open = false;
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.open) {
        mobileMenu.open = false;
        mobileMenu.querySelector("summary").focus();
    }
});
