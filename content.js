// Trim Copy — strips trailing whitespace from each line on copy.
// Listens to the 'copy' event in the capture phase so we can rewrite
// the clipboard payload before it leaves the page.

(() => {
  const STORAGE_KEY = "trimCopyEnabled";
  let enabled = true;

  // Load the toggle state. Defaults to enabled if unset.
  if (chrome?.storage?.sync) {
    chrome.storage.sync.get([STORAGE_KEY], (result) => {
      if (typeof result[STORAGE_KEY] === "boolean") {
        enabled = result[STORAGE_KEY];
      }
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && changes[STORAGE_KEY]) {
        enabled = changes[STORAGE_KEY].newValue !== false;
      }
    });
  }

  // Strip trailing horizontal whitespace from every line.
  // Preserves line endings exactly as-is (\n, \r\n, \r).
  const trimTrailing = (text) =>
    text.replace(/[ \t\u00A0]+(?=\r?\n|\r|$)/g, "");

  document.addEventListener(
    "copy",
    (event) => {
      if (!enabled) return;

      const selection = document.getSelection();
      if (!selection || selection.isCollapsed) return;

      const original = selection.toString();
      if (!original) return;

      const trimmed = trimTrailing(original);
      if (trimmed === original) return; // nothing to do

      // Try to also produce trimmed HTML if the page provided rich content.
      // We grab whatever the browser would have written, then overwrite.
      if (event.clipboardData) {
        // Best-effort HTML trim: only affects text nodes' tail whitespace.
        // For most copy scenarios plain text is what users care about.
        event.clipboardData.setData("text/plain", trimmed);

        try {
          const container = document.createElement("div");
          for (let i = 0; i < selection.rangeCount; i++) {
            container.appendChild(selection.getRangeAt(i).cloneContents());
          }
          const html = container.innerHTML;
          if (html) {
            // Trim trailing spaces inside the HTML's plain text segments.
            const trimmedHtml = html.replace(
              /([ \t\u00A0]+)(?=<\/(?:p|div|li|h[1-6]|pre|code|td|th|tr|section|article|blockquote)>|<br\s*\/?>|$)/gi,
              ""
            );
            event.clipboardData.setData("text/html", trimmedHtml);
          }
        } catch (_) {
          // If anything explodes, plain text is already set — good enough.
        }

        event.preventDefault();
      }
    },
    true // capture phase, so we run before page handlers
  );
})();
