/* ---------- Phone menu ---------- */
const menuButton = document.querySelector(".menu-button");
const siteNav = document.querySelector(".site-nav");

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  siteNav.classList.toggle("is-open", open);
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

// Close the menu after choosing a link, or with the Escape key
siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});

/* ---------- Fade cards up as they scroll into view ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target); // only animate once
      }
    }
  },
  { rootMargin: "0px 0px -5% 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------- Contact form (home page only) ---------- */
const contactForm = document.querySelector("#contact-form");

// The offers and case study pages link here with ?project=... Any other name is ignored.
const PROJECTS = new Map([
  ["edge-and-fade-booking", "Edge & Fade Booking"],
  ["client-portal", "Client Portal"],
  ["kindreply", "KindReply"],
  ["business-website", "Business website, $950 CAD"],
  ["booking-app", "Booking or request app, $2,500 CAD"],
  ["app-rescue", "App rescue, $350 CAD"],
]);

if (contactForm) {
  const note = contactForm.querySelector(".asking-about");

  const askAbout = (search) => {
    const project = PROJECTS.get(new URLSearchParams(search).get("project"));
    if (!project) return;
    note.querySelector("strong").textContent = project;
    note.hidden = false;
    contactForm.elements.project.value = project;
    contactForm.elements.project.disabled = false; // now it is sent with the message
  };

  askAbout(location.search);

  // Fill the form in without reloading, so anything already typed is kept
  document.querySelector(".cards-offers").addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    askAbout(link.search);
    // Browsers don't allow this when the page is opened straight from a folder
    if (location.protocol !== "file:") history.replaceState(null, "", link.href);
    note.focus({ preventScroll: true });
    document.querySelector("#contact").scrollIntoView();
  });

  const status = contactForm.querySelector(".form-status");
  const sendButton = contactForm.querySelector("button");
  const fields = [...contactForm.querySelectorAll("[required]")];

  const showStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle("is-error", isError);
  };

  contactForm.noValidate = true; // the messages below replace the browser's own
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const wrong = fields.filter((field) => !field.checkValidity() || !field.value.trim());
    fields.forEach((field) => field.setAttribute("aria-invalid", String(wrong.includes(field))));
    if (wrong.length) {
      showStatus("Please add your name, a valid email and what you need.", true);
      wrong[0].focus();
      return;
    }

    sendButton.disabled = true;
    sendButton.textContent = "Sending…";
    showStatus("");
    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Not sent");
      contactForm.reset();
      showStatus("Thanks, your message was sent. I’ll reply by email.");
    } catch {
      showStatus("Sorry, your message didn’t send. Please try again.", true);
    } finally {
      sendButton.disabled = false;
      sendButton.textContent = "Send message";
    }
  });
}
