/* ==========================================================================
   Blue Depth – SDG 14: Life Below Water
   Interactive features, written in plain JavaScript (no libraries).

   Features in this file:
     1. Mobile navigation toggle      (all pages)
     2. Scroll depth gauge            (all pages)
     3. Random ocean fact             (home page)
     4. FAQ accordion                 (issue page)
     5. Action filter                 (action page)
     6. Live form validation          (contact page)
     7. Image carousel                (home page)

   Features 3–7 only run if their elements exist on the current page.
   ========================================================================== */

// Wait until the page's HTML has loaded before running any code
document.addEventListener("DOMContentLoaded", () => {

  /* ---------- 1. MOBILE NAVIGATION TOGGLE ----------
     Clicking the Menu button shows or hides the navigation links. */
  const menuButton = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");

  menuButton.addEventListener("click", () => {
    // classList.toggle adds the "open" class if missing, removes it if present
    const isOpen = nav.classList.toggle("open");

    // aria-expanded tells screen readers whether the menu is open
    menuButton.setAttribute("aria-expanded", isOpen);
    menuButton.textContent = isOpen ? "Close" : "Menu";
  });


  /* ---------- 2. SCROLL DEPTH GAUGE ----------
     As you scroll down, the gauge counts from 0 m to 10,935 m,
     the depth of the Mariana Trench (the deepest part of the ocean). */
  const MARIANA_TRENCH_DEPTH = 10935;
  const depthGauge = document.getElementById("depth");

  function updateDepthGauge() {
    // How far the page can scroll in total
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // Scroll progress from 0 (top) to 1 (bottom); avoids dividing by zero on short pages
    const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;

    const metres = Math.round(progress * MARIANA_TRENCH_DEPTH);
    depthGauge.textContent = "Depth: " + metres.toLocaleString() + " m";
  }

  window.addEventListener("scroll", updateDepthGauge);
  updateDepthGauge();   // set the correct value when the page first loads


  /* ---------- 3. RANDOM OCEAN FACT (home page) ----------
     Each click on the button shows the next fact in the list. */
  const factButton = document.getElementById("fact-btn");

  if (factButton) {
    const oceanFacts = [
      "Oceans cover about 70% of Earth’s surface and hold roughly 97% of its water.",
      "Coral reefs cover less than 1% of the seafloor but support about a quarter of marine species.",
      "The ocean absorbs roughly a quarter of the carbon dioxide people release each year.",
      "Surface ocean water is about 30% more acidic than before the industrial era.",
      "More than a third of assessed fish stocks are fished beyond sustainable levels."
    ];
    let factIndex = 0;

    factButton.addEventListener("click", () => {
      // The % operator loops back to the first fact after the last one
      factIndex = (factIndex + 1) % oceanFacts.length;
      document.getElementById("fact-text").textContent = oceanFacts[factIndex];
    });
  }


  /* ---------- 4. FAQ ACCORDION (issue page) ----------
     Clicking a question opens or closes its answer. */
  const faqButtons = document.querySelectorAll(".acc button");

  faqButtons.forEach(button => {
    button.addEventListener("click", () => {
      const wasOpen = button.getAttribute("aria-expanded") === "true";

      // Flip the button state, then show or hide the matching answer panel
      button.setAttribute("aria-expanded", !wasOpen);
      const answerPanel = document.getElementById(button.getAttribute("aria-controls"));
      answerPanel.hidden = wasOpen;
    });
  });


  /* ---------- 5. ACTION FILTER (action page) ----------
     Each filter button has a data-cat value (all, home, community, voice).
     Cards whose data-cat does not match are hidden. */
  const filterButtons = document.querySelectorAll(".filters button");
  const actionCards = document.querySelectorAll(".card[data-cat]");

  filterButtons.forEach(clicked => {
    clicked.addEventListener("click", () => {
      // Mark only the clicked button as selected
      filterButtons.forEach(button => {
        button.setAttribute("aria-pressed", button === clicked);
      });

      // Show matching cards, hide the rest
      const chosenCategory = clicked.dataset.cat;
      actionCards.forEach(card => {
        card.hidden = !(chosenCategory === "all" || card.dataset.cat === chosenCategory);
      });
    });
  });


  /* ---------- 6. LIVE FORM VALIDATION (contact page) ----------
     Each field is checked as the user types and when they leave it.
     A rule returns true if the value is valid, or an error message if not. */
  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    // One rule per field, matched by the field's name attribute
    const validationRules = {
      name:    value => value.trim().length >= 2 || "Enter your name (at least 2 characters).",
      email:   value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || "Enter a valid email, like name@example.com.",
      topic:   value => value !== "" || "Choose a topic.",
      message: value => value.trim().length >= 20 || "Write at least 20 characters so we can help."
    };

    // Checks one field, shows or clears its error, and returns true if valid
    function validateField(field) {
      const result = validationRules[field.name](field.value);
      const isValid = result === true;

      document.getElementById(field.name + "-err").textContent = isValid ? "" : result;
      field.classList.toggle("invalid", !isValid);   // red border
      field.classList.toggle("valid", isValid);      // green border
      return isValid;
    }

    // Validate live while the user fills in the form
    contactForm.querySelectorAll("input, select, textarea").forEach(field => {
      field.addEventListener("input", () => validateField(field));
      field.addEventListener("blur", () => validateField(field));
    });

    // On submit: check every field; only show the success message if all pass
    contactForm.addEventListener("submit", event => {
      event.preventDefault();   // stop the page from reloading

      const fields = [...contactForm.elements].filter(field => validationRules[field.name]);
      const allValid = fields.map(validateField).every(Boolean);

      if (allValid) {
        contactForm.hidden = true;
        document.getElementById("success").hidden = false;
      }
    });
  }

  /* ---------- 7. IMAGE CAROUSEL (home page) ----------
     Previous/next buttons, dots and the left/right arrow keys move between photos. */
  const carousel = document.querySelector(".carousel");

  if (carousel) {
    const track = carousel.querySelector(".carousel-track");
    const slides = carousel.querySelectorAll(".carousel-slide");
    const dotsBox = document.querySelector(".carousel-dots");
    const status = document.getElementById("carousel-status");
    let current = 0;   // index of the photo being shown

    // Create one dot button for each photo
    slides.forEach((slide, index) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Show photo " + (index + 1));
      dot.addEventListener("click", () => showSlide(index));
      dotsBox.appendChild(dot);
    });
    const dots = dotsBox.querySelectorAll("button");

    function showSlide(index) {
      // Wrap around: after the last photo comes the first, and vice versa
      current = (index + slides.length) % slides.length;

      // Slide the track sideways so the chosen photo is in view
      track.style.transform = "translateX(-" + current * 100 + "%)";

      // Hide off-screen photos from screen readers and highlight the current dot
      slides.forEach((slide, i) => slide.setAttribute("aria-hidden", i !== current));
      dots.forEach((dot, i) => dot.setAttribute("aria-current", i === current));
      status.textContent = "Photo " + (current + 1) + " of " + slides.length;
    }

    carousel.querySelector(".prev").addEventListener("click", () => showSlide(current - 1));
    carousel.querySelector(".next").addEventListener("click", () => showSlide(current + 1));

    // Keyboard support: arrow keys work while focus is inside the carousel
    carousel.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") showSlide(current - 1);
      if (event.key === "ArrowRight") showSlide(current + 1);
    });

    showSlide(0);   // start on the first photo
  }
});
