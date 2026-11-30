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

const contents = document.querySelector("[data-hq-contents]");
if (contents) {
    const desktop = window.matchMedia("(min-width: 921px)");
    const startOpen = contents.open;
    const links = Array.from(contents.querySelectorAll("a[href^='#']"));
    const sections = links.map(link => ({
        link,
        heading: document.getElementById(decodeURIComponent(link.hash.slice(1))),
    })).filter(section => section.heading);
    let current;
    let pending = false;

    function markCurrentSection() {
        pending = false;
        const readingLine = Math.min(window.innerHeight * 0.25, 160);
        const next = sections.findLast(section => section.heading.getBoundingClientRect().top <= readingLine);
        if (next === current) return;
        if (current) current.link.removeAttribute("aria-current");
        if (next) next.link.setAttribute("aria-current", "location");
        current = next;
    }

    function adaptContents() {
        contents.open = desktop.matches || startOpen;
        markCurrentSection();
    }

    adaptContents();
    desktop.addEventListener("change", adaptContents);
    window.addEventListener("scroll", () => {
        if (!pending && contents.open) {
            pending = true;
            window.requestAnimationFrame(markCurrentSection);
        }
    }, {passive: true});
    contents.addEventListener("toggle", markCurrentSection);
}
