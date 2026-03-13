document.getElementById("openMaps").addEventListener("click", () => {
  chrome.tabs.create({
    url: "https://www.google.com/maps"
  });
});