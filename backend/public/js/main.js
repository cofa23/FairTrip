// FairTrip Main JavaScript
(function() {
  'use strict';

  // ============================================
  // 1. Mobile Menu Toggle
  // ============================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', function() {
      mobileMenu.classList.toggle('hidden');
      const icon = mobileMenuBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });

    // Close mobile menu when clicking a link
    mobileMenu.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', function() {
        mobileMenu.classList.add('hidden');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) {
          icon.classList.remove('fa-times');
          icon.classList.add('fa-bars');
        }
      });
    });
  }

  // ============================================
  // 2. Search Form Loading State
  // ============================================
  const searchForms = document.querySelectorAll('form[id$="-search"], #hero-search, form[action="/search"]');
  searchForms.forEach(function(form) {
    form.addEventListener('submit', function(e) {
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        const originalHtml = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner"></span>';
        submitBtn.classList.add('opacity-80');
        // Store original content to restore if needed
        submitBtn.dataset.originalHtml = originalHtml;
      }
    });
  });

  // ============================================
  // 3. Password Toggle Visibility
  // ============================================
  document.querySelectorAll('.password-toggle').forEach(function(btn) {
    btn.addEventListener('click', function() {
      const input = this.parentElement.querySelector('input');
      const icon = this.querySelector('i');
      if (input && icon) {
        if (input.type === 'password') {
          input.type = 'text';
          icon.classList.remove('fa-eye');
          icon.classList.add('fa-eye-slash');
        } else {
          input.type = 'password';
          icon.classList.remove('fa-eye-slash');
          icon.classList.add('fa-eye');
        }
      }
    });
  });

  // ============================================
  // 4. Compare Checkbox Functionality
  // ============================================
  const compareCheckboxes = document.querySelectorAll('.compare-checkbox');
  const compareBtn = document.getElementById('compare-btn');
  const compareCount = document.getElementById('compare-count');
  let compareItems = [];

  function updateCompareUI() {
    compareItems = [];
    compareCheckboxes.forEach(function(cb) {
      if (cb.checked) {
        compareItems.push(cb.value);
        cb.closest('.service-card')?.classList.add('selected-for-compare');
      } else {
        cb.closest('.service-card')?.classList.remove('selected-for-compare');
      }
    });

    if (compareCount) {
      compareCount.textContent = compareItems.length;
    }

    if (compareBtn) {
      compareBtn.disabled = compareItems.length < 2;
    }
  }

  compareCheckboxes.forEach(function(cb) {
    cb.addEventListener('change', updateCompareUI);
  });

  // Max 4 items limit
  compareCheckboxes.forEach(function(cb) {
    cb.addEventListener('change', function() {
      if (this.checked) {
        const checkedCount = document.querySelectorAll('.compare-checkbox:checked').length;
        if (checkedCount > 4) {
          this.checked = false;
          showToast('You can compare up to 4 services at a time', 'warning');
          updateCompareUI();
        }
      }
    });
  });

  // ============================================
  // 5. Comparison Modal
  // ============================================
  const compareModal = document.getElementById('compare-modal');
  const closeCompareBtns = document.querySelectorAll('#close-compare, #close-compare-bottom');
  const compareTableContainer = document.getElementById('compare-table-container');

  function openCompareModal() {
    if (!compareModal || !compareTableContainer) return;

    // Build comparison table
    let html = '<table class="w-full text-sm">';
    html += '<thead><tr class="border-b border-gray-200">';
    html += '<th class="text-left py-3 pr-4 font-semibold text-gray-600"></th>';

    // Get selected service cards
    const selectedCards = document.querySelectorAll('.compare-checkbox:checked');
    selectedCards.forEach(function(cb) {
      const card = cb.closest('.service-card');
      const name = card ? card.querySelector('h3 a')?.textContent || card.querySelector('h3')?.textContent : 'Service';
      html += '<th class="text-center py-3 px-3 font-semibold text-gray-900">' + name.trim() + '</th>';
    });

    html += '</tr></thead><tbody>';

    // Price row
    html += '<tr class="border-b border-gray-100">';
    html += '<td class="py-3 pr-4 font-medium text-gray-600">Price</td>';
    selectedCards.forEach(function(cb) {
      const card = cb.closest('.service-card');
      const price = card ? card.querySelector('.text-ocean-600')?.textContent || '$0' : '$0';
      html += '<td class="text-center py-3 px-3 font-bold text-ocean-600 text-lg">' + price.trim() + '</td>';
    });
    html += '</tr>';

    // Type row
    html += '<tr class="border-b border-gray-100 bg-gray-50">';
    html += '<td class="py-3 pr-4 font-medium text-gray-600">Type</td>';
    selectedCards.forEach(function(cb) {
      const card = cb.closest('.service-card');
      const typeSpan = card ? card.querySelector('.bg-ocean-600') : null;
      html += '<td class="text-center py-3 px-3 text-gray-700">' + (typeSpan ? typeSpan.textContent.trim() : 'Tour') + '</td>';
    });
    html += '</tr>';

    // Duration row
    html += '<tr class="border-b border-gray-100">';
    html += '<td class="py-3 pr-4 font-medium text-gray-600">Duration</td>';
    selectedCards.forEach(function(cb) {
      const card = cb.closest('.service-card');
      const durationEl = card ? card.querySelector('.far.fa-clock')?.parentElement : null;
      html += '<td class="text-center py-3 px-3 text-gray-700">' + (durationEl ? durationEl.textContent.trim() : 'N/A') + '</td>';
    });
    html += '</tr>';

    // Location row
    html += '<tr class="border-b border-gray-100 bg-gray-50">';
    html += '<td class="py-3 pr-4 font-medium text-gray-600">Location</td>';
    selectedCards.forEach(function(cb) {
      const card = cb.closest('.service-card');
      const locEl = card ? card.querySelector('.fa-map-pin')?.parentElement : null;
      html += '<td class="text-center py-3 px-3 text-gray-700">' + (locEl ? locEl.textContent.trim() : 'N/A') + '</td>';
    });
    html += '</tr>';

    // Rating row
    html += '<tr class="border-b border-gray-100">';
    html += '<td class="py-3 pr-4 font-medium text-gray-600">Rating</td>';
    selectedCards.forEach(function(cb) {
      const card = cb.closest('.service-card');
      const starsEl = card ? card.querySelector('.text-sand-400') : null;
      html += '<td class="text-center py-3 px-3">' + (starsEl ? starsEl.outerHTML : 'N/A') + '</td>';
    });
    html += '</tr>';

    html += '</tbody></table>';

    compareTableContainer.innerHTML = html;
    compareModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeCompareModal() {
    if (compareModal) {
      compareModal.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  if (compareBtn) {
    compareBtn.addEventListener('click', openCompareModal);
  }

  closeCompareBtns.forEach(function(btn) {
    btn.addEventListener('click', closeCompareModal);
  });

  // Close modal on backdrop click
  if (compareModal) {
    compareModal.addEventListener('click', function(e) {
      if (e.target === this) {
        closeCompareModal();
      }
    });

    // Close with Escape key
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && !compareModal.classList.contains('hidden')) {
        closeCompareModal();
      }
    });
  }

  // ============================================
  // 6. Toast Notification System
  // ============================================
  function showToast(message, type) {
    type = type || 'info';
    const toast = document.createElement('div');
    toast.className = 'toast flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-sm font-medium';

    const bgColors = {
      success: 'bg-green-600 text-white',
      error: 'bg-red-600 text-white',
      warning: 'bg-sand-500 text-white',
      info: 'bg-ocean-600 text-white'
    };
    toast.className += ' ' + (bgColors[type] || bgColors.info);

    const icons = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      warning: 'fa-exclamation-triangle',
      info: 'fa-info-circle'
    };
    toast.innerHTML = '<i class="fas ' + (icons[type] || icons.info) + '"></i> ' + message;

    document.body.appendChild(toast);
    setTimeout(function() {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s';
      setTimeout(function() {
        toast.remove();
      }, 300);
    }, 3000);
  }

  // Make showToast available globally
  window.showToast = showToast;

  // ============================================
  // 7. Filter & Sort Functionality (Search Page)
  // ============================================
  const applyFiltersBtn = document.getElementById('apply-filters');
  const clearFiltersBtn = document.getElementById('clear-filters');
  const sortBySelect = document.getElementById('sort-by');

  function buildSearchUrl() {
    const params = new URLSearchParams();

    // Type
    const typeRadio = document.querySelector('input[name="filter-type"]:checked');
    if (typeRadio && typeRadio.value) {
      params.set('type', typeRadio.value);
    }

    // Location
    const locationInput = document.getElementById('filter-location');
    if (locationInput && locationInput.value) {
      params.set('location', locationInput.value);
    }

    // Price
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    if (priceMin && priceMin.value) params.set('min_price', priceMin.value);
    if (priceMax && priceMax.value) params.set('max_price', priceMax.value);

    // Rating
    const activeRating = document.querySelector('.rating-filter.bg-sand-50');
    if (activeRating) {
      params.set('min_rating', activeRating.dataset.rating);
    }

    // Sort
    if (sortBySelect && sortBySelect.value) {
      params.set('sort', sortBySelect.value);
    }

    return '/search?' + params.toString();
  }

  if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', function() {
      window.location.href = buildSearchUrl();
    });
  }

  // Rating filter buttons
  document.querySelectorAll('.rating-filter').forEach(function(btn) {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.rating-filter').forEach(function(b) {
        b.classList.remove('bg-sand-50', 'border-sand-400', 'text-sand-600');
        b.classList.add('text-gray-500');
      });
      this.classList.remove('text-gray-500');
      this.classList.add('bg-sand-50', 'border-sand-400', 'text-sand-600');
    });
  });

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', function() {
      document.querySelectorAll('input[type="radio"][name="filter-type"]').forEach(function(r) {
        if (r.value === '') r.checked = true;
      });
      const locInput = document.getElementById('filter-location');
      if (locInput) locInput.value = '';
      const priceMin = document.getElementById('price-min');
      const priceMax = document.getElementById('price-max');
      if (priceMin) priceMin.value = '';
      if (priceMax) priceMax.value = '';
      document.querySelectorAll('.rating-filter').forEach(function(b) {
        b.classList.remove('bg-sand-50', 'border-sand-400', 'text-sand-600');
        b.classList.add('text-gray-500');
      });
      if (sortBySelect) sortBySelect.value = '';
    });
  }

  if (sortBySelect) {
    sortBySelect.addEventListener('change', function() {
      window.location.href = buildSearchUrl();
    });
  }

  // ============================================
  // 8. Booking Form Price Calculator
  // ============================================
  const bookingForm = document.getElementById('booking-form');
  const guestInput = document.querySelector('input[name="guests"]');
  const guestCountDisplay = document.getElementById('guest-count-display');
  const baseTotal = document.getElementById('base-total');
  const addonsTotal = document.getElementById('addons-total');
  const grandTotal = document.getElementById('grand-total');
  const addonCheckboxes = document.querySelectorAll('.addon-checkbox');

  // Summary elements
  const summaryGuests = document.getElementById('summary-guests');
  const summaryGuestCount = document.getElementById('summary-guest-count');
  const summaryServiceTotal = document.getElementById('summary-service-total');
  const summaryAddons = document.getElementById('summary-addons');
  const summaryTotal = document.getElementById('summary-total');
  const bookingTotalDisplay = document.getElementById('booking-total-display');

  function calculateTotal() {
    // Parse base price from the first price in the page
    const priceText = document.querySelector('.text-3xl.font-bold.text-gray-900')?.textContent || '$75';
    const basePrice = parseFloat(priceText.replace('$', '')) || 75;
    const guests = parseInt(guestInput?.value || 1);

    // Calculate add-ons total
    let addons = 0;
    addonCheckboxes.forEach(function(cb) {
      if (cb.checked) {
        addons += parseFloat(cb.dataset.price) || 0;
      }
    });

    const serviceTotal = basePrice * guests;

    // Update main calculator
    if (guestCountDisplay) guestCountDisplay.textContent = guests;
    if (baseTotal) baseTotal.textContent = serviceTotal.toFixed(2);
    if (addonsTotal) addonsTotal.textContent = addons.toFixed(2);
    if (grandTotal) grandTotal.textContent = (serviceTotal + addons).toFixed(2);

    // Update summary sidebar
    if (summaryGuests) summaryGuests.textContent = guests;
    if (summaryGuestCount) summaryGuestCount.textContent = guests;
    if (summaryServiceTotal) summaryServiceTotal.textContent = serviceTotal.toFixed(2);
    if (summaryAddons) summaryAddons.textContent = addons.toFixed(2);
    if (summaryTotal) summaryTotal.textContent = (serviceTotal + addons).toFixed(2);
    if (bookingTotalDisplay) bookingTotalDisplay.textContent = (serviceTotal + addons).toFixed(2);
  }

  // Add guest change listener
  if (guestInput) {
    guestInput.addEventListener('input', calculateTotal);
  }

  // Add add-on change listeners
  addonCheckboxes.forEach(function(cb) {
    cb.addEventListener('change', calculateTotal);
  });

  // Initial calculation
  calculateTotal();

  // Date input - update summary
  const dateInput = document.querySelector('input[name="booking_date"]');
  const summaryDate = document.getElementById('summary-date');
  if (dateInput && summaryDate) {
    dateInput.addEventListener('change', function() {
      if (this.value) {
        const date = new Date(this.value + 'T12:00:00');
        const options = { year: 'numeric', month: 'long', day: 'numeric' };
        summaryDate.textContent = date.toLocaleDateString('en-US', options);
      } else {
        summaryDate.textContent = 'Not selected';
      }
    });
  }

  // ============================================
  // 9. Booking Form Submission
  // ============================================
  if (bookingForm) {
    bookingForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const submitBtn = this.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Processing...';
      }
      // Simulate booking success
      setTimeout(function() {
        showToast('Booking confirmed! Check your email for details.', 'success');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="fas fa-lock"></i> Confirm & Pay — $<span id="booking-total-display">0.00</span>';
        }
      }, 1500);
    });
  }

  // ============================================
  // 11. Dashboard Tabs
  // ============================================
  const dashboardTabs = document.querySelectorAll('.dashboard-tab');
  function switchTab(tabName) {
    // Update tab buttons
    dashboardTabs.forEach(function(tab) {
      const tabId = tab.dataset.tab;
      if (tabId === tabName) {
        tab.classList.remove('text-gray-500', 'hover:text-gray-700');
        tab.classList.add('active', 'text-ocean-600', 'border-ocean-600', 'border-b-2');
      } else {
        tab.classList.remove('active', 'text-ocean-600', 'border-ocean-600', 'border-b-2');
        tab.classList.add('text-gray-500', 'hover:text-gray-700');
      }
    });

    // Show/hide content panels
    document.querySelectorAll('.dashboard-content').forEach(function(content) {
      content.classList.add('hidden');
    });
    const targetPanel = document.getElementById('tab-' + tabName);
    if (targetPanel) {
      targetPanel.classList.remove('hidden');
    }
  }

  dashboardTabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      switchTab(this.dataset.tab);
    });
  });

  window.switchTab = switchTab;

  // ============================================
  // 11b. Cancel Booking (Tourist Dashboard)
  // ============================================
  document.querySelectorAll('.cancel-booking-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const bookingId = this.dataset.bookingId;
      const serviceName = this.dataset.service;
      
      if (confirm('Are you sure you want to cancel your booking for "' + serviceName + '"? This action cannot be undone.')) {
        const row = this.closest('tr');
        
        // Disable button and show spinner
        this.disabled = true;
        this.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-color:rgba(220,38,38,0.3);border-top-color:#dc2626;"></span>';
        
        // Simulate cancellation via API call
        fetch('/api/bookings/' + bookingId + '/cancel', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
        .then(function(resp) {
          if (!resp.ok) throw new Error('Cancel failed');
          return resp.json();
        })
        .then(function(data) {
          showToast('Booking for "' + serviceName + '" has been cancelled.', 'success');
          // Update the status badge
          const statusCell = row.querySelector('td:nth-child(6)');
          if (statusCell) {
            statusCell.innerHTML = '<span class="bg-red-100 text-red-700 text-xs font-medium px-2.5 py-1 rounded-full">Cancelled</span>';
          }
          // Replace buttons with dash
          const actionsCell = row.querySelector('td:nth-child(7)');
          if (actionsCell) {
            actionsCell.innerHTML = '<span class="text-gray-400 text-xs">—</span>';
          }
        })
        .catch(function(err) {
          showToast('Could not cancel booking. Please try again.', 'error');
          this.disabled = false;
          this.innerHTML = '<i class="fas fa-times-circle"></i> Cancel';
        }.bind(this));
      }
    });
  });

  // ============================================
  // 12. Star Rating Display Enhancement
  // ============================================
  document.querySelectorAll('.star-rating-display').forEach(function(container) {
    const rating = parseFloat(container.dataset.rating) || 0;
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

    let html = '';
    for (let i = 0; i < fullStars; i++) {
      html += '<i class="fas fa-star text-sand-400"></i>';
    }
    if (hasHalf) {
      html += '<i class="fas fa-star-half-alt text-sand-400"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
      html += '<i class="far fa-star text-gray-200"></i>';
    }
    container.innerHTML = html;
  });

  // ============================================
  // 13. Smooth Anchor Scrolling
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        e.preventDefault();
        const target = document.querySelector(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // ============================================
  // 14. Initialization
  // ============================================
  console.log('FairTrip UI initialized successfully!');

  // ============================================
  // 15. Review Stars (Clickable) - Class-based
  // ============================================
  document.querySelectorAll('.review-stars').forEach(function(container) {
    const inputId = container.dataset.input;
    const ratingInput = document.getElementById(inputId);
    const ratingLabel = container.parentElement.querySelector('.rating-label');
    const stars = container.querySelectorAll('.star');

    stars.forEach(function(star) {
      star.addEventListener('mouseenter', function() {
        const val = parseInt(this.dataset.value);
        stars.forEach(function(s, idx) {
          const icon = s.querySelector('i');
          icon.className = (idx < val) ? 'fas fa-star text-sand-400 transition-colors' : 'far fa-star text-gray-300 transition-colors';
        });
      });

      star.addEventListener('click', function() {
        const val = parseInt(this.dataset.value);
        if (ratingInput) ratingInput.value = val;
        stars.forEach(function(s, idx) {
          const icon = s.querySelector('i');
          icon.className = (idx < val) ? 'fas fa-star text-sand-400 transition-colors' : 'far fa-star text-gray-300 transition-colors';
        });
        const labels = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
        if (ratingLabel) ratingLabel.textContent = labels[val] || 'Selected';
      });
    });

    container.addEventListener('mouseleave', function() {
      const selected = parseInt(ratingInput?.value || 0);
      stars.forEach(function(s, idx) {
        const icon = s.querySelector('i');
        icon.className = (idx < selected) ? 'fas fa-star text-sand-400 transition-colors' : 'far fa-star text-gray-300 transition-colors';
      });
    });
  });

})();
