// Longevity Lab - Main JavaScript functionality

// DOM elements
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');
const darkModeToggle = document.querySelector('.dark-mode-toggle');
const contactForm = document.getElementById('contactForm');

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  initializeNavigation();
  initializeDarkMode();
  initializeScrollReveal();
  initializeSmoothScrolling();
  initializeContactForm();
  initializeAnimations();
});

/**
 * Initialize mobile navigation functionality
 */
function initializeNavigation() {
  if (!navToggle || !navMenu) return;
  
  navToggle.addEventListener('click', function() {
    const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
    const newState = !isExpanded;
    
    // Update ARIA attribute
    navToggle.setAttribute('aria-expanded', newState.toString());
    
    // Toggle menu visibility
    navMenu.classList.toggle('active', newState);
    
    // Manage focus for accessibility
    if (newState) {
      // Focus first menu item when opened
      const firstMenuItem = navMenu.querySelector('a');
      if (firstMenuItem) {
        firstMenuItem.focus();
      }
    }
  });
  
  // Close menu when clicking outside
  document.addEventListener('click', function(event) {
    const isClickInsideNav = navToggle.contains(event.target) || navMenu.contains(event.target);
    
    if (!isClickInsideNav && navMenu.classList.contains('active')) {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('active');
    }
  });
  
  // Close menu on escape key
  document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape' && navMenu.classList.contains('active')) {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('active');
      navToggle.focus();
    }
  });
  
  // Close menu when navigating to a new page
  navMenu.addEventListener('click', function(event) {
    if (event.target.tagName === 'A') {
      navToggle.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('active');
    }
  });
}

/**
 * Initialize dark mode functionality with localStorage persistence
 */
function initializeDarkMode() {
  if (!darkModeToggle) return;
  
  // Check for saved theme preference or default to light mode
  const savedTheme = localStorage.getItem('theme') || 'light';
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme === 'auto' ? (prefersDark ? 'dark' : 'light') : savedTheme;
  
  // Apply initial theme
  document.documentElement.setAttribute('data-theme', initialTheme);
  updateDarkModeToggle(initialTheme);
  
  // Toggle dark mode
  darkModeToggle.addEventListener('click', function() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateDarkModeToggle(newTheme);
    
    // Announce theme change to screen readers
    announceThemeChange(newTheme);
  });
  
  // Listen for system theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'auto' || !savedTheme) {
      const newTheme = e.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', newTheme);
      updateDarkModeToggle(newTheme);
    }
  });
}

/**
 * Update dark mode toggle button appearance
 * @param {string} theme - Current theme ('light' or 'dark')
 */
function updateDarkModeToggle(theme) {
  if (!darkModeToggle) return;
  
  darkModeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
  darkModeToggle.setAttribute('aria-label', 
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  );
}

/**
 * Announce theme change to screen readers
 * @param {string} theme - New theme ('light' or 'dark')
 */
function announceThemeChange(theme) {
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', 'polite');
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = `Switched to ${theme} mode`;
  
  document.body.appendChild(announcement);
  
  // Remove after announcement
  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

/**
 * Initialize scroll reveal animations with Intersection Observer
 */
function initializeScrollReveal() {
  // Check if user prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  if (prefersReducedMotion) {
    // Show all elements immediately if reduced motion is preferred
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('visible');
    });
    return;
  }
  
  // Create intersection observer for scroll animations
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.1
  };
  
  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Stop observing after animation
      }
    });
  }, observerOptions);
  
  // Observe all elements with reveal class
  document.querySelectorAll('.reveal').forEach(el => {
    observer.observe(el);
  });
}

/**
 * Initialize smooth scrolling for anchor links
 */
function initializeSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      
      const targetId = this.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        
        // Update focus for accessibility
        targetElement.setAttribute('tabindex', '-1');
        targetElement.focus({ preventScroll: true });
        
        // Remove tabindex after focusing
        setTimeout(() => {
          targetElement.removeAttribute('tabindex');
        }, 1000);
      }
    });
  });
}

/**
 * Initialize contact form functionality
 */
function initializeContactForm() {
  if (!contactForm) return;
  
  const submitButton = contactForm.querySelector('.submit-button');
  const formStatus = document.getElementById('formStatus');
  
  // Form validation rules
  const validationRules = {
    name: {
      required: true,
      minLength: 2,
      message: 'Name must be at least 2 characters long'
    },
    email: {
      required: true,
      pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please enter a valid email address'
    },
    subject: {
      required: true,
      message: 'Please select a subject'
    },
    message: {
      required: true,
      minLength: 10,
      message: 'Message must be at least 10 characters long'
    },
    consent: {
      required: true,
      message: 'You must agree to be contacted'
    }
  };
  
  // Real-time validation
  Object.keys(validationRules).forEach(fieldName => {
    const field = contactForm.querySelector(`[name="${fieldName}"]`);
    if (field) {
      field.addEventListener('blur', () => validateField(field, validationRules[fieldName]));
      field.addEventListener('input', () => clearFieldError(field));
    }
  });
  
  // Form submission
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (validateForm()) {
      handleFormSubmission();
    }
  });
  
  /**
   * Validate individual form field
   * @param {HTMLElement} field - Form field element
   * @param {Object} rules - Validation rules for the field
   * @returns {boolean} - Whether field is valid
   */
  function validateField(field, rules) {
    const value = field.type === 'checkbox' ? field.checked : field.value.trim();
    const errorElement = document.getElementById(`${field.name}-error`);
    
    // Required validation
    if (rules.required && (!value || value === '')) {
      showFieldError(field, errorElement, rules.message || `${field.name} is required`);
      return false;
    }
    
    // Skip other validations if field is empty and not required
    if (!value && !rules.required) {
      clearFieldError(field);
      return true;
    }
    
    // Pattern validation (for email)
    if (rules.pattern && !rules.pattern.test(value)) {
      showFieldError(field, errorElement, rules.message);
      return false;
    }
    
    // Minimum length validation
    if (rules.minLength && value.length < rules.minLength) {
      showFieldError(field, errorElement, rules.message);
      return false;
    }
    
    // Checkbox validation
    if (field.type === 'checkbox' && rules.required && !value) {
      showFieldError(field, errorElement, rules.message);
      return false;
    }
    
    clearFieldError(field);
    return true;
  }
  
  /**
   * Show field error
   * @param {HTMLElement} field - Form field element
   * @param {HTMLElement} errorElement - Error message element
   * @param {string} message - Error message
   */
  function showFieldError(field, errorElement, message) {
    field.classList.add('error');
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add('visible');
    }
  }
  
  /**
   * Clear field error
   * @param {HTMLElement} field - Form field element
   */
  function clearFieldError(field) {
    field.classList.remove('error');
    const errorElement = document.getElementById(`${field.name}-error`);
    if (errorElement) {
      errorElement.classList.remove('visible');
      errorElement.textContent = '';
    }
  }
  
  /**
   * Validate entire form
   * @returns {boolean} - Whether form is valid
   */
  function validateForm() {
    let isValid = true;
    
    Object.keys(validationRules).forEach(fieldName => {
      const field = contactForm.querySelector(`[name="${fieldName}"]`);
      if (field && !validateField(field, validationRules[fieldName])) {
        isValid = false;
      }
    });
    
    return isValid;
  }
  
  /**
   * Handle form submission
   */
  function handleFormSubmission() {
    const formData = new FormData(contactForm);
    const data = Object.fromEntries(formData.entries());
    
    // Disable submit button
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    
    // Simulate form processing delay
    setTimeout(() => {
      // Try to open mailto link
      const subject = encodeURIComponent(`${data.subject} - ${data.name}`);
      const body = encodeURIComponent(
        `Name: ${data.name}\n` +
        `Email: ${data.email}\n` +
        `Subject: ${data.subject}\n\n` +
        `Message:\n${data.message}\n\n` +
        `Consent: ${data.consent ? 'Yes' : 'No'}`
      );
      
      const mailtoLink = `mailto:contact@longevitylab.com?subject=${subject}&body=${body}`;
      
      // Try to open mail client
      const mailWindow = window.open(mailtoLink, '_self');
      
      // Check if mailto was successful
      setTimeout(() => {
        if (document.hasFocus()) {
          // Mailto likely failed, show success message instead
          showFormStatus(
            'Thank you for your message! Please email us directly at contact@longevitylab.com or copy the message details below.',
            'success'
          );
          
          // Show formatted message for copying
          const formattedMessage = `
            <div style="background: var(--bg-tertiary); padding: var(--spacing-md); border-radius: var(--radius-sm); margin-top: var(--spacing-md); font-family: monospace; font-size: var(--font-size-sm);">
              <strong>To:</strong> contact@longevitylab.com<br>
              <strong>Subject:</strong> ${data.subject} - ${data.name}<br><br>
              <strong>Name:</strong> ${data.name}<br>
              <strong>Email:</strong> ${data.email}<br>
              <strong>Subject:</strong> ${data.subject}<br><br>
              <strong>Message:</strong><br>
              ${data.message.replace(/\n/g, '<br>')}
            </div>
          `;
          
          formStatus.innerHTML = formStatus.innerHTML + formattedMessage;
        } else {
          // Mailto likely succeeded
          showFormStatus('Your email client should have opened with your message. If not, please email us directly at contact@longevitylab.com', 'success');
        }
        
        // Reset form
        contactForm.reset();
        
        // Re-enable submit button
        submitButton.disabled = false;
        submitButton.textContent = 'Send Message';
        
      }, 1000);
      
    }, 1000);
  }
  
  /**
   * Show form status message
   * @param {string} message - Status message
   * @param {string} type - Message type ('success' or 'error')
   */
  function showFormStatus(message, type) {
    if (!formStatus) return;
    
    formStatus.textContent = message;
    formStatus.className = `form-status ${type}`;
    formStatus.style.display = 'block';
    
    // Auto-hide after 10 seconds for success messages
    if (type === 'success') {
      setTimeout(() => {
        formStatus.style.display = 'none';
      }, 10000);
    }
  }
}

/**
 * Initialize interactive animations and effects
 */
function initializeAnimations() {
  initializeTimelineAnimations();
  initializeFlowDiagram();
  initializeCardHoverEffects();
}

/**
 * Initialize timeline animations
 */
function initializeTimelineAnimations() {
  const timelineItems = document.querySelectorAll('.incentive-timeline .timeline-item');
  
  timelineItems.forEach((item, index) => {
    item.addEventListener('click', function() {
      // Remove active class from all items
      timelineItems.forEach(ti => ti.classList.remove('active'));
      
      // Add active class to clicked item
      this.classList.add('active');
      
      // Optional: Show corresponding detail content
      const phase = this.getAttribute('data-phase');
      if (phase) {
        showTimelineDetail(phase);
      }
    });
    
    // Add keyboard support
    item.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.click();
      }
    });
    
    // Make timeline items focusable
    item.setAttribute('tabindex', '0');
  });
  
  // Activate first item by default
  if (timelineItems.length > 0) {
    timelineItems[0].classList.add('active');
  }
}

/**
 * Show timeline detail content
 * @param {string} phase - Phase identifier
 */
function showTimelineDetail(phase) {
  // This function can be extended to show detailed content for each phase
  console.log(`Showing details for phase: ${phase}`);
}

/**
 * Initialize flow diagram interactions
 */
function initializeFlowDiagram() {
  const flowSteps = document.querySelectorAll('.flow-step');
  const flowDetails = document.querySelectorAll('.flow-detail');
  
  flowSteps.forEach((step, index) => {
    step.addEventListener('mouseenter', function() {
      const stepNumber = this.getAttribute('data-step');
      
      // Highlight corresponding detail
      flowDetails.forEach(detail => {
        const detailNumber = detail.getAttribute('data-detail');
        if (detailNumber === stepNumber) {
          detail.style.background = 'var(--primary-teal)';
          detail.style.color = 'white';
          detail.style.transform = 'scale(1.02)';
        } else {
          detail.style.background = 'var(--bg-primary)';
          detail.style.color = 'var(--text-secondary)';
          detail.style.transform = 'scale(1)';
        }
      });
    });
    
    step.addEventListener('mouseleave', function() {
      // Reset all details
      flowDetails.forEach(detail => {
        detail.style.background = 'var(--bg-primary)';
        detail.style.color = 'var(--text-secondary)';
        detail.style.transform = 'scale(1)';
      });
    });
  });
}

/**
 * Initialize card hover effects
 */
function initializeCardHoverEffects() {
  const cards = document.querySelectorAll('.card, .scenario-card');
  
  cards.forEach(card => {
    card.addEventListener('mouseenter', function() {
      // Add subtle animation on hover
      this.style.transition = 'all 0.3s ease-out';
    });
  });
}

/**
 * Utility function for debouncing
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Utility function for throttling
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} - Throttled function
 */
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Performance optimization for scroll events
let ticking = false;

function updateOnScroll() {
  // Any scroll-based updates can be added here
  ticking = false;
}

window.addEventListener('scroll', function() {
  if (!ticking) {
    requestAnimationFrame(updateOnScroll);
    ticking = true;
  }
});

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    // Page is hidden, pause any animations or reduce activity
    console.log('Page hidden, reducing activity');
  } else {
    // Page is visible, resume normal activity
    console.log('Page visible, resuming activity');
  }
});

// Error handling for any uncaught errors
window.addEventListener('error', function(event) {
  console.error('JavaScript error occurred:', event.error);
  
  // Show user-friendly error message if needed
  const errorMessage = document.createElement('div');
  errorMessage.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--error);
    color: white;
    padding: 16px;
    border-radius: 8px;
    z-index: 1000;
    max-width: 300px;
    font-size: 14px;
  `;
  errorMessage.textContent = 'Something went wrong. Please refresh the page if you continue to experience issues.';
  
  document.body.appendChild(errorMessage);
  
  // Auto-remove error message after 5 seconds
  setTimeout(() => {
    if (errorMessage.parentNode) {
      document.body.removeChild(errorMessage);
    }
  }, 5000);
});

// Log successful initialization
console.log('Longevity Lab website initialized successfully');