try {
  document.documentElement.dataset.theme = localStorage.getItem("libra2-theme") || "dark";
} catch {
  document.documentElement.dataset.theme = "dark";
}
