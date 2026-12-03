const root = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("anand-portfolio-theme", theme);
  themeToggle.innerHTML = theme === "dark" ? '<i data-lucide="sun"></i>' : '<i data-lucide="moon"></i>';
  if (window.lucide) lucide.createIcons();
}
const savedTheme = localStorage.getItem("anand-portfolio-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
setTheme(savedTheme || preferredTheme);

themeToggle.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));
menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
  menuToggle.innerHTML = navLinks.classList.contains("open") ? '<i data-lucide="x"></i>' : '<i data-lucide="menu"></i>';
  lucide.createIcons();
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.innerHTML = '<i data-lucide="menu"></i>';
  lucide.createIcons();
}));

document.getElementById("year").textContent = new Date().getFullYear();
if (window.lucide) lucide.createIcons();

const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");
form.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  button.textContent = "Sending...";
  status.textContent = "";
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to send message.");
    status.textContent = result.message;
    form.reset();
  } catch (error) {
    status.textContent = error.message + " You can also email me directly.";
  } finally {
    button.disabled = false;
    button.innerHTML = 'Send Message <i data-lucide="send"></i>';
    if (window.lucide) lucide.createIcons();
  }
});
