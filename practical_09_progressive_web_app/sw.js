// Made by Hitansh Parikh - 23CS054
// Service Worker for TaskFlow PWA

const CACHE_NAME = 'taskflow-pwa-v1.0.0';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/script.js',
    '/manifest.json',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css',
    'https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Install Service Worker
self.addEventListener('install', event => {
    console.log('Service Worker: Install');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Service Worker: Caching Files');
                return cache.addAll(urlsToCache);
            })
            .then(() => {
                console.log('Service Worker: All files cached');
                return self.skipWaiting();
            })
    );
});

// Activate Service Worker
self.addEventListener('activate', event => {
    console.log('Service Worker: Activate');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: Clearing Old Cache');
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            console.log('Service Worker: Activated');
            return self.clients.claim();
        })
    );
});

// Fetch Event - Cache First Strategy
self.addEventListener('fetch', event => {
    console.log('Service Worker: Fetching', event.request.url);
    
    // Skip cross-origin requests
    if (!event.request.url.startsWith(self.location.origin) && 
        !event.request.url.includes('cdn.jsdelivr.net') && 
        !event.request.url.includes('cdnjs.cloudflare.com')) {
        return;
    }
    
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Return cached version or fetch from network
                if (response) {
                    console.log('Service Worker: Found in Cache', event.request.url);
                    return response;
                }
                
                console.log('Service Worker: Fetching from Network', event.request.url);
                return fetch(event.request)
                    .then(response => {
                        // Check if we received a valid response
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Clone the response
                        const responseToCache = response.clone();
                        
                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch(() => {
                        // Return offline fallback for HTML requests
                        if (event.request.headers.get('accept').includes('text/html')) {
                            return caches.match('/offline.html');
                        }
                    });
            })
    );
});

// Background Sync
self.addEventListener('sync', event => {
    console.log('Service Worker: Background Sync', event.tag);
    
    if (event.tag === 'sync-tasks') {
        event.waitUntil(syncTasks());
    }
});

// Push Notifications
self.addEventListener('push', event => {
    console.log('Service Worker: Push Received', event.data?.text());
    
    const options = {
        body: event.data?.text() || 'You have a new task reminder!',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: '1'
        },
        actions: [
            {
                action: 'explore',
                title: 'View Task',
                icon: '/icons/action-view.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/icons/action-close.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('TaskFlow PWA', options)
    );
});

// Notification Click
self.addEventListener('notificationclick', event => {
    console.log('Service Worker: Notification Click', event.notification.tag);
    
    event.notification.close();
    
    if (event.action === 'explore') {
        event.waitUntil(
            clients.openWindow('/')
        );
    } else if (event.action === 'close') {
        // Do nothing, notification is already closed
    } else {
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handling
self.addEventListener('message', event => {
    console.log('Service Worker: Message Received', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_VERSION') {
        event.ports[0].postMessage({version: CACHE_NAME});
    }
});

// Sync tasks function
async function syncTasks() {
    try {
        console.log('Service Worker: Syncing tasks...');
        
        // Get tasks from IndexedDB
        const tasks = await getTasksFromIndexedDB();
        
        // Sync with server (if available)
        if (navigator.onLine) {
            await syncWithServer(tasks);
        }
        
        console.log('Service Worker: Tasks synced successfully');
    } catch (error) {
        console.error('Service Worker: Sync failed', error);
        throw error;
    }
}

// IndexedDB helper functions
function getTasksFromIndexedDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('TaskFlowDB', 1);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['tasks'], 'readonly');
            const store = transaction.objectStore('tasks');
            const getAllRequest = store.getAll();
            
            getAllRequest.onsuccess = () => resolve(getAllRequest.result);
            getAllRequest.onerror = () => reject(getAllRequest.error);
        };
    });
}

// Sync with server
async function syncWithServer(tasks) {
    try {
        const response = await fetch('/api/sync-tasks', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ tasks })
        });
        
        if (!response.ok) {
            throw new Error('Sync failed');
        }
        
        const result = await response.json();
        console.log('Service Worker: Server sync result', result);
        
        return result;
    } catch (error) {
        console.error('Service Worker: Server sync error', error);
        throw error;
    }
}

// Periodic Background Sync
self.addEventListener('periodicsync', event => {
    console.log('Service Worker: Periodic Sync', event.tag);
    
    if (event.tag === 'sync-tasks-periodic') {
        event.waitUntil(syncTasks());
    }
});

// Share Target handling
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    
    if (url.pathname === '/share-target/' && event.request.method === 'POST') {
        event.respondWith(handleShareTarget(event.request));
    }
});

async function handleShareTarget(request) {
    try {
        const formData = await request.formData();
        const title = formData.get('title') || 'Shared Task';
        const text = formData.get('text') || '';
        const url = formData.get('url') || '';
        
        // Store shared content in IndexedDB
        const sharedTask = {
            id: Date.now(),
            title: title,
            description: text + (url ? `\n\nShared from: ${url}` : ''),
            priority: 'medium',
            category: 'shared',
            status: 'pending',
            createdAt: new Date().toISOString(),
            isShared: true
        };
        
        await storeSharedTask(sharedTask);
        
        // Redirect to app
        return Response.redirect('/?shared=true', 303);
    } catch (error) {
        console.error('Service Worker: Share target error', error);
        return Response.redirect('/', 303);
    }
}

function storeSharedTask(task) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('TaskFlowDB', 1);
        
        request.onerror = () => reject(request.error);
        
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(['tasks'], 'readwrite');
            const store = transaction.objectStore('tasks');
            const addRequest = store.add(task);
            
            addRequest.onsuccess = () => resolve(addRequest.result);
            addRequest.onerror = () => reject(addRequest.error);
        };
    });
}

// Cache management
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(clearCache());
    }
});

async function clearCache() {
    try {
        const cacheNames = await caches.keys();
        await Promise.all(
            cacheNames.map(cacheName => caches.delete(cacheName))
        );
        console.log('Service Worker: All caches cleared');
    } catch (error) {
        console.error('Service Worker: Cache clear error', error);
    }
}

// Update check
self.addEventListener('message', event => {
    if (event.data && event.data.type === 'CHECK_UPDATE') {
        event.waitUntil(checkForUpdate());
    }
});

async function checkForUpdate() {
    try {
        const registration = await self.registration.update();
        console.log('Service Worker: Update check completed', registration);
    } catch (error) {
        console.error('Service Worker: Update check failed', error);
    }
}