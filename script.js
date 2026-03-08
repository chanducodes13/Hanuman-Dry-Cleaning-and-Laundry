// Cart System
let cart = JSON.parse(localStorage.getItem('hanumanCart')) || [];

// DOM Elements
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartDropdown = document.getElementById('cartDropdown');
const cartSummary = document.getElementById('cartSummary');
const selectedServices = document.getElementById('selectedServices');
const cartSummaryTotal = document.getElementById('cartSummaryTotal');
const notification = document.getElementById('notification');

// Initialize
function init() {
  updateCartDisplay();
  setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
  // Booking form submission
  const bookingForm = document.getElementById('bookingForm');
  if (bookingForm) {
    bookingForm.addEventListener('submit', handleBooking);
  }
  
  // Mobile number validation
  const mobileInput = document.getElementById('mobile');
  if (mobileInput) {
    mobileInput.addEventListener('input', function(e) {
      this.value = this.value.replace(/[^0-9]/g, '').slice(0, 10);
    });
  }
  
  // Set minimum date for pickup
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
  }
  
  // Close cart dropdown when clicking outside
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.cart-container')) {
      cartDropdown.style.display = 'none';
    }
  });
  
  // Show cart dropdown on hover
  const cartContainer = document.querySelector('.cart-container');
  if (cartContainer) {
    cartContainer.addEventListener('mouseenter', () => {
      cartDropdown.style.display = 'block';
    });
  }
}

// Add to Cart
function addToCart(name, price) {
  const existingItem = cart.find(item => item.name === name);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      name: name,
      price: price,
      quantity: 1
    });
  }
  
  saveCart();
  updateCartDisplay();
  showNotification(`${name} added to cart!`);
}

// Remove from Cart
function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  saveCart();
  updateCartDisplay();
  showNotification('Item removed from cart');
}

// Update Quantity
function updateQuantity(name, change) {
  const item = cart.find(item => item.name === name);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(name);
    } else {
      saveCart();
      updateCartDisplay();
    }
  }
}

// Save Cart
function saveCart() {
  localStorage.setItem('hanumanCart', JSON.stringify(cart));
}

// Calculate Total
function calculateTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Get Total Items
function getTotalItems() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

// Update Cart Display
function updateCartDisplay() {
  // Update cart count
  const totalItems = getTotalItems();
  cartCount.textContent = totalItems;
  
  // Update cart dropdown
  if (cartItems) {
    if (cart.length === 0) {
      cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
      let html = '';
      cart.forEach(item => {
        html += `
          <div class="cart-item">
            <div class="cart-item-info">
              <h4>${item.name}</h4>
              <p>₹${item.price} x ${item.quantity}</p>
            </div>
            <div>
              <button onclick="updateQuantity('${item.name}', -1)" style="background:none; border:none; cursor:pointer; padding:5px;">-</button>
              <span>${item.quantity}</span>
              <button onclick="updateQuantity('${item.name}', 1)" style="background:none; border:none; cursor:pointer; padding:5px;">+</button>
              <button class="cart-item-remove" onclick="removeFromCart('${item.name}')">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        `;
      });
      cartItems.innerHTML = html;
    }
  }
  
  // Update cart total
  if (cartTotal) {
    cartTotal.textContent = `₹${calculateTotal()}`;
  }
  
  // Update booking summary
  updateBookingSummary();
}

// Update Booking Summary
function updateBookingSummary() {
  if (!selectedServices || !cartSummaryTotal) return;
  
  if (cart.length === 0) {
    selectedServices.innerHTML = '<p>No services selected</p>';
    cartSummaryTotal.textContent = 'Total: ₹0';
  } else {
    let html = '';
    cart.forEach(item => {
      html += `
        <div class="selected-service">
          <span>${item.name} x ${item.quantity}</span>
          <span>₹${item.price * item.quantity}</span>
        </div>
      `;
    });
    selectedServices.innerHTML = html;
    cartSummaryTotal.textContent = `Total: ₹${calculateTotal()}`;
  }
}

// Handle Booking
function handleBooking(e) {
  e.preventDefault();
  
  const name = document.getElementById('name').value.trim();
  const mobile = document.getElementById('mobile').value.trim();
  const address = document.getElementById('address').value.trim();
  
  if (!name || !mobile || !address) {
    showNotification('Please fill all required fields', 'error');
    return;
  }
  
  if (mobile.length !== 10) {
    showNotification('Please enter valid 10-digit mobile number', 'error');
    return;
  }
  
  if (cart.length === 0) {
    showNotification('Please add items to cart', 'error');
    return;
  }
  
  // Create booking object
  const booking = {
    name,
    mobile,
    address,
    date: document.getElementById('date').value,
    time: document.getElementById('time').value,
    items: cart,
    total: calculateTotal(),
    timestamp: new Date().toISOString()
  };
  
  // Save booking
  let bookings = JSON.parse(localStorage.getItem('hanumanBookings')) || [];
  bookings.push(booking);
  localStorage.setItem('hanumanBookings', JSON.stringify(bookings));
  
  // Clear cart and form
  cart = [];
  saveCart();
  updateCartDisplay();
  e.target.reset();
  
  // Reset date to today
  const dateInput = document.getElementById('date');
  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }
  
  showNotification('Booking successful! We\'ll contact you shortly.');
}

// Show Notification
function showNotification(message, type = 'success') {
  notification.textContent = message;
  notification.style.background = type === 'success' ? 'var(--primary)' : '#dc3545';
  notification.style.display = 'block';
  
  setTimeout(() => {
    notification.style.display = 'none';
  }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);

// Make functions globally available
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth'
      });
    }
  });
});

// Active navigation highlighting
window.addEventListener('scroll', () => {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu a');
  
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });
  
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
});
// Update the handleBooking function
function handleBooking(e) {
  e.preventDefault();
  
  const name = document.getElementById('name').value.trim();
  const mobile = document.getElementById('mobile').value.trim();
  const address = document.getElementById('address').value.trim();
  
  if (!name || !mobile || !address) {
    showNotification('Please fill all required fields', 'error');
    return false;
  }
  
  if (mobile.length !== 10) {
    showNotification('Please enter valid 10-digit mobile number', 'error');
    return false;
  }
  
  if (cart.length === 0) {
    showNotification('Please add items to cart', 'error');
    return false;
  }
  
  // Add cart data to hidden fields
  const cartItemsInput = document.getElementById('cartItemsInput');
  const totalAmountInput = document.getElementById('totalAmountInput');
  
  if (cartItemsInput) {
    // Create a readable summary of cart items
    const cartSummary = cart.map(item => 
      `${item.name} x${item.quantity} = ₹${item.price * item.quantity}`
    ).join('\n');
    
    cartItemsInput.value = cartSummary;
  }
  
  if (totalAmountInput) {
    totalAmountInput.value = `₹${calculateTotal()}`;
  }
  
  // Let the form submit normally to Formspree
  return true;
}

// Attach the handler but don't prevent default
document.getElementById('bookingForm').addEventListener('submit', function(e) {
  const isValid = handleBooking(e);
  if (!isValid) {
    e.preventDefault(); // Only prevent if validation fails
  }
  // If valid, form submits normally to Formspree
});