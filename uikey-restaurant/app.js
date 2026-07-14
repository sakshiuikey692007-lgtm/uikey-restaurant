/* ==========================================================================
   Uikey Fine Gastronomy - Interactivity & Animation Logic
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // 1. Custom Interactive Cursor Logic
  const cursor = document.getElementById("custom-cursor");
  const cursorGlow = document.getElementById("custom-cursor-glow");
  
  if (cursor && cursorGlow && window.innerWidth > 1024) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let cursorX = mouseX;
    let cursorY = mouseY;
    let glowX = mouseX;
    let glowY = mouseY;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    // Custom animation tick to create soft lagging inertia
    function animateCursor() {
      // Primary dot speed
      cursorX += (mouseX - cursorX) * 0.25;
      cursorY += (mouseY - cursorY) * 0.25;
      cursor.style.left = `${cursorX}px`;
      cursor.style.top = `${cursorY}px`;

      // Outer glow circle speed (slower for offset lag)
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      cursorGlow.style.left = `${glowX}px`;
      cursorGlow.style.top = `${glowY}px`;

      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover state toggles for interactive elements
    const clickables = document.querySelectorAll("a, button, select, input, textarea, .cat-btn, .guest-btn");
    clickables.forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-hover"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-hover"));
    });
  }

  // 2. Glassmorphism Card Tilt & Glowing Spot Light (Dynamic mouse relative gradients)
  const cards = document.querySelectorAll(".glass-card");
  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position inside elements.
      const y = e.clientY - rect.top;  // y position inside elements.

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      // Gentle interactive Tilt Effect on Cards
      if (window.innerWidth > 1024) {
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const tiltX = (y - centerY) / 18;
        const tiltY = (centerX - x) / 18;
        
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-4px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "perspective(1000px) rotateX(0) rotateY(0) translateY(0)";
    });
  });

  // 3. Navigation Header Scroll States
  const header = document.getElementById("main-header");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  // 4. Mobile Menu Drawer Interactivity
  const menuToggle = document.getElementById("mobile-menu-toggle");
  const nav = document.getElementById("main-nav");
  const navLinks = document.querySelectorAll(".nav-link");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      menuToggle.classList.toggle("active");
      nav.classList.toggle("active");
    });

    // Close mobile menu on clicking any navigation anchor
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.classList.remove("active");
        nav.classList.remove("active");
      });
    });
  }

  // Active Navigation Highlight on Scroll
  const sections = document.querySelectorAll("section");
  window.addEventListener("scroll", () => {
    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= sectionTop - 150) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  });

  // 5. GSAP Entrance and Scroll reveal animations
  if (typeof gsap !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);

    // Initial Hero Entrance Timelines
    const heroTl = gsap.timeline();
    heroTl.from(".hero-bg-img", {
      scale: 1.15,
      duration: 2,
      ease: "power2.out"
    });
    heroTl.from(".hero-subtitle", {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out"
    }, "-=1.5");
    heroTl.from(".hero-title", {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: "power3.out"
    }, "-=1.2");
    heroTl.from(".hero-text", {
      y: 30,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out"
    }, "-=0.9");
    heroTl.from(".hero-actions .btn", {
      y: 20,
      opacity: 0,
      duration: 0.6,
      stagger: 0.15,
      ease: "power3.out"
    }, "-=0.7");
    heroTl.from(".hero-floating-card", {
      x: 50,
      rotationY: 10,
      opacity: 0,
      duration: 1.2,
      ease: "elastic.out(1, 0.75)"
    }, "-=0.8");

    // Scroll reveal hooks
    const animateElements = document.querySelectorAll(".animate-on-scroll");
    animateElements.forEach((el) => {
      gsap.from(el, {
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          toggleActions: "play none none none"
        },
        y: el.classList.contains("scroll-reveal-up") ? 50 : 0,
        x: el.classList.contains("scroll-reveal-left") ? -50 : el.classList.contains("scroll-reveal-right") ? 50 : 0,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
      });
    });
  } else {
    // Fallback Scroll Animations if GSAP is blocked or fails to load
    const observerOptions = {
      root: null,
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const animateElements = document.querySelectorAll(".animate-on-scroll");
    animateElements.forEach((el) => {
      observer.observe(el);
    });
  }

  // 6. Interactive Menu Category Filtering System
  const filterButtons = document.querySelectorAll(".cat-btn");
  const menuItems = document.querySelectorAll(".menu-item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Toggle button states
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const category = btn.getAttribute("data-category");

      // Animate out non-matching cards, and fade in matching cards
      menuItems.forEach((item) => {
        const itemCategory = item.getAttribute("data-category");
        
        if (category === "all" || itemCategory === category) {
          item.classList.remove("filtered-out");
          // Stagger slightly for premium appearance
          setTimeout(() => {
            item.style.opacity = "1";
            item.style.transform = "scale(1)";
          }, 50);
        } else {
          item.style.opacity = "0";
          item.style.transform = "scale(0.9)";
          setTimeout(() => {
            item.classList.add("filtered-out");
          }, 350); // Match CSS transition timing
        }
      });
    });
  });

  // 7. Signature Specials Carousel Controls
  const carousel = document.getElementById("specials-carousel");
  if (carousel) {
    const track = carousel.querySelector(".carousel-track");
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const prevBtn = document.getElementById("carousel-prev-btn");
    const nextBtn = document.getElementById("carousel-next-btn");
    const indicators = Array.from(document.querySelectorAll(".carousel-indicators .indicator"));
    
    let currentSlideIndex = 0;

    const updateCarousel = (index) => {
      // Update Slide transitions
      track.style.transform = `translateX(-${index * 100}%)`;
      
      slides.forEach((slide, i) => {
        if (i === index) {
          slide.classList.add("active");
        } else {
          slide.classList.remove("active");
        }
      });

      // Update Indicator highlights
      indicators.forEach((ind, i) => {
        if (i === index) {
          ind.classList.add("active");
        } else {
          ind.classList.remove("active");
        }
      });

      currentSlideIndex = index;
    };

    nextBtn.addEventListener("click", () => {
      let index = currentSlideIndex + 1;
      if (index >= slides.length) index = 0;
      updateCarousel(index);
    });

    prevBtn.addEventListener("click", () => {
      let index = currentSlideIndex - 1;
      if (index < 0) index = slides.length - 1;
      updateCarousel(index);
    });

    indicators.forEach((indicator, index) => {
      indicator.addEventListener("click", () => {
        updateCarousel(index);
      });
    });

    // Auto rotate every 8 seconds for dynamic aesthetics
    let autoRotateTimer = setInterval(() => {
      let index = currentSlideIndex + 1;
      if (index >= slides.length) index = 0;
      updateCarousel(index);
    }, 8000);

    // Reset timer on manual navigation
    const resetTimer = () => {
      clearInterval(autoRotateTimer);
      autoRotateTimer = setInterval(() => {
        let index = currentSlideIndex + 1;
        if (index >= slides.length) index = 0;
        updateCarousel(index);
      }, 8000);
    };

    nextBtn.addEventListener("click", resetTimer);
    prevBtn.addEventListener("click", resetTimer);
    indicators.forEach((ind) => ind.addEventListener("click", resetTimer));
  }

  // 8. Guest Selector Increments
  const guestsInput = document.getElementById("booking-guests");
  const minusBtn = document.getElementById("guests-minus");
  const plusBtn = document.getElementById("guests-plus");

  if (guestsInput && minusBtn && plusBtn) {
    minusBtn.addEventListener("click", () => {
      let val = parseInt(guestsInput.value);
      if (val > 1) {
        guestsInput.value = val - 1;
      }
    });

    plusBtn.addEventListener("click", () => {
      let val = parseInt(guestsInput.value);
      if (val < 10) {
        guestsInput.value = val + 1;
      }
    });
  }

  // 9. Interactive Step-by-Step Table Booking Form Setup
  const bookingForm = document.getElementById("booking-form");
  const step1Next = document.getElementById("step-1-next");
  const step2Prev = document.getElementById("step-2-prev");
  const steps = document.querySelectorAll(".form-step");
  const successOverlay = document.getElementById("booking-success-message");
  
  if (bookingForm && step1Next && step2Prev) {
    // Step 1 Validation & Next Navigation
    step1Next.addEventListener("click", () => {
      const dateVal = document.getElementById("booking-date").value;
      const timeVal = document.getElementById("booking-time").value;

      if (!dateVal || !timeVal) {
        alert("Please select both a date and time slot.");
        return;
      }

      // Transition to contact info (Step 2)
      steps[0].classList.remove("active");
      steps[1].classList.add("active");
    });

    // Step 2 Back to Step 1 Navigation
    step2Prev.addEventListener("click", () => {
      steps[1].classList.remove("active");
      steps[0].classList.add("active");
    });

    // Handle Reservation Form Submission (Fake backend simulation)
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      // Retrieve form values
      const dateVal = document.getElementById("booking-date").value;
      const timeVal = document.getElementById("booking-time").value;
      const guestsVal = document.getElementById("booking-guests").value;
      const nameVal = document.getElementById("guest-name").value;

      // Map stub output ticket values
      const summaryDate = document.getElementById("summary-date");
      const summaryTime = document.getElementById("summary-time");
      const summaryGuests = document.getElementById("summary-guests");

      // Format Date nicely
      const formattedDate = new Date(dateVal).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric"
      });

      if (summaryDate && summaryTime && summaryGuests) {
        summaryDate.textContent = formattedDate;
        summaryTime.textContent = timeVal;
        summaryGuests.textContent = `${guestsVal} Guest${guestsVal > 1 ? "s" : ""}`;
      }

      // Display ticket confirmation box
      successOverlay.classList.add("active");
      bookingForm.style.transform = "scale(0.95)";
      bookingForm.style.opacity = "0";
    });

    // Reset Booking screen back to step 1
    const newBookingBtn = document.getElementById("new-booking-btn");
    if (newBookingBtn) {
      newBookingBtn.addEventListener("click", () => {
        bookingForm.reset();
        guestsInput.value = "2"; // reset default guests
        successOverlay.classList.remove("active");
        steps[1].classList.remove("active");
        steps[0].classList.add("active");
        bookingForm.style.transform = "scale(1)";
        bookingForm.style.opacity = "1";
      });
    }
  }

  // 10. Newsletter Form Submission Simulation
  const newsletterForm = document.getElementById("newsletter-form");
  const newsletterSuccess = document.getElementById("newsletter-success-msg");

  if (newsletterForm && newsletterSuccess) {
    newsletterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      document.getElementById("newsletter-email").value = "";
      newsletterSuccess.style.display = "block";
      setTimeout(() => {
        newsletterSuccess.style.display = "none";
      }, 5000);
    });
  }
});
