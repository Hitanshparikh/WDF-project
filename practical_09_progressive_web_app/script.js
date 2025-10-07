// Made by Hitansh Parikh - 23CS054
// TaskFlow PWA - Progressive Web App with offline capabilities

// Global variables
let tasks = [];
let deferredPrompt;
let isOnline = navigator.onLine;
let db;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    initializeIndexedDB();
    initializePWAFeatures();
    setupEventListeners();
    loadTasks();
    updateStats();
    checkOnlineStatus();
});

// Initialize app
function initializeApp() {
    console.log('TaskFlow PWA initialized');
    
    // Check for shared content
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('shared') === 'true') {
        showNotification('Shared content received!', 'success');
    }
    
    // Add app loading animation
    document.body.classList.add('fade-in-up');
    
    // Initialize service worker update check
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            showNotification('App updated! Please refresh.', 'info');
        });
    }
}

// Initialize IndexedDB
function initializeIndexedDB() {
    const request = indexedDB.open('TaskFlowDB', 1);
    
    request.onerror = function(event) {
        console.error('Database error:', event.target.error);
    };
    
    request.onsuccess = function(event) {
        db = event.target.result;
        console.log('Database initialized');
    };
    
    request.onupgradeneeded = function(event) {
        db = event.target.result;
        
        // Create tasks object store
        if (!db.objectStoreNames.contains('tasks')) {
            const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
            taskStore.createIndex('status', 'status', { unique: false });
            taskStore.createIndex('priority', 'priority', { unique: false });
            taskStore.createIndex('category', 'category', { unique: false });
            taskStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        
        // Create settings object store
        if (!db.objectStoreNames.contains('settings')) {
            const settingsStore = db.createObjectStore('settings', { keyPath: 'key' });
        }
    };
}

// Initialize PWA features
function initializePWAFeatures() {
    // Install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallBanner();
    });
    
    // App installed
    window.addEventListener('appinstalled', () => {
        hideInstallBanner();
        showNotification('TaskFlow installed successfully!', 'success');
        deferredPrompt = null;
    });
    
    // Online/offline status
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    
    // Push notifications
    if ('Notification' in window && 'serviceWorker' in navigator) {
        requestNotificationPermission();
    }
    
    // Background sync
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then(registration => {
            console.log('Background sync supported');
        });
    }
    
    // Periodic background sync
    if ('serviceWorker' in navigator && 'periodicSync' in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then(registration => {
            registration.periodicSync.register('sync-tasks-periodic', {
                minInterval: 24 * 60 * 60 * 1000 // 24 hours
            });
        });
    }
}

// Setup event listeners
function setupEventListeners() {
    // Task form
    document.getElementById('taskForm').addEventListener('submit', handleTaskSubmit);
    
    // Task filters
    document.querySelectorAll('input[name="taskFilter"]').forEach(radio => {
        radio.addEventListener('change', filterTasks);
    });
    
    // Search
    document.getElementById('taskSearch').addEventListener('input', searchTasks);
    
    // Settings
    document.getElementById('enableNotifications').addEventListener('change', toggleNotifications);
    document.getElementById('enableOfflineMode').addEventListener('change', toggleOfflineMode);
    document.getElementById('enableAutoSync').addEventListener('change', toggleAutoSync);
    document.getElementById('themeSelect').addEventListener('change', changeTheme);
}

// Task management
function saveTask() {
    const form = document.getElementById('taskForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const task = {
        id: Date.now(),
        title: document.getElementById('taskTitle').value,
        description: document.getElementById('taskDescription').value,
        priority: document.getElementById('taskPriority').value,
        dueDate: document.getElementById('taskDueDate').value,
        category: document.getElementById('taskCategory').value,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    addTaskToDatabase(task).then(() => {
        tasks.push(task);
        renderTasks();
        updateStats();
        form.reset();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('taskModal'));
        modal.hide();
        
        showNotification('Task created successfully!', 'success');
        
        // Schedule notification if due date is set
        if (task.dueDate) {
            scheduleNotification(task);
        }
        
        // Trigger background sync
        triggerBackgroundSync();
        
    }).catch(error => {
        console.error('Error saving task:', error);
        showNotification('Error saving task', 'error');
    });
}

function handleTaskSubmit(e) {
    e.preventDefault();
    saveTask();
}

function addQuickTask(title) {
    const task = {
        id: Date.now(),
        title: title,
        description: `Quick task: ${title}`,
        priority: 'medium',
        dueDate: '',
        category: 'work',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    addTaskToDatabase(task).then(() => {
        tasks.push(task);
        renderTasks();
        updateStats();
        showNotification(`Quick task "${title}" added!`, 'success');
        triggerBackgroundSync();
    });
}

function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = task.status === 'completed' ? 'pending' : 'completed';
        task.updatedAt = new Date().toISOString();
        
        updateTaskInDatabase(task).then(() => {
            renderTasks();
            updateStats();
            
            const status = task.status === 'completed' ? 'completed' : 'marked as pending';
            showNotification(`Task ${status}!`, 'success');
            
            triggerBackgroundSync();
        });
    }
}

function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        deleteTaskFromDatabase(taskId).then(() => {
            tasks = tasks.filter(t => t.id !== taskId);
            renderTasks();
            updateStats();
            showNotification('Task deleted!', 'info');
            triggerBackgroundSync();
        });
    }
}

function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        // Populate form with task data
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDueDate').value = task.dueDate;
        document.getElementById('taskCategory').value = task.category;
        
        // Change modal title and save button
        document.querySelector('#taskModal .modal-title').innerHTML = '<i class="fas fa-edit me-2"></i>Edit Task';
        
        // Update save function temporarily
        const saveBtn = document.querySelector('#taskModal .btn-primary');
        saveBtn.onclick = () => updateTask(taskId);
        
        // Show modal
        const modal = new bootstrap.Modal(document.getElementById('taskModal'));
        modal.show();
    }
}

function updateTask(taskId) {
    const form = document.getElementById('taskForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.title = document.getElementById('taskTitle').value;
        task.description = document.getElementById('taskDescription').value;
        task.priority = document.getElementById('taskPriority').value;
        task.dueDate = document.getElementById('taskDueDate').value;
        task.category = document.getElementById('taskCategory').value;
        task.updatedAt = new Date().toISOString();
        
        updateTaskInDatabase(task).then(() => {
            renderTasks();
            updateStats();
            form.reset();
            
            // Reset modal
            document.querySelector('#taskModal .modal-title').innerHTML = '<i class="fas fa-plus me-2"></i>Add New Task';
            document.querySelector('#taskModal .btn-primary').onclick = saveTask;
            
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('taskModal'));
            modal.hide();
            
            showNotification('Task updated successfully!', 'success');
            triggerBackgroundSync();
        });
    }
}

// Database operations
function addTaskToDatabase(task) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['tasks'], 'readwrite');
        const store = transaction.objectStore('tasks');
        const request = store.add(task);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function updateTaskInDatabase(task) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['tasks'], 'readwrite');
        const store = transaction.objectStore('tasks');
        const request = store.put(task);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function deleteTaskFromDatabase(taskId) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(['tasks'], 'readwrite');
        const store = transaction.objectStore('tasks');
        const request = store.delete(taskId);
        
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function loadTasks() {
    if (!db) {
        setTimeout(loadTasks, 100);
        return;
    }
    
    const transaction = db.transaction(['tasks'], 'readonly');
    const store = transaction.objectStore('tasks');
    const request = store.getAll();
    
    request.onsuccess = () => {
        tasks = request.result;
        renderTasks();
        updateStats();
    };
    
    request.onerror = () => {
        console.error('Error loading tasks:', request.error);
    };
}

// Render tasks
function renderTasks() {
    const taskList = document.getElementById('taskList');
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state text-center py-5">
                <i class="fas fa-clipboard-list fa-3x text-muted mb-3"></i>
                <h5 class="text-muted">No tasks found</h5>
                <p class="text-muted">Try adjusting your filters or create a new task</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => `
        <div class="task-item ${task.status}" data-task-id="${task.id}">
            <div class="task-header">
                <h6 class="task-title">${escapeHtml(task.title)}</h6>
                <div class="task-badges">
                    <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                    <span class="category-badge">${task.category}</span>
                </div>
            </div>
            
            <div class="task-meta">
                <span><i class="fas fa-calendar me-1"></i>${formatDate(task.createdAt)}</span>
                ${task.dueDate ? `<span><i class="fas fa-clock me-1"></i>Due: ${formatDate(task.dueDate)}</span>` : ''}
            </div>
            
            ${task.description ? `<div class="task-description">${escapeHtml(task.description)}</div>` : ''}
            
            <div class="task-actions">
                <button class="btn btn-sm ${task.status === 'completed' ? 'btn-warning' : 'btn-success'}" 
                        onclick="toggleTask(${task.id})" title="${task.status === 'completed' ? 'Mark as Pending' : 'Mark as Complete'}">
                    <i class="fas ${task.status === 'completed' ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="btn btn-sm btn-primary" onclick="editTask(${task.id})" title="Edit Task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})" title="Delete Task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    // Add animations
    document.querySelectorAll('.task-item').forEach((item, index) => {
        setTimeout(() => {
            item.classList.add('fade-in-up');
        }, index * 100);
    });
}

// Filter and search
function getFilteredTasks() {
    const filter = document.querySelector('input[name="taskFilter"]:checked').value;
    const searchTerm = document.getElementById('taskSearch').value.toLowerCase();
    
    let filtered = tasks;
    
    // Filter by status
    if (filter !== 'all') {
        filtered = filtered.filter(task => task.status === filter);
    }
    
    // Filter by search term
    if (searchTerm) {
        filtered = filtered.filter(task => 
            task.title.toLowerCase().includes(searchTerm) ||
            task.description.toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm)
        );
    }
    
    // Sort by creation date (newest first)
    return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function filterTasks() {
    renderTasks();
}

function searchTasks() {
    renderTasks();
}

// Update statistics
function updateStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    document.getElementById('totalTasks').textContent = totalTasks;
    document.getElementById('completedTasks').textContent = completedTasks;
    document.getElementById('pendingTasks').textContent = pendingTasks;
    document.getElementById('productivity').textContent = productivity + '%';
    
    // Update progress bars
    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    document.getElementById('completionRate').textContent = Math.round(completionRate) + '%';
    document.getElementById('completionProgress').style.width = completionRate + '%';
    
    // Today's goals (tasks created today)
    const today = new Date().toDateString();
    const todayTasks = tasks.filter(t => new Date(t.createdAt).toDateString() === today);
    const todayCompleted = todayTasks.filter(t => t.status === 'completed').length;
    const todayGoals = Math.min(todayTasks.length, 5);
    
    document.getElementById('todayGoals').textContent = `${todayCompleted}/${todayGoals}`;
    const todayProgress = todayGoals > 0 ? (todayCompleted / todayGoals) * 100 : 0;
    document.getElementById('todayProgress').style.width = todayProgress + '%';
    
    // Streak calculation (simplified)
    const streak = calculateStreak();
    document.getElementById('streakCount').textContent = streak;
}

function calculateStreak() {
    // Simplified streak calculation
    const completedTasks = tasks.filter(t => t.status === 'completed');
    const uniqueDays = new Set(completedTasks.map(t => new Date(t.updatedAt).toDateString()));
    return uniqueDays.size;
}

// PWA Functions
function showInstallBanner() {
    document.getElementById('installBanner').classList.remove('d-none');
}

function hideInstallBanner() {
    document.getElementById('installBanner').classList.add('d-none');
}

function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult) => {
            if (choiceResult.outcome === 'accepted') {
                console.log('User accepted the install prompt');
            }
            deferredPrompt = null;
        });
    }
}

function updateOnlineStatus() {
    isOnline = navigator.onLine;
    checkOnlineStatus();
}

function checkOnlineStatus() {
    const connectionIcon = document.getElementById('connectionIcon');
    const connectionText = document.getElementById('connectionText');
    const offlineBanner = document.getElementById('offlineBanner');
    
    if (isOnline) {
        connectionIcon.className = 'fas fa-wifi text-success';
        connectionText.textContent = 'Online';
        offlineBanner.classList.add('d-none');
        
        // Trigger sync when coming back online
        triggerBackgroundSync();
    } else {
        connectionIcon.className = 'fas fa-wifi-slash text-danger';
        connectionText.textContent = 'Offline';
        offlineBanner.classList.remove('d-none');
    }
}

function hideOfflineBanner() {
    document.getElementById('offlineBanner').classList.add('d-none');
}

function syncData() {
    const syncBtn = document.getElementById('syncBtn');
    syncBtn.querySelector('i').classList.add('spin-animation');
    
    setTimeout(() => {
        syncBtn.querySelector('i').classList.remove('spin-animation');
        showNotification('Data synced successfully!', 'success');
    }, 2000);
    
    triggerBackgroundSync();
}

function triggerBackgroundSync() {
    if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        navigator.serviceWorker.ready.then(registration => {
            return registration.sync.register('sync-tasks');
        });
    }
}

// Notifications
function requestNotificationPermission() {
    if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showNotification('Notifications enabled!', 'success');
            }
        });
    }
}

function scheduleNotification(task) {
    if (Notification.permission === 'granted' && task.dueDate) {
        const dueDate = new Date(task.dueDate);
        const now = new Date();
        const timeDiff = dueDate.getTime() - now.getTime();
        
        if (timeDiff > 0) {
            setTimeout(() => {
                new Notification('Task Reminder', {
                    body: `Don't forget: ${task.title}`,
                    icon: '/icons/icon-192x192.png',
                    badge: '/icons/icon-72x72.png',
                    tag: `task-${task.id}`
                });
            }, timeDiff);
        }
    }
}

function showNotification(message, type = 'info') {
    // Create toast notification
    const toastContainer = document.querySelector('.toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : type} border-0`;
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="fas fa-${getIconForType(type)} me-2"></i>
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    // Remove toast element after hiding
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

function getIconForType(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// Settings functions
function toggleNotifications() {
    const enabled = document.getElementById('enableNotifications').checked;
    if (enabled && Notification.permission !== 'granted') {
        requestNotificationPermission();
    }
    saveSettings();
}

function toggleOfflineMode() {
    saveSettings();
}

function toggleAutoSync() {
    saveSettings();
}

function changeTheme() {
    const theme = document.getElementById('themeSelect').value;
    applyTheme(theme);
    saveSettings();
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    
    if (theme === 'dark') {
        document.body.classList.add('dark-mode');
    } else if (theme === 'light') {
        document.body.classList.remove('dark-mode');
    } else {
        // Auto theme
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.body.classList.toggle('dark-mode', prefersDark);
    }
}

function saveSettings() {
    const settings = {
        key: 'app-settings',
        notifications: document.getElementById('enableNotifications').checked,
        offlineMode: document.getElementById('enableOfflineMode').checked,
        autoSync: document.getElementById('enableAutoSync').checked,
        theme: document.getElementById('themeSelect').value
    };
    
    if (db) {
        const transaction = db.transaction(['settings'], 'readwrite');
        const store = transaction.objectStore('settings');
        store.put(settings);
    }
}

function loadSettings() {
    if (!db) {
        setTimeout(loadSettings, 100);
        return;
    }
    
    const transaction = db.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    const request = store.get('app-settings');
    
    request.onsuccess = () => {
        if (request.result) {
            const settings = request.result;
            document.getElementById('enableNotifications').checked = settings.notifications;
            document.getElementById('enableOfflineMode').checked = settings.offlineMode;
            document.getElementById('enableAutoSync').checked = settings.autoSync;
            document.getElementById('themeSelect').value = settings.theme;
            applyTheme(settings.theme);
        }
    };
}

// Data management
function exportData() {
    const data = {
        tasks: tasks,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    showNotification('Data exported successfully!', 'success');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.tasks && Array.isArray(data.tasks)) {
                // Clear existing tasks
                tasks = [];
                
                // Import tasks
                const promises = data.tasks.map(task => addTaskToDatabase(task));
                Promise.all(promises).then(() => {
                    tasks = data.tasks;
                    renderTasks();
                    updateStats();
                    showNotification(`Imported ${data.tasks.length} tasks!`, 'success');
                });
            } else {
                throw new Error('Invalid data format');
            }
        } catch (error) {
            console.error('Import error:', error);
            showNotification('Error importing data', 'error');
        }
    };
    reader.readAsText(file);
}

function clearCache() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.controller?.postMessage({
            type: 'CLEAR_CACHE'
        });
    }
    
    // Clear IndexedDB
    if (db) {
        const transaction = db.transaction(['tasks'], 'readwrite');
        const store = transaction.objectStore('tasks');
        store.clear();
        tasks = [];
        renderTasks();
        updateStats();
    }
    
    showNotification('Cache cleared!', 'info');
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Initialize settings on load
setTimeout(() => {
    loadSettings();
}, 1000);

// Export for global access
window.TaskFlowPWA = {
    saveTask,
    addQuickTask,
    toggleTask,
    deleteTask,
    editTask,
    syncData,
    installPWA,
    exportData,
    importData,
    clearCache
};