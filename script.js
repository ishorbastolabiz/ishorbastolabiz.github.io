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

/* ---------- Moving dots behind the hero (home page only) ---------- */
const canvas = document.querySelector(".particles");

if (canvas) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const ctx = canvas.getContext("2d");
  const styles = getComputedStyle(document.documentElement);
  const accentColour = styles.getPropertyValue("--accent").trim();
  const dotColour = styles.getPropertyValue("--muted").trim();

  const LINK_DISTANCE = 130; // dots closer than this are joined by a line
  const SPEED = 14; // top speed, in pixels per second

  let width = 0;
  let height = 0;
  let particles = [];
  let frameId = null;
  let lastTime = 0;
  let heroOnScreen = true;

  function randomBetween(min, max) {
    return min + Math.random() * (max - min);
  }

  function createParticles() {
    // Fewer dots on small screens, and never more than 80
    const count = Math.min(80, Math.round((width * height) / 15000));
    particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: randomBetween(-SPEED, SPEED),
      vy: randomBetween(-SPEED, SPEED),
      radius: randomBetween(1, 2.4),
      colour: i % 5 === 0 ? accentColour : dotColour,
    }));
  }

  function resizeCanvas() {
    const widthChanged = canvas.clientWidth !== width;
    width = canvas.clientWidth;
    height = canvas.clientHeight;

    // Draw at the screen's real resolution so dots stay sharp
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (widthChanged) createParticles();
    draw();
  }

  function move(seconds) {
    for (const p of particles) {
      p.x += p.vx * seconds;
      p.y += p.vy * seconds;

      // Drift off one edge, come back on the other
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    ctx.strokeStyle = dotColour;
    ctx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance < LINK_DISTANCE) {
          ctx.globalAlpha = (1 - distance / LINK_DISTANCE) * 0.22;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha = 0.6;
    for (const p of particles) {
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function tick(time) {
    // Cap the step so dots don't jump after the tab has been in the background
    const seconds = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    move(seconds);
    draw();
    frameId = requestAnimationFrame(tick);
  }

  // Only animate while the hero is on screen and motion is allowed.
  // With reduced motion, the dots are still there but stand still.
  function updateAnimation() {
    const shouldRun = heroOnScreen && !reducedMotion.matches;
    if (shouldRun && frameId === null) {
      lastTime = performance.now();
      frameId = requestAnimationFrame(tick);
    } else if (!shouldRun && frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  }

  new ResizeObserver(resizeCanvas).observe(canvas);

  new IntersectionObserver(([entry]) => {
    heroOnScreen = entry.isIntersecting;
    updateAnimation();
  }).observe(canvas);

  reducedMotion.addEventListener("change", updateAnimation);
}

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
