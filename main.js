import { blogPosts } from './blog-data.js';

// DOM Elements
const postsContainer = document.getElementById('posts-container');
const blogReader = document.getElementById('blog-reader');
const readerHeroBg = document.getElementById('reader-hero-bg');
const readerHeroImg = document.getElementById('reader-hero-img');
const readerCat = document.getElementById('reader-cat');
const readerTitle = document.getElementById('reader-title-h1');
const readerDate = document.getElementById('reader-date');
const readerTime = document.getElementById('reader-time');
const readerBodyContent = document.getElementById('reader-body-content');
const readerCloseBtn = document.getElementById('reader-close-btn');

const scrollContainer = document.getElementById('main-content-scroll');
const heroBgImage = document.getElementById('hero-bg-image');

const dock = document.getElementById('dock');
const dockItems = document.querySelectorAll('.dock-item');

const imageLightbox = document.getElementById('image-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

const zoomInBtn = document.getElementById('zoom-in-btn');
const zoomOutBtn = document.getElementById('zoom-out-btn');
const zoomLevelText = document.getElementById('zoom-level-text');

// Reviews Elements
const reviewForm = document.getElementById('review-form');
const reviewNameInput = document.getElementById('review-name');
const reviewTextInput = document.getElementById('review-text');
const ratingValueInput = document.getElementById('review-rating-value');
const reviewStarsContainer = document.getElementById('review-stars-container');
const reviewsListContainer = document.getElementById('reviews-list-container');

// State Variables
let currentFilter = 'all';
let activeCardId = null;
let activeCardElement = null;
let textZoomLevel = 1.0;
let selectedFormRating = 0;

// Default Pre-loaded Reviews data
const defaultReviews = {
  1: [
    { name: "Sarah Jenkins", rating: 5, text: "This breakdown of spring physics is exactly what I needed. The explanation of tension and damping clarified why my CSS transitions always felt synthetic!", date: "July 10, 2026" },
    { name: "Alex Rivera", rating: 4, text: "Excellent article. I love the concept of treating interfaces like physical tools. The card animations on this blog are a perfect example!", date: "July 09, 2026" }
  ],
  2: [
    { name: "Siddharth Gupta", rating: 5, text: "Container queries are a absolute game changer for design systems. Outstanding breakdown of syntax and container-type contexts.", date: "July 08, 2026" }
  ],
  3: [
    { name: "Marcus Thorne", rating: 5, text: "Lightweight V8 isolates are indeed the future. Latency is the silent killer of conversions, this edge workers overview is spot on.", date: "July 06, 2026" }
  ],
  4: [
    { name: "Sophia Martinez", rating: 5, text: "Typography is the soul of visual layout. I really appreciate the section explaining Optical Sizing in variable fonts.", date: "June 29, 2026" }
  ]
};

// Initialize Application
function init() {
  renderPosts(blogPosts);
  setupDockEffects();
  setupScrollAnimations();
  setupAccessibilityZoom();
  setupLightbox();
  setupReviewStarSelection();
  setupReviewFormSubmission();
  
  // Close reader event
  readerCloseBtn.addEventListener('click', closeActiveArticle);
}

// 1. Dynamic Post Rendering
function renderPosts(posts) {
  postsContainer.innerHTML = '';
  
  const filteredPosts = currentFilter === 'all' 
    ? posts 
    : posts.filter(post => post.category.toLowerCase() === currentFilter.toLowerCase());

  filteredPosts.forEach((post, index) => {
    const card = document.createElement('div');
    card.className = 'blog-card';
    card.id = `post-card-${post.id}`;
    card.setAttribute('data-id', post.id);
    card.setAttribute('role', 'article');
    card.setAttribute('tabindex', '0');
    
    // Add dynamic animation delays for clean entry grid effect
    card.style.animation = `heroEntry 1.5s cubic-bezier(0.16, 1, 0.3, 1) ${index * 0.1}s both`;
    
    card.innerHTML = `
      <div class="card-image-wrapper">
        <div class="card-image" id="card-img-${post.id}" style="background-image: url('${post.coverImage}');"></div>
      </div>
      <div class="card-overlay"></div>
      <div class="card-info">
        <span class="card-category">${post.category}</span>
        <h2 class="card-title">${post.title}</h2>
        <p class="card-summary">${post.summary}</p>
        <div class="card-meta">
          <span>${post.date}</span>
          <span class="read-more">Read Story <i class="fa-solid fa-arrow-right"></i></span>
        </div>
      </div>
    `;

    // Click to Open Post
    card.addEventListener('click', (e) => {
      openArticle(post, card);
    });

    // Keyboard support for accessibility
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openArticle(post, card);
      }
    });

    postsContainer.appendChild(card);
  });
}

// 2. macOS Proximity Hover Dock Nav
function setupDockEffects() {
  const PROXIMITY_RANGE = 180; // Distance in pixels to trigger scaling
  const MAX_SCALE = 1.5; // Maximum zoom scale of dock items

  // Category filter handlers
  dockItems.forEach(item => {
    item.addEventListener('click', () => {
      dockItems.forEach(d => d.classList.remove('active'));
      item.classList.add('active');
      currentFilter = item.getAttribute('data-category');
      renderPosts(blogPosts);
    });
  });

  // Track mouse and scale based on proximity
  document.addEventListener('mousemove', (e) => {
    const dockRect = dock.getBoundingClientRect();
    
    // Check if mouse is near the dock vertically
    const isNearDock = (
      e.clientY >= dockRect.top - PROXIMITY_RANGE &&
      e.clientY <= dockRect.bottom + PROXIMITY_RANGE &&
      e.clientX >= dockRect.left - PROXIMITY_RANGE &&
      e.clientX <= dockRect.right + PROXIMITY_RANGE
    );

    if (isNearDock) {
      dockItems.forEach(item => {
        const rect = item.getBoundingClientRect();
        const itemCenterX = rect.left + rect.width / 2;
        const itemCenterY = rect.top + rect.height / 2;
        
        // Calculate distance from cursor to item center
        const distance = Math.hypot(e.clientX - itemCenterX, e.clientY - itemCenterY);
        
        if (distance < PROXIMITY_RANGE) {
          // Normalize distance between 0 and 1
          const ratio = (PROXIMITY_RANGE - distance) / PROXIMITY_RANGE;
          // Apply cosine easing for soft, fluid curve
          const scale = 1 + (MAX_SCALE - 1) * Math.sin(ratio * (Math.PI / 2));
          
          item.style.transform = `scale(${scale})`;
          // Adjust margin to prevent layout overlaps and smooth horizontal expansion
          const margin = (scale - 1) * 12;
          item.style.margin = `0 ${margin}px`;
        } else {
          resetDockItem(item);
        }
      });
    } else {
      resetDockItems();
    }
  });

  document.addEventListener('mouseleave', resetDockItems);
  
  function resetDockItem(item) {
    item.style.transform = 'scale(1)';
    item.style.margin = '0 0px';
  }

  function resetDockItems() {
    dockItems.forEach(resetDockItem);
  }
}

// 3. Scroll-bound Hero Zoom Animation
function setupScrollAnimations() {
  let isTicking = false;

  scrollContainer.addEventListener('scroll', () => {
    if (!isTicking) {
      window.requestAnimationFrame(() => {
        const scrollTop = scrollContainer.scrollTop;
        
        // Zoom background image on scroll
        const scaleVal = 1.05 - (scrollTop * 0.0001); // Slowly shrink back or zoom in depending on direction
        const parallaxVal = scrollTop * 0.4;
        
        if (heroBgImage) {
          heroBgImage.style.transform = `scale(${Math.max(1, scaleVal)}) translateY(${parallaxVal}px)`;
          heroBgImage.style.opacity = Math.max(0.2, 1 - (scrollTop / 800));
        }

        isTicking = false;
      });
      isTicking = true;
    }
  });
}

// 4. Apple Card-to-Page Expansion (FLIP Transition)
function openArticle(post, card) {
  activeCardId = post.id;
  activeCardElement = card;
  
  // Populate reader content
  readerHeroImg.style.backgroundImage = `url('${post.coverImage}')`;
  readerCat.textContent = post.category;
  readerTitle.textContent = post.title;
  readerDate.textContent = post.date;
  readerTime.textContent = post.readTime;
  readerBodyContent.innerHTML = post.content;

  // Add click listeners to zoomable images in the content
  const zoomableImages = readerBodyContent.querySelectorAll('.image-wrapper img');
  zoomableImages.forEach(img => {
    img.addEventListener('click', () => {
      const captionText = img.nextElementSibling ? img.nextElementSibling.textContent : '';
      openLightbox(img.src, captionText);
    });
  });

  // Render post-specific reviews
  renderReviews(post.id);

  // --- FLIP ANIMATION ---
  
  // Get card position and dimensions (First)
  const firstRect = card.getBoundingClientRect();

  // Set reader state to prepare calculations (disable transition first)
  blogReader.classList.add('flipping');
  blogReader.classList.add('open');
  document.body.classList.add('modal-open');

  // Get expanded hero coordinates (Last)
  const lastRect = readerHeroBg.getBoundingClientRect();

  // Calculate inversion math
  const deltaX = firstRect.left - lastRect.left;
  const deltaY = firstRect.top - lastRect.top;
  const deltaW = firstRect.width / lastRect.width;
  const deltaH = firstRect.height / lastRect.height;

  // Apply inverse transforms to card overlay/reader-hero to shrink it down to the card bounds (Invert)
  readerHeroBg.style.transformOrigin = 'top left';
  readerHeroBg.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${deltaW}, ${deltaH})`;
  readerHeroBg.style.borderRadius = '24px';
  
  // Fade content details out during transition calculation
  readerBodyContent.style.opacity = '0';
  readerBodyContent.style.transform = 'translateY(30px)';

  // Force reflow
  readerHeroBg.offsetHeight;

  // Remove flipping class to re-enable transitions, then play the transition (Play)
  blogReader.classList.remove('flipping');
  
  // Animate the hero to its natural full screen size (scale 1, translate 0)
  readerHeroBg.style.transition = 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
  readerHeroBg.style.transform = 'none';
  readerHeroBg.style.borderRadius = '0px';

  // Smoothly fade in content body
  setTimeout(() => {
    readerBodyContent.style.transition = 'opacity 0.6s cubic-bezier(0.25, 1, 0.5, 1), transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
    readerBodyContent.style.opacity = '1';
    readerBodyContent.style.transform = 'translateY(0)';
  }, 150);
}

function closeActiveArticle() {
  if (!activeCardElement) return;

  const cardRect = activeCardElement.getBoundingClientRect();
  const heroRect = readerHeroBg.getBoundingClientRect();

  // Calculate scaling factors back to original card size
  const deltaX = cardRect.left - heroRect.left;
  const deltaY = cardRect.top - heroRect.top;
  const deltaW = cardRect.width / heroRect.width;
  const deltaH = cardRect.height / heroRect.height;

  // Fade body text out quickly
  readerBodyContent.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
  readerBodyContent.style.opacity = '0';
  readerBodyContent.style.transform = 'translateY(20px)';

  // Shrink the reader hero back to card boundaries
  readerHeroBg.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), border-radius 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
  readerHeroBg.style.borderRadius = '24px';
  readerHeroBg.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${deltaW}, ${deltaH})`;

  // After completion of animation, remove classes and clear layout
  setTimeout(() => {
    blogReader.classList.remove('open');
    document.body.classList.remove('modal-open');
    
    // Clear inline styles
    readerHeroBg.style.transform = '';
    readerHeroBg.style.transformOrigin = '';
    readerHeroBg.style.transition = '';
    readerHeroBg.style.borderRadius = '';
    
    readerBodyContent.style.transition = '';
    readerBodyContent.style.opacity = '';
    readerBodyContent.style.transform = '';

    // Reset review form inputs
    resetReviewForm();

    activeCardElement.focus();
    activeCardElement = null;
    activeCardId = null;
  }, 500);
}

// 5. Image Lightbox Zoom
function setupLightbox() {
  lightboxCloseBtn.addEventListener('click', closeLightbox);
  imageLightbox.addEventListener('click', (e) => {
    if (e.target === imageLightbox || e.target === lightboxImg) {
      closeLightbox();
    }
  });

  // Press escape key to close lightbox or reader
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (imageLightbox.classList.contains('open')) {
        closeLightbox();
      } else if (blogReader.classList.contains('open')) {
        closeActiveArticle();
      }
    }
  });
}

function openLightbox(src, caption) {
  lightboxImg.src = src;
  lightboxCaption.textContent = caption || '';
  imageLightbox.classList.add('open');
  imageLightbox.setAttribute('aria-hidden', 'false');
}

function closeLightbox() {
  imageLightbox.classList.remove('open');
  imageLightbox.setAttribute('aria-hidden', 'true');
  setTimeout(() => {
    lightboxImg.src = '';
    lightboxCaption.textContent = '';
  }, 400);
}

// 6. Text Accessibility Zoom Sizing
function setupAccessibilityZoom() {
  const ZOOM_STEP = 0.1;
  const MIN_ZOOM = 0.8;
  const MAX_ZOOM = 1.5;

  zoomInBtn.addEventListener('click', () => {
    if (textZoomLevel < MAX_ZOOM) {
      textZoomLevel = parseFloat((textZoomLevel + ZOOM_STEP).toFixed(1));
      updateTextZoom();
    }
  });

  zoomOutBtn.addEventListener('click', () => {
    if (textZoomLevel > MIN_ZOOM) {
      textZoomLevel = parseFloat((textZoomLevel - ZOOM_STEP).toFixed(1));
      updateTextZoom();
    }
  });

  function updateTextZoom() {
    // Modify CSS Custom variable on root html
    document.documentElement.style.setProperty('--text-scale', textZoomLevel);
    zoomLevelText.textContent = `${Math.round(textZoomLevel * 100)}%`;
    
    // Toggle active state styling on buttons depending on limit boundaries
    zoomOutBtn.disabled = textZoomLevel <= MIN_ZOOM;
    zoomInBtn.disabled = textZoomLevel >= MAX_ZOOM;
  }
}

// --- 7. Reviews / Feedback Column Logic ---

// Set up visual hover and click feedback on the review rating stars
function setupReviewStarSelection() {
  const stars = reviewStarsContainer.querySelectorAll('.star-btn');
  
  stars.forEach((star, index) => {
    // Handle Click
    star.addEventListener('click', () => {
      selectedFormRating = index + 1;
      ratingValueInput.value = selectedFormRating;
      updateStarsState(selectedFormRating);
    });

    // Handle Hover (Enter)
    star.addEventListener('mouseenter', () => {
      highlightStars(index + 1);
    });

    // Handle Hover (Leave)
    star.addEventListener('mouseleave', () => {
      updateStarsState(selectedFormRating);
    });
  });

  function highlightStars(count) {
    stars.forEach((star, idx) => {
      if (idx < count) {
        star.classList.add('hover');
        star.classList.replace('fa-regular', 'fa-solid');
      } else {
        star.classList.remove('hover');
        star.classList.replace('fa-solid', 'fa-regular');
      }
    });
  }

  function updateStarsState(count) {
    stars.forEach((star, idx) => {
      star.classList.remove('hover');
      if (idx < count) {
        star.classList.add('active');
        star.classList.replace('fa-regular', 'fa-solid');
      } else {
        star.classList.remove('active');
        star.classList.replace('fa-solid', 'fa-regular');
      }
    });
  }
}

// Fetch Reviews from LocalStorage, falling back to defaultReviews if empty
function getReviewsForPost(postId) {
  const storageKey = `aether_reviews_post_${postId}`;
  const localData = localStorage.getItem(storageKey);
  
  if (localData) {
    return JSON.parse(localData);
  }
  
  // Return mock defaults if no user reviews written yet
  return defaultReviews[postId] || [];
}

// Save Reviews array to LocalStorage
function saveReviewsForPost(postId, reviews) {
  const storageKey = `aether_reviews_post_${postId}`;
  localStorage.setItem(storageKey, JSON.stringify(reviews));
}

// Render the reviews inside the article reader
function renderReviews(postId) {
  reviewsListContainer.innerHTML = '';
  const reviews = getReviewsForPost(postId);

  if (reviews.length === 0) {
    reviewsListContainer.innerHTML = `
      <div class="no-reviews">
        <i class="fa-regular fa-comment-dots" style="font-size: 2rem; color: var(--text-tertiary); margin-bottom: 0.5rem; display: block;"></i>
        No reviews yet. Be the first to share your feedback!
      </div>
    `;
    return;
  }

  // Render from newest to oldest
  reviews.slice().reverse().forEach((review, index) => {
    const item = document.createElement('div');
    item.className = 'review-item glass-element';
    
    // Animate item slide-in sequentially
    item.style.animationDelay = `${index * 0.08}s`;

    // Render stars HTML
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= review.rating) {
        starsHtml += '<i class="fa-solid fa-star"></i>';
      } else {
        starsHtml += '<i class="fa-regular fa-star" style="color: var(--text-tertiary);"></i>';
      }
    }

    item.innerHTML = `
      <div class="review-header">
        <div class="review-author-info">
          <span class="review-author">${escapeHtml(review.name)}</span>
          <span class="review-date">${review.date}</span>
        </div>
        <div class="review-stars">${starsHtml}</div>
      </div>
      <p class="review-body">${escapeHtml(review.text)}</p>
    `;

    reviewsListContainer.appendChild(item);
  });
}

// Handle submitting the feedback review form
function setupReviewFormSubmission() {
  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!activeCardId) return;

    const name = reviewNameInput.value.trim();
    const text = reviewTextInput.value.trim();
    const rating = parseInt(ratingValueInput.value) || 5; // Default to 5 stars if not selected

    if (!name || !text) return;

    // Format today's date
    const options = { year: 'numeric', month: 'long', day: '2-digit' };
    const dateStr = new Date().toLocaleDateString('en-US', options);

    const newReview = { name, rating, text, date: dateStr };

    // Get current list, add new one, save and re-render
    const reviews = getReviewsForPost(activeCardId);
    reviews.push(newReview);
    saveReviewsForPost(activeCardId, reviews);

    // Dynamic submit confirmation effect (Apple style visual success alert)
    const submitBtn = document.getElementById('review-submit-btn');
    const originalContent = submitBtn.innerHTML;
    
    submitBtn.style.background = '#34c759'; // Success green
    submitBtn.style.boxShadow = '0 0 15px rgba(52, 199, 89, 0.4)';
    submitBtn.innerHTML = '<span>Review Submitted!</span> <i class="fa-solid fa-check animate-bounce"></i>';
    submitBtn.disabled = true;

    // Re-render comments container
    renderReviews(activeCardId);

    // Reset Form fields and stars
    resetReviewForm();

    // Reset button after success visual
    setTimeout(() => {
      submitBtn.style.background = '';
      submitBtn.style.boxShadow = '';
      submitBtn.innerHTML = originalContent;
      submitBtn.disabled = false;
    }, 2000);
  });
}

function resetReviewForm() {
  reviewForm.reset();
  selectedFormRating = 0;
  ratingValueInput.value = '0';
  const stars = reviewStarsContainer.querySelectorAll('.star-btn');
  stars.forEach(star => {
    star.classList.remove('active', 'hover');
    star.classList.replace('fa-solid', 'fa-regular');
  });
}

// Basic XSS Prevention utility
function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Run init on DOM load
window.addEventListener('DOMContentLoaded', init);
