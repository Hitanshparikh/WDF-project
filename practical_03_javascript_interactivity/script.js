/*
Main JavaScript File for Interactive Features
Made by Hitansh Parikh - 23CS054
*/

// Global Variables
let currentUser = 'Student';
let studyTimer = null;
let timerMinutes = 25;
let timerSeconds = 0;
let isTimerRunning = false;

// Utility Functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadInitialData();
});

// Initialize Application
function initializeApp() {
    updateClock();
    updateGreeting();
    animateStatsCounters();
    setupScrollEffects();
    
    // Update clock every second
    setInterval(updateClock, 1000);
    
    console.log('EduPortal Interactive Dashboard initialized successfully!');
}

// Setup Event Listeners
function setupEventListeners() {
    // Header Scroll Effect
    window.addEventListener('scroll', handleScroll);
    
    // Tab Navigation
    $$('.tab-btn').forEach(btn => {
        btn.addEventListener('click', handleTabClick);
    });
    
    // Accordion
    $$('.accordion-header').forEach(header => {
        header.addEventListener('click', handleAccordionClick);
    });
    
    // Search Functionality
    const searchInput = $('#courseSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    // Form Validation
    $$('input, select, textarea').forEach(field => {
        field.addEventListener('blur', validateField);
        field.addEventListener('input', clearValidationErrors);
    });
    
    // Modal Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
    
    // Click outside modal to close
    $$('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// Clock and Greeting Functions
function updateClock() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', {
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    const clockElement = $('#clock');
    if (clockElement) {
        clockElement.textContent = timeString;
    }
}

function updateGreeting() {
    const now = new Date();
    const hour = now.getHours();
    let greeting = '';
    
    if (hour < 12) {
        greeting = `Good morning, ${currentUser}! Ready to learn something new?`;
    } else if (hour < 17) {
        greeting = `Good afternoon, ${currentUser}! Keep up the great work!`;
    } else {
        greeting = `Good evening, ${currentUser}! Time for some evening study?`;
    }
    
    const greetingElement = $('#greeting');
    if (greetingElement) {
        greetingElement.textContent = greeting;
    }
}

// Statistics Animation
function animateStatsCounters() {
    const stats = {
        userCount: 1547,
        courseCount: 234,
        assignmentCount: 89,
        achievementCount: 156
    };
    
    Object.keys(stats).forEach(statKey => {
        animateCounter(statKey, stats[statKey]);
    });
}

function animateCounter(elementId, targetValue) {
    const element = $(`#${elementId}`);
    if (!element) return;
    
    const duration = 2000;
    const startTime = performance.now();
    const startValue = 0;
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentValue = Math.floor(startValue + (targetValue - startValue) * easeOutCubic(progress));
        element.textContent = currentValue.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

// Scroll Effects
function handleScroll() {
    const header = $('#header');
    if (window.scrollY > 100) {
        header.classList.add('header-scrolled');
    } else {
        header.classList.remove('header-scrolled');
    }
    
    // Animate cards on scroll
    animateOnScroll();
}

function animateOnScroll() {
    const cards = $$('.card');
    const triggerBottom = window.innerHeight * 0.8;
    
    cards.forEach(card => {
        const cardTop = card.getBoundingClientRect().top;
        
        if (cardTop < triggerBottom) {
            card.classList.add('animate-slide-up');
        }
    });
}

// Tab Functionality
function handleTabClick(e) {
    const tabBtn = e.target;
    const targetTab = tabBtn.dataset.tab;
    
    // Remove active class from all tabs and content
    $$('.tab-btn').forEach(btn => btn.classList.remove('active'));
    $$('.tab-content').forEach(content => content.classList.remove('active'));
    
    // Add active class to clicked tab and corresponding content
    tabBtn.classList.add('active');
    $(`#${targetTab}`).classList.add('active');
    
    // Special handling for analytics tab
    if (targetTab === 'analytics') {
        updateAnalyticsProgress();
    }
}

function updateAnalyticsProgress() {
    setTimeout(() => {
        const progressBar = $('#analyticsProgress');
        if (progressBar) {
            progressBar.style.width = '85%';
            showToast('Analytics data updated!', 'success');
        }
    }, 500);
}

// Accordion Functionality
function handleAccordionClick(e) {
    const header = e.currentTarget;
    const targetId = header.dataset.target;
    const content = $(`#${targetId}`);
    
    // Toggle active state
    header.classList.toggle('active');
    content.classList.toggle('show');
    
    // Close other accordion items
    $$('.accordion-header').forEach(otherHeader => {
        if (otherHeader !== header) {
            otherHeader.classList.remove('active');
            const otherId = otherHeader.dataset.target;
            $(`#${otherId}`).classList.remove('show');
        }
    });
}

// Search and Filter Functionality
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const tableRows = $$('#coursesTableBody tr');
    
    let visibleCount = 0;
    
    tableRows.forEach(row => {
        const courseName = row.cells[0].textContent.toLowerCase();
        const category = row.cells[1].textContent.toLowerCase();
        
        if (courseName.includes(searchTerm) || category.includes(searchTerm)) {
            row.style.display = '';
            visibleCount++;
        } else {
            row.style.display = 'none';
        }
    });
    
    updateCourseCount(visibleCount);
    
    // Add filter tag if search term exists
    if (searchTerm.length > 0) {
        addFilterTag('search', searchTerm);
    } else {
        removeFilterTag('search');
    }
}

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

function addFilterTag(type, value) {
    const filterTags = $('#filterTags');
    const existingTag = $(`#filter-${type}`);
    
    if (existingTag) {
        existingTag.remove();
    }
    
    if (value.trim()) {
        const tag = document.createElement('div');
        tag.className = 'filter-tag';
        tag.id = `filter-${type}`;
        tag.innerHTML = `
            <span>${type}: ${value}</span>
            <button class="filter-tag-close" onclick="removeFilterTag('${type}')">&times;</button>
        `;
        filterTags.appendChild(tag);
    }
}

function removeFilterTag(type) {
    const tag = $(`#filter-${type}`);
    if (tag) {
        tag.remove();
        
        if (type === 'search') {
            $('#courseSearch').value = '';
            handleSearch({ target: { value: '' } });
        }
    }
}

// Modal Functions
function openModal(modalId) {
    const modal = $(`#${modalId}`);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // Focus first input
        const firstInput = modal.querySelector('input, select, textarea');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 100);
        }
    }
}

function closeModal(modalId) {
    const modal = $(`#${modalId}`);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
        
        // Clear form if exists
        const form = modal.querySelector('form');
        if (form) {
            form.reset();
            clearAllValidationErrors(form);
        }
    }
}

function closeAllModals() {
    $$('.modal').forEach(modal => {
        modal.classList.remove('show');
    });
    document.body.style.overflow = '';
}

// Form Validation
function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    const fieldType = field.type;
    const isRequired = field.hasAttribute('required');
    
    clearFieldError(field);
    
    if (isRequired && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (value && fieldType === 'email' && !isValidEmail(value)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
    }
    
    if (value && fieldType === 'tel' && !isValidPhone(value)) {
        showFieldError(field, 'Please enter a valid phone number');
        return false;
    }
    
    // Show success state
    field.classList.add('success');
    return true;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

function showFieldError(field, message) {
    field.classList.add('error');
    field.classList.remove('success');
    
    const errorDiv = field.parentNode.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.classList.add('show');
    }
}

function clearFieldError(field) {
    field.classList.remove('error', 'success');
    
    const errorDiv = field.parentNode.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.classList.remove('show');
    }
}

function clearValidationErrors(e) {
    const field = e.target;
    if (field.classList.contains('error')) {
        clearFieldError(field);
    }
}

function clearAllValidationErrors(form) {
    form.querySelectorAll('.error').forEach(field => {
        clearFieldError(field);
    });
}

// Toast Notifications
function showToast(message, type = 'info', duration = 3000) {
    const toastContainer = $('#toastContainer');
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <span>${message}</span>
            <button class="toast-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Study Timer Functions
function startTimer() {
    if (isTimerRunning) {
        stopTimer();
        return;
    }
    
    isTimerRunning = true;
    updateTimerButton();
    
    studyTimer = setInterval(() => {
        if (timerSeconds === 0) {
            if (timerMinutes === 0) {
                // Timer finished
                stopTimer();
                showToast('Study session completed! Time for a break.', 'success');
                playNotificationSound();
                return;
            }
            timerMinutes--;
            timerSeconds = 59;
        } else {
            timerSeconds--;
        }
        
        updateTimerDisplay();
    }, 1000);
    
    showToast('Study timer started! Focus time begins now.', 'info');
}

function stopTimer() {
    if (studyTimer) {
        clearInterval(studyTimer);
        studyTimer = null;
    }
    
    isTimerRunning = false;
    timerMinutes = 25;
    timerSeconds = 0;
    
    updateTimerDisplay();
    updateTimerButton();
}

function updateTimerDisplay() {
    const display = $('#timerDisplay');
    if (display) {
        const minutes = timerMinutes.toString().padStart(2, '0');
        const seconds = timerSeconds.toString().padStart(2, '0');
        display.textContent = `${minutes}:${seconds}`;
    }
}

function updateTimerButton() {
    const timerCard = document.querySelector('[onclick="startTimer()"]');
    if (timerCard) {
        const button = timerCard.querySelector('h3');
        if (button) {
            button.textContent = isTimerRunning ? 'Stop Timer' : 'Study Timer';
        }
    }
}

function playNotificationSound() {
    // Create a simple audio context for notification
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
        console.log('Audio notification not available');
    }
}

// Inspirational Quotes
function showRandomQuote() {
    const quotes = [
        "The beautiful thing about learning is that no one can take it away from you. - B.B. King",
        "Education is the most powerful weapon which you can use to change the world. - Nelson Mandela",
        "The capacity to learn is a gift; the ability to learn is a skill; the willingness to learn is a choice. - Brian Herbert",
        "Learning never exhausts the mind. - Leonardo da Vinci",
        "The more that you read, the more things you will know. The more that you learn, the more places you'll go. - Dr. Seuss",
        "Education is not preparation for life; education is life itself. - John Dewey",
        "The beautiful thing about learning is nobody can take it away from you. - B.B. King",
        "Live as if you were to die tomorrow. Learn as if you were to live forever. - Mahatma Gandhi"
    ];
    
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    const quoteElement = $('#dailyQuote');
    
    if (quoteElement) {
        quoteElement.style.opacity = '0';
        setTimeout(() => {
            quoteElement.textContent = randomQuote;
            quoteElement.style.opacity = '1';
            quoteElement.style.transition = 'opacity 0.5s ease';
        }, 200);
    }
    
    showToast('New inspirational quote loaded!', 'info');
}

// Drag and Drop Functions
let draggedElement = null;

function allowDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function drag(e) {
    draggedElement = e.target;
    e.target.classList.add('dragging');
    
    // Remove drag-over class from all drop zones
    $$('.drop-zone').forEach(zone => {
        zone.classList.remove('drag-over');
    });
}

function drop(e) {
    e.preventDefault();
    const dropZone = e.currentTarget;
    
    if (draggedElement && dropZone.classList.contains('drop-zone')) {
        dropZone.appendChild(draggedElement);
        showToast(`Task moved to ${dropZone.id.replace(/([A-Z])/g, ' $1').toLowerCase()}!`, 'success');
    }
    
    // Clean up
    $$('.drop-zone').forEach(zone => {
        zone.classList.remove('drag-over');
    });
    
    if (draggedElement) {
        draggedElement.classList.remove('dragging');
        draggedElement = null;
    }
}

function addNewTask() {
    const taskTitle = prompt('Enter task title:');
    if (!taskTitle) return;
    
    const taskId = 'task' + Date.now();
    const todoZone = $('#todo');
    
    const taskElement = document.createElement('div');
    taskElement.className = 'task draggable';
    taskElement.draggable = true;
    taskElement.id = taskId;
    taskElement.ondragstart = drag;
    taskElement.innerHTML = `
        <h5>${taskTitle}</h5>
        <p class="text-muted">Added just now</p>
    `;
    
    todoZone.appendChild(taskElement);
    showToast('New task added successfully!', 'success');
}

// Form Submission Handler
function handleStudentSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    let isValid = true;
    
    // Validate all required fields
    form.querySelectorAll('[required]').forEach(field => {
        if (!validateField({ target: field })) {
            isValid = false;
        }
    });
    
    if (isValid) {
        // Simulate API call
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        submitBtn.innerHTML = '<span class="loading"><span class="spinner"></span> Adding...</span>';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            showToast('Student added successfully!', 'success');
            closeModal('studentModal');
            
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            // Add to local storage or update UI
            saveStudentData(formData);
        }, 1500);
    }
}

function saveStudentData(formData) {
    const students = JSON.parse(localStorage.getItem('students') || '[]');
    const newStudent = {
        id: Date.now(),
        name: formData.get('studentName'),
        email: formData.get('studentEmail'),
        course: formData.get('studentCourse'),
        dateAdded: new Date().toISOString()
    };
    
    students.push(newStudent);
    localStorage.setItem('students', JSON.stringify(students));
}

// Load Initial Data
function loadInitialData() {
    generateRandomCourses();
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}