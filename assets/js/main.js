const ADULT_LINKS = new Set(["x", "patreon", "fanvue"]);

// links.js sits in assets/js/, so two folders up is this site's own root, wherever it is hosted or opened.
const SITE_ROOT = new URL("../../", document.querySelector('script[src*="/js/links.js"]').src);

/** Tag web links so each platform's stats show the visit came from this site. */
function tagged(key) {
  const url = new URL(LINKS[key], SITE_ROOT); // "aryana/" or "../": a sister site or the studio, from this site's root
  if (url.protocol === "file:" && url.pathname.endsWith("/")) url.pathname += "index.html"; // files have no server to add it
  if (!url.protocol.startsWith("http") || url.href.startsWith(SITE_ROOT.href)) return url.href; // files, and this site's own pages
  url.searchParams.set("utm_source", "lexisite");
  url.searchParams.set("utm_medium", "website");
  url.searchParams.set("utm_campaign", key);
  return url.href;
}

/** Point an element at a links.js entry, opening web links in a new tab. */
function setLink(el, key) {
  el.href = tagged(key);
  el.toggleAttribute("data-adult", ADULT_LINKS.has(key));
  if (el.href.startsWith("mailto:")) return;
  if (new URL(el.href).origin === location.origin) return; // the studio and sister sites open in the same tab
  el.target = "_blank";
  el.rel = "noopener";
}

/** Fill every data-link href from links.js. */
function applyLinks() {
  document.querySelectorAll("[data-link]").forEach((el) => setLink(el, el.dataset.link));
}

/** Ask once for 18+ before following any data-adult link; remember a yes. */
function setupAgeGate() {
  const gate = document.getElementById("gate");
  let pending = null;

  const confirmed = () => {
    try { return localStorage.getItem("lexi-18") === "yes"; } catch { return false; }
  };

  // One listener for the whole page, so links that change later (the photo viewer) are covered.
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-adult]");
    if (!link || confirmed()) return;
    event.preventDefault();
    pending = link.href;
    gate.showModal();
  });

  gate.addEventListener("close", () => {
    if (gate.returnValue !== "yes") return;
    try { localStorage.setItem("lexi-18", "yes"); } catch {}
    window.open(pending, "_blank", "noopener");
  });
}

/** Set the viewer's button from the photo's data-cta; default to the bundles. */
function setCta(cta, figure) {
  cta.removeAttribute("target");
  if (figure.dataset.cta) {
    setLink(cta, figure.dataset.cta);
    cta.textContent = figure.dataset.ctaText;
  } else {
    cta.href = "index.html#bundles";
    cta.removeAttribute("data-adult");
    cta.textContent = "Shop my bundles";
  }
}

/** Tap a photo to view it full size, with its own call to action; arrows, keys and swipe to move. */
function setupLightbox() {
  const box = document.getElementById("lightbox");
  if (!box) return; // terms, privacy and 404 have no photos
  const img = box.querySelector("img");
  const caption = box.querySelector("figcaption");
  const cta = box.querySelector(".lb-cta");
  const photos = [...document.querySelectorAll(".roll-grid img")];
  let index = 0;

  const show = (i) => {
    index = (i + photos.length) % photos.length;
    const figure = photos[index].closest("figure");
    img.src = photos[index].src;
    img.alt = photos[index].alt;
    caption.textContent = figure.querySelector("figcaption").textContent;
    setCta(cta, figure);
  };

  photos.forEach((photo, i) => {
    const open = () => { show(i); box.showModal(); };
    photo.tabIndex = 0;
    photo.setAttribute("role", "button");
    photo.addEventListener("click", open);
    photo.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open();
    });
  });

  cta.addEventListener("click", () => { if (cta.target !== "_blank") box.close(); });
  box.querySelector(".lb-close").addEventListener("click", () => box.close());
  box.querySelector(".lb-prev").addEventListener("click", () => show(index - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(index + 1));
  box.addEventListener("click", (event) => { if (event.target === box) box.close(); });
  box.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1);
    if (event.key === "ArrowRight") show(index + 1);
  });

  let startX = 0;
  box.addEventListener("touchstart", (event) => { startX = event.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (event) => {
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  });
}

/** Play camera roll clips only while they are on screen, so they don't download up front. */
function setupClips() {
  const watcher = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => {
    // play() rejects when a fast scroll pauses it first; that is expected, not an error.
    if (isIntersecting) target.play().catch(() => {});
    else target.pause();
  }), { rootMargin: "200px" });
  document.querySelectorAll(".roll-grid video").forEach((video) => watcher.observe(video));
}

/** Contact links open a short form; FormSubmit (LINKS.form) emails it on, so the address never shows. */
function setupContact() {
  const box = document.getElementById("contact");
  const form = box.querySelector("form");
  const status = box.querySelector(".contact-status");
  const send = box.querySelector("[type=submit]");
  let closing;

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-contact]");
    if (!link) return;
    event.preventDefault();
    form.topic.value = link.dataset.contact;
    clearTimeout(closing);
    status.textContent = "";
    box.showModal();
  });
  box.querySelectorAll(".contact-cancel, .contact-close").forEach((button) => button.addEventListener("click", () => box.close()));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    data.set("_subject", `Lexi site: ${data.get("topic")}`);
    status.textContent = "Sending...";
    send.disabled = true; // one press, one message
    if (await sendForm(LINKS.form, data)) {
      form.reset();
      status.textContent = "Thanks! Your message is on its way.";
      closing = setTimeout(() => box.close(), 2500);
    } else {
      status.textContent = "That didn't send. Please try again in a minute.";
    }
    send.disabled = false;
  });
}

/** Send a form to FormSubmit. It can refuse a message and still answer 200, so read its own success flag. */
async function sendForm(url, data) {
  const response = await fetch(url, { method: "POST", headers: { Accept: "application/json" }, body: data }).catch(() => null);
  const result = await response?.json().catch(() => null);
  if (String(result?.success) === "true") return true;
  console.warn("Form not sent:", result?.message ?? "no answer from FormSubmit");
  return false;
}

/**
 * Discourage saving photos and clips: no right-click or long-press menu and no dragging on media,
 * no download or picture-in-picture button on clips. Delegated, so media added later is covered too.
 * A deterrent, not real protection.
 */
function protectMedia() {
  const onMedia = (event) => event.target.closest("img, video, picture");
  document.addEventListener("contextmenu", (event) => { if (onMedia(event)) event.preventDefault(); });
  document.addEventListener("dragstart", (event) => { if (onMedia(event)) event.preventDefault(); });
  const lockClip = (video) => { video.controlsList?.add("nodownload"); video.disablePictureInPicture = true; };
  document.querySelectorAll("video").forEach(lockClip);
  document.addEventListener("play", (event) => lockClip(event.target), true);
}

protectMedia(); // first, so a later error cannot skip it
applyLinks();
setupAgeGate();
setupContact();
setupLightbox();
setupClips();
addEventListener("load", () => document.documentElement.classList.add("is-loaded"));
