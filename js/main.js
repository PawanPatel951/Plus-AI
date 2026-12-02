/**
 * PLUS AI - Main Interactive JavaScript
 * Mobile Navigation, Task Filtering, Sample Videos,
 * FAQ Accordion, Sticky Navbar and Form Handlers.
 */

document.addEventListener('DOMContentLoaded', () => {

  // =====================================================
  // DOM ELEMENTS
  // =====================================================

  const navbar = document.querySelector('.navbar');
  const btnHamburger = document.getElementById('btnHamburger');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerOverlay = document.getElementById('drawerOverlay');
  const btnCloseDrawer = document.getElementById('btnCloseDrawer');

  const drawerLinks = document.querySelectorAll(
    '.drawer-nav-list a'
  );

  // Modal Elements
  const loginModal = document.getElementById('loginModal');
  const uploadModal = document.getElementById('uploadModal');

  const modalOverlays = document.querySelectorAll('.modal-overlay');
  const modalCloseButtons = document.querySelectorAll('.btn-modal-close');
  const openLoginButtons = document.querySelectorAll('.btn-open-login');
  const openUploadButtons = document.querySelectorAll('.btn-open-upload');

  // Task Filters
  const taskFilterBtns = document.querySelectorAll('.task-filter-btn');
  const taskCards = document.querySelectorAll('.task-card');

  // FAQ Accordion
  const faqQuestions = document.querySelectorAll('.faq-question');

  // Sticky Mobile Action Bar
  const mobileStickyBar = document.getElementById('mobileStickyBar');
  const heroSection = document.getElementById('home');


  // =====================================================
  // MOBILE DRAWER NAVIGATION
  // =====================================================

  function openDrawer() {
    mobileDrawer.classList.add('active');
    drawerOverlay.classList.add('active');
    btnHamburger.classList.add('active');

    btnHamburger.setAttribute('aria-expanded', 'true');

    document.body.classList.add('drawer-open');
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('active');
    drawerOverlay.classList.remove('active');
    btnHamburger.classList.remove('active');

    btnHamburger.setAttribute('aria-expanded', 'false');

    document.body.classList.remove('drawer-open');
  }

  if (btnHamburger) {
    btnHamburger.addEventListener('click', () => {

      if (mobileDrawer.classList.contains('active')) {
        closeDrawer();
      } else {
        openDrawer();
      }

    });
  }

  if (btnCloseDrawer) {
    btnCloseDrawer.addEventListener('click', closeDrawer);
  }

  if (drawerOverlay) {
    drawerOverlay.addEventListener('click', closeDrawer);
  }

  // Close mobile menu after navigation click
  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
    });
  });


  // =====================================================
  // LOGIN AND UPLOAD MODALS
  // =====================================================

  function openModal(modal) {

    if (!modal) return;

    modal.classList.add('active');
    document.body.classList.add('modal-open');

    const firstInput = modal.querySelector(
      'input:not([type="hidden"])'
    );

    if (firstInput) {
      setTimeout(() => {
        firstInput.focus();
      }, 150);
    }

  }

  function closeModal(modal) {

    if (!modal) return;

    modal.classList.remove('active');
    document.body.classList.remove('modal-open');

  }

  // Open Login Modal
  openLoginButtons.forEach(btn => {

    btn.addEventListener('click', (e) => {

      e.preventDefault();

      closeDrawer();
      openModal(loginModal);

    });

  });

  // Open Upload Modal
  openUploadButtons.forEach(btn => {

    btn.addEventListener('click', (e) => {

      e.preventDefault();

      closeDrawer();
      openModal(uploadModal);

    });

  });

  // Close Modal Buttons
  modalCloseButtons.forEach(btn => {

    btn.addEventListener('click', () => {

      modalOverlays.forEach(overlay => {
        closeModal(overlay);
      });

    });

  });

  // Close modal when clicking outside
  modalOverlays.forEach(overlay => {

    overlay.addEventListener('click', (e) => {

      if (e.target === overlay) {
        closeModal(overlay);
      }

    });

  });

  // Escape key support
  document.addEventListener('keydown', (e) => {

    if (e.key === 'Escape') {

      closeDrawer();

      modalOverlays.forEach(overlay => {
        closeModal(overlay);
      });

    }

  });


  // =====================================================
  // FAQ ACCORDION
  // =====================================================

  faqQuestions.forEach(btn => {

    btn.addEventListener('click', () => {

      const item = btn.closest('.faq-item');

      const isExpanded =
        btn.getAttribute('aria-expanded') === 'true';

      // Close previously opened FAQ
      document.querySelectorAll('.faq-item.active')
        .forEach(openItem => {

          if (openItem !== item) {

            openItem.classList.remove('active');

            const otherBtn = openItem.querySelector(
              '.faq-question'
            );

            if (otherBtn) {
              otherBtn.setAttribute('aria-expanded', 'false');
            }

          }

        });

      // Toggle selected FAQ
      if (isExpanded) {

        item.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');

      } else {

        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');

      }

    });

  });


  // =====================================================
  // AVAILABLE VIDEO TASKS
  // CATEGORY FILTER + SHOW MORE / SHOW LESS
  // =====================================================

  const tasksMore = document.getElementById('tasksMore');

  function getInitialTaskCount() {
    if (window.innerWidth <= 600) return 3;
    if (window.innerWidth <= 991) return 4;
    return 6;
  }

  let activeTaskFilter = 'all';
  let tasksExpanded = false;

  function renderTasks() {
    const initialTaskCount = getInitialTaskCount();

    // Filter matching task cards
    const matching = Array.from(taskCards).filter(card => {

      return activeTaskFilter === 'all' ||
        card.dataset.category === activeTaskFilter;

    });

    // Hide all cards
    taskCards.forEach(card => {
      card.hidden = true;
    });

    // Display matching cards
    matching.slice(
      0,
      tasksExpanded ? matching.length : initialTaskCount
    ).forEach(card => {

      card.hidden = false;

    });

    // Update Show More button
    if (tasksMore) {

      tasksMore.hidden =
        matching.length <= initialTaskCount;

      tasksMore.setAttribute(
        'aria-expanded',
        String(tasksExpanded)
      );

      tasksMore.innerHTML = tasksExpanded
        ? 'Show Less <span aria-hidden="true">↑</span>'
        : 'Show More <span aria-hidden="true">↓</span>';

    }

  }

  // Category filter buttons
  taskFilterBtns.forEach(btn => {

    btn.addEventListener('click', () => {

      taskFilterBtns.forEach(b => {

        b.classList.toggle('active', b === btn);

        b.setAttribute(
          'aria-pressed',
          String(b === btn)
        );

      });

      activeTaskFilter = btn.dataset.filter;

      // Reset expanded state when category changes
      tasksExpanded = false;

      renderTasks();

    });

  });

  // Show More / Show Less button
  if (tasksMore) {

    tasksMore.addEventListener('click', () => {

      tasksExpanded = !tasksExpanded;

      renderTasks();

    });

  }

  // Initial task rendering
  renderTasks();
  let previousTaskCount = getInitialTaskCount();
  window.addEventListener('resize', () => {
    const count = getInitialTaskCount();
    if (count !== previousTaskCount) {
      previousTaskCount = count;
      renderTasks();
    }
  });


  // =====================================================
  // SAMPLE VIDEOS - AUTOPLAY, HOVER, AUTO NEXT
  // =====================================================
  {
    const section = document.getElementById('sample-videos');
    const videos = Array.from(document.querySelectorAll('.sample-video-card video'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hover = window.matchMedia('(hover: hover)');
    let current = 0;
    let visible = false;
    let enabled = true;

    function pauseAll(except) {
      videos.forEach(video => { if (video !== except) video.pause(); });
    }
    function play(index) {
      if (!videos.length || !visible || document.hidden || reducedMotion.matches || !enabled) return;
      current = index % videos.length;
      const video = videos[current];
      pauseAll(video);
      if (!video.paused) return;
      video.muted = true;
      if (video.ended) video.currentTime = 0;
      video.play().catch(() => {});
    }
    videos.forEach((video, index) => {
      const card = video.closest('.sample-video-card');
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.autoplay = false;
      video.loop = false;
      video.addEventListener('play', () => {
        current = index;
        pauseAll(video);
        card?.classList.add('is-playing');
      });
      video.addEventListener('pause', () => card?.classList.remove('is-playing'));
      video.addEventListener('ended', () => {
        card?.classList.remove('is-playing');
        play(index + 1);
      });
      card?.addEventListener('mouseenter', () => { if (hover.matches) play(index); });
    });
    function checkVisibility() {
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const next = rect.bottom > 0 && rect.top < window.innerHeight;
      if (next === visible) return;
      visible = next;
      if (visible) play(current); else pauseAll();
    }
    if (section && videos.length) {
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
          visible = entries[0].isIntersecting;
          if (visible) play(current); else pauseAll();
        });
        observer.observe(section);
      } else {
        window.addEventListener('scroll', checkVisibility, { passive: true });
        window.addEventListener('resize', checkVisibility);
        checkVisibility();
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) pauseAll(); else play(current);
    });
    const onMotionChange = () => { if (reducedMotion.matches) pauseAll(); else play(current); };
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', onMotionChange);
    else if (reducedMotion.addListener) reducedMotion.addListener(onMotionChange);
    window.setSampleAutoplay = value => {
      enabled = Boolean(value);
      if (enabled) play(current); else pauseAll();
    };
  }


  // =====================================================
  // NAVBAR HEIGHT AND RESPONSIVE MANAGEMENT
  // =====================================================

  const sections = document.querySelectorAll('section[id]');

  const desktopNavLinks = document.querySelectorAll(
    '.nav-links a, .drawer-nav-list a'
  );

  function syncHeader() {

    if (navbar) {

      document.documentElement.style.setProperty(
        '--nav-height',
        `${navbar.offsetHeight}px`
      );

    }

  }

  // Set correct navbar height
  syncHeader();

  // Automatically update navbar height
  if (navbar && 'ResizeObserver' in window) {

    new ResizeObserver(syncHeader).observe(navbar);

  }

  // Handle screen resizing
  window.addEventListener('resize', () => {

    syncHeader();

    if (window.innerWidth > 1100) {
      closeDrawer();
    }

    handleScroll();

  });


  // =====================================================
  // NAVBAR SCROLL EFFECT
  // ACTIVE NAVIGATION AND STICKY MOBILE BAR
  // =====================================================

  function handleScroll() {

    const scrollY =
      window.pageYOffset ||
      document.documentElement.scrollTop;

    // Navbar scroll shadow
    if (navbar) {

      if (scrollY > 20) {

        navbar.classList.add('scrolled');

      } else {

        navbar.classList.remove('scrolled');

      }

    }

    // Sticky mobile action bar
    if (mobileStickyBar && heroSection) {

      const heroBottom =
        heroSection.offsetTop +
        heroSection.offsetHeight;

      if (scrollY > heroBottom - 200) {

        mobileStickyBar.classList.add('visible');

      } else {

        mobileStickyBar.classList.remove('visible');

      }

    }

    // Active navigation highlighting
    const offset = (navbar?.offsetHeight || 68) + 24;

    let current = sections[0]?.id;

    sections.forEach(section => {

      if (section.getBoundingClientRect().top <= offset) {

        current = section.id;

      }

    });

    // Activate contact link at page bottom
    if (
      scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 8
    ) {

      current = 'contact';

    }

    // Update desktop and mobile navigation
    desktopNavLinks.forEach(link => {

      const active =
        link.getAttribute('href') === `#${current}`;

      link.classList.toggle('active', active);

      if (active) {

        link.setAttribute('aria-current', 'location');

      } else {

        link.removeAttribute('aria-current');

      }

    });

  }

  // Scroll event
  window.addEventListener(
    'scroll',
    handleScroll,
    { passive: true }
  );

  // Initial scroll check
  handleScroll();


  // =====================================================
  // LOGIN FORM
  // =====================================================

  const loginForm = document.getElementById('loginForm');

  if (loginForm) {

    loginForm.addEventListener('submit', (e) => {

      e.preventDefault();

      alert(
        'Login is not connected to an authentication service yet.'
      );

    });

  }


  // =====================================================
  // CONTACT FORM - GOOGLE SHEETS + EMAIL CONFIRMATION
  // =====================================================

  const contactForm = document.getElementById('contactForm');
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxGDXNSawwJfbunXoW5WoB4RRa3ObR8k9bweumhjzPe9U5C8X4GfPr-nA8RX8hA80F8/exec';

  if (contactForm) {
    const button = document.getElementById('contactSubmitBtn') ||
      contactForm.querySelector('button[type="submit"]');
    let status = document.getElementById('contactFormStatus');
    if (!status) {
      status = document.createElement('div');
      status.id = 'contactFormStatus';
      status.setAttribute('role', 'status');
      status.setAttribute('aria-live', 'polite');
      contactForm.appendChild(status);
    }
    let isSubmitting = false;

    function showContactStatus(type, message) {
      status.className = `contact-form-status ${type}`;
      status.hidden = false;
      status.textContent = message;
    }

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (isSubmitting || !contactForm.reportValidity()) return;

      const fields = new FormData(contactForm);
      const data = Object.fromEntries(
        ['name', 'email', 'phone', 'message', 'website'].map(key =>
          [key, String(fields.get(key) || '').trim()])
      );

      if (data.website) {
        showContactStatus('error', 'Invalid submission.');
        return;
      }
      if (!data.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
          !/^[6-9]\d{9}$/.test(data.phone) || !data.message ||
          data.name.length > 100 || data.email.length > 254 || data.message.length > 2000) {
        showContactStatus('error', 'Please enter a valid name, email, 10-digit mobile number and message.');
        return;
      }

      isSubmitting = true;
      const originalButtonText = button?.textContent || 'Submit Message';
      if (button) {
        button.disabled = true;
        button.classList.add('is-loading');
        button.innerHTML = '<span class="contact-loader" aria-hidden="true"></span><span>Sending Message...</span>';
      }
      showContactStatus('loading', 'Please wait while we submit your inquiry.');

      try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const result = await response.json();
        if (result.success === true) {
          contactForm.reset();
          const popup = document.getElementById('contactSuccessPopup');
          if (popup) {
            status.hidden = true;
            status.textContent = '';
            showContactSuccessPopup();
          } else {
            showContactStatus('success', 'Thank you! Your message has been received.');
          }
        } else {
          showContactStatus('error', result.message || 'Unable to submit your message.');
        }
      } catch (error) {
        console.error('Contact submission error:', error);
        showContactStatus('error', 'We could not confirm your submission. Your message may already have been received. Please check your email before trying again.');
      } finally {
        isSubmitting = false;
        if (button) {
          button.disabled = false;
          button.classList.remove('is-loading');
          button.textContent = originalButtonText;
        }
      }
    });
  }


  // =====================================================
  // VIDEO REGISTRATION / UPLOAD FORM
  // =====================================================

  const uploadForm = document.getElementById('uploadForm');

  if (uploadForm) {

    uploadForm.addEventListener('submit', (e) => {

      e.preventDefault();

      alert(
        'Registration is not connected yet. Your details have not been submitted.'
      );

    });

  }

});


// =======================================================
// GLOBAL COMPENSATION RATE UPDATE
// Example: window.setPlusAiRate('₹400');
// =======================================================

window.setPlusAiRate = function(newRate) {

  document.querySelectorAll('.price-val').forEach(el => {

    el.textContent = newRate;

  });

  console.log(`Plus AI rate updated to: ${newRate}`);

};

// =====================================================
// CONTACT SUCCESS POPUP
// =====================================================

let contactPopupTimer;

function showContactSuccessPopup() {

  const popup = document.getElementById(
    'contactSuccessPopup'
  );

  if (!popup) return;

  clearTimeout(contactPopupTimer);

  // Show popup
  popup.hidden = false;

  // Automatically close after 3 seconds
  contactPopupTimer = setTimeout(() => {

    popup.hidden = true;

  }, 3000);

  // Close when clicking outside
  popup.onclick = (e) => {

    if (e.target === popup) {

      clearTimeout(contactPopupTimer);

      popup.hidden = true;

    }

  };

}