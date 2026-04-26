const STORAGE_KEY = "trimCopyEnabled";
const toggle = document.getElementById("enabledToggle");

chrome.storage.sync.get([STORAGE_KEY], (result) => {
  toggle.checked = result[STORAGE_KEY] !== false; // default ON
});

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ [STORAGE_KEY]: toggle.checked });
});
