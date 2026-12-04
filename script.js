(() => {
  const THEME_KEY = "portfolio-theme";
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = themeToggle ? themeToggle.querySelector(".theme-icon") : null;
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  const yearEl = document.getElementById("current-year");

  /* ------------------------------------------------------------------------
     Footer Year
     ------------------------------------------------------------------------ */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Theme Toggle (Dark / Light)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeIcon && themeToggle) {
      const isLight = theme === "light";
      themeIcon.textContent = isLight ? "🌙" : "☀️";
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark theme" : "Switch to light theme"
      );
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  applyTheme(savedTheme === "light" ? "light" : "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(nextTheme);
      localStorage.setItem(THEME_KEY, nextTheme);
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMenuOpen(isOpen) {
    if (!menuToggle || !navMenu) return;
    navMenu.classList.toggle("is-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const currentlyOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Active Navigation Link & Scroll Reveal
     ------------------------------------------------------------------------ */
  function setActiveLink(sectionId) {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", matches);
    });
  }

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation
     ------------------------------------------------------------------------ */
  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    input.classList.toggle("input-invalid", Boolean(message));
  }

  function validateForm() {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const messageInput = document.getElementById("message");

    const nameError = document.getElementById("name-error");
    const emailError = document.getElementById("email-error");
    const messageError = document.getElementById("message-error");

    let isValid = true;

    const nameVal = nameInput.value.trim();
    if (!nameVal) {
      setFieldError(nameInput, nameError, "Please enter your name.");
      isValid = false;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    const emailVal = emailInput.value.trim();
    if (!emailVal) {
      setFieldError(emailInput, emailError, "Please enter your email address.");
      isValid = false;
    } else if (!EMAIL_PATTERN.test(emailVal)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
      isValid = false;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    const msgVal = messageInput.value.trim();
    if (msgVal.length < 10) {
      setFieldError(
        messageInput,
        messageError,
        "Please enter a message of at least 10 characters."
      );
      isValid = false;
    } else {
      setFieldError(messageInput, messageError, "");
    }

    return { isValid, nameVal };
  }

  if (contactForm && formStatus) {
    contactForm.addEventListener("input", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        const err = document.getElementById(`${target.id}-error`);
        if (err && err.textContent) {
          setFieldError(target, err, "");
        }
      }
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.className = "form-status";
      formStatus.textContent = "";

      const { isValid, nameVal } = validateForm();
      if (!isValid) {
        formStatus.classList.add("error");
        formStatus.textContent = "Please fix the highlighted fields before sending.";
        return;
      }

      formStatus.classList.add("success");
      formStatus.textContent = `Thanks, ${nameVal}! Your message has been validated and is ready to send.`;
      contactForm.reset();
    });
  }
})();
