// Made by Hitansh Parikh - 23CS054

// Initialize charts and data
document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
    initializeCanvasEffects();
    initializeRealTimeDashboard();
    initializeInteractiveControls();
    startAnimations();
});

// Sample data for charts
const sampleData = {
    salesData: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
            label: 'Sales',
            data: [65, 59, 80, 81, 56, 55],
            backgroundColor: 'rgba(13, 110, 253, 0.1)',
            borderColor: 'rgba(13, 110, 253, 1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }, {
            label: 'Profit',
            data: [28, 48, 40, 19, 86, 27],
            backgroundColor: 'rgba(25, 135, 84, 0.1)',
            borderColor: 'rgba(25, 135, 84, 1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    },
    
    categoryData: {
        labels: ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys'],
        datasets: [{
            data: [300, 250, 200, 180, 120, 100],
            backgroundColor: [
                '#0d6efd', '#198754', '#ffc107', '#dc3545', '#0dcaf0', '#6f42c1'
            ],
            borderWidth: 2,
            borderColor: '#fff'
        }]
    },
    
    performanceData: {
        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
        datasets: [{
            label: 'Revenue',
            data: [120000, 150000, 180000, 200000],
            backgroundColor: 'rgba(255, 193, 7, 0.8)',
            borderColor: 'rgba(255, 193, 7, 1)',
            borderWidth: 1
        }, {
            label: 'Expenses',
            data: [80000, 90000, 95000, 100000],
            backgroundColor: 'rgba(220, 53, 69, 0.8)',
            borderColor: 'rgba(220, 53, 69, 1)',
            borderWidth: 1
        }]
    },
    
    trendData: {
        labels: Array.from({length: 30}, (_, i) => `Day ${i + 1}`),
        datasets: [{
            label: 'User Activity',
            data: Array.from({length: 30}, () => Math.floor(Math.random() * 100) + 50),
            backgroundColor: 'rgba(13, 202, 240, 0.1)',
            borderColor: 'rgba(13, 202, 240, 1)',
            borderWidth: 2,
            fill: true,
            tension: 0.4
        }]
    }
};

// Chart configurations
const chartConfigs = {
    line: {
        type: 'line',
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    }
                },
                y: {
                    display: true,
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    }
                }
            },
            interaction: {
                mode: 'nearest',
                axis: 'x',
                intersect: false
            }
        }
    },
    
    doughnut: {
        type: 'doughnut',
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        usePointStyle: true,
                        padding: 20
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            },
            cutout: '60%'
        }
    },
    
    bar: {
        type: 'bar',
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    }
                },
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    }
                }
            }
        }
    }
};

// Global chart instances
let charts = {};

// Initialize all charts
function initializeCharts() {
    // Sales trend chart
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    charts.sales = new Chart(salesCtx, {
        ...chartConfigs.line,
        data: sampleData.salesData
    });
    
    // Category distribution chart
    const categoryCtx = document.getElementById('categoryChart').getContext('2d');
    charts.category = new Chart(categoryCtx, {
        ...chartConfigs.doughnut,
        data: sampleData.categoryData
    });
    
    // Performance comparison chart
    const performanceCtx = document.getElementById('performanceChart').getContext('2d');
    charts.performance = new Chart(performanceCtx, {
        ...chartConfigs.bar,
        data: sampleData.performanceData
    });
    
    // Trend analysis chart
    const trendCtx = document.getElementById('trendChart').getContext('2d');
    charts.trend = new Chart(trendCtx, {
        ...chartConfigs.line,
        data: sampleData.trendData
    });
    
    // Interactive chart
    initializeInteractiveChart();
    
    // Hero mini charts
    initializeMiniCharts();
}

// Initialize interactive chart
function initializeInteractiveChart() {
    const ctx = document.getElementById('interactiveChart').getContext('2d');
    charts.interactive = new Chart(ctx, {
        type: 'line',
        data: sampleData.salesData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                }
            },
            scales: {
                x: {
                    display: true
                },
                y: {
                    display: true,
                    beginAtZero: true
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Initialize mini charts for hero section
function initializeMiniCharts() {
    // Revenue mini chart
    const revenueCtx = document.getElementById('revenueChart').getContext('2d');
    new Chart(revenueCtx, {
        type: 'line',
        data: {
            labels: ['1', '2', '3', '4', '5', '6', '7'],
            datasets: [{
                data: [10, 25, 15, 40, 30, 45, 35],
                borderColor: 'rgba(255, 193, 7, 1)',
                backgroundColor: 'rgba(255, 193, 7, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    display: false
                }
            },
            elements: {
                point: {
                    radius: 0
                }
            }
        }
    });
    
    // Users mini chart
    const usersCtx = document.getElementById('usersChart').getContext('2d');
    new Chart(usersCtx, {
        type: 'bar',
        data: {
            labels: ['1', '2', '3', '4', '5', '6', '7'],
            datasets: [{
                data: [20, 30, 25, 35, 40, 30, 45],
                backgroundColor: 'rgba(13, 202, 240, 0.8)',
                borderColor: 'rgba(13, 202, 240, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    display: false
                },
                y: {
                    display: false,
                    beginAtZero: true
                }
            }
        }
    });
    
    // Orders mini chart
    const ordersCtx = document.getElementById('ordersChart').getContext('2d');
    new Chart(ordersCtx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [70, 30],
                backgroundColor: ['rgba(25, 135, 84, 0.8)', 'rgba(255, 255, 255, 0.2)'],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            cutout: '70%'
        }
    });
}

// Canvas effects initialization
function initializeCanvasEffects() {
    // Particle system
    initializeParticleSystem();
    
    // Wave animation
    initializeWaveAnimation();
    
    // Drawing canvas
    initializeDrawingCanvas();
}

// Particle system
function initializeParticleSystem() {
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 300;
    canvas.height = 200;
    
    const particles = [];
    const particleCount = 50;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = (Math.random() - 0.5) * 2;
            this.radius = Math.random() * 3 + 1;
            this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Animation loop
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // Draw connections
        particles.forEach((particle, i) => {
            particles.slice(i + 1).forEach(other => {
                const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
                if (distance < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(other.x, other.y);
                    ctx.strokeStyle = `rgba(255, 255, 255, ${1 - distance / 100})`;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(animateParticles);
    }
    
    animateParticles();
}

// Wave animation
function initializeWaveAnimation() {
    const canvas = document.getElementById('waveCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 300;
    canvas.height = 200;
    
    let time = 0;
    
    function animateWave() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, 'rgba(13, 110, 253, 0.8)');
        gradient.addColorStop(1, 'rgba(13, 110, 253, 0.2)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height);
        
        for (let x = 0; x <= canvas.width; x++) {
            const y = canvas.height / 2 + Math.sin((x * 0.02) + time) * 30 + Math.sin((x * 0.01) + time * 1.5) * 20;
            ctx.lineTo(x, y);
        }
        
        ctx.lineTo(canvas.width, canvas.height);
        ctx.closePath();
        ctx.fill();
        
        time += 0.05;
        requestAnimationFrame(animateWave);
    }
    
    animateWave();
}

// Drawing canvas
function initializeDrawingCanvas() {
    const canvas = document.getElementById('drawingCanvas');
    const ctx = canvas.getContext('2d');
    
    canvas.width = 250;
    canvas.height = 150;
    
    let isDrawing = false;
    let lastX = 0;
    let lastY = 0;
    let hue = 0;
    
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2;
    
    function draw(e) {
        if (!isDrawing) return;
        
        ctx.strokeStyle = `hsl(${hue}, 70%, 50%)`;
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
        
        [lastX, lastY] = [e.offsetX, e.offsetY];
        hue = (hue + 1) % 360;
    }
    
    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        [lastX, lastY] = [e.offsetX, e.offsetY];
    });
    
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', () => isDrawing = false);
    canvas.addEventListener('mouseout', () => isDrawing = false);
    
    // Clear button functionality
    document.querySelector('[onclick="clearCanvas()"]').addEventListener('click', function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
}

// Clear canvas function
function clearCanvas() {
    const canvas = document.getElementById('drawingCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Real-time dashboard
function initializeRealTimeDashboard() {
    updateMetrics();
    setInterval(updateMetrics, 3000); // Update every 3 seconds
}

// Update real-time metrics
function updateMetrics() {
    // Update metric values with slight variations
    const metrics = {
        revenue: Math.floor(Math.random() * 5000) + 45000,
        users: Math.floor(Math.random() * 200) + 1800,
        orders: Math.floor(Math.random() * 50) + 750,
        conversion: (Math.random() * 2 + 3.5).toFixed(1)
    };
    
    // Update DOM elements with animation
    animateNumber('revenueValue', metrics.revenue, '$');
    animateNumber('usersValue', metrics.users);
    animateNumber('ordersValue', metrics.orders);
    animateNumber('conversionValue', metrics.conversion, '', '%');
    
    // Update data summary
    updateDataSummary(metrics);
}

// Animate number changes
function animateNumber(elementId, targetValue, prefix = '', suffix = '') {
    const element = document.getElementById(elementId);
    const currentValue = parseInt(element.textContent.replace(/[^0-9.]/g, '')) || 0;
    const increment = (targetValue - currentValue) / 20;
    let current = currentValue;
    
    const timer = setInterval(() => {
        current += increment;
        if ((increment > 0 && current >= targetValue) || (increment < 0 && current <= targetValue)) {
            current = targetValue;
            clearInterval(timer);
        }
        element.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
    }, 50);
}

// Update data summary
function updateDataSummary(metrics) {
    document.getElementById('totalSales').textContent = '$' + metrics.revenue.toLocaleString();
    document.getElementById('activeUsers').textContent = metrics.users.toLocaleString();
    document.getElementById('totalOrders').textContent = metrics.orders.toLocaleString();
    document.getElementById('avgOrderValue').textContent = '$' + (metrics.revenue / metrics.orders).toFixed(2);
}

// Interactive controls
function initializeInteractiveControls() {
    // Data source selector
    document.getElementById('dataSource').addEventListener('change', function() {
        updateInteractiveChart();
    });
    
    // Chart type selector
    document.getElementById('chartType').addEventListener('change', function() {
        updateInteractiveChart();
    });
    
    // Time range selector
    document.getElementById('timeRange').addEventListener('change', function() {
        updateInteractiveChart();
    });
}

// Update interactive chart based on controls
function updateInteractiveChart() {
    const dataSource = document.getElementById('dataSource').value;
    const chartType = document.getElementById('chartType').value;
    const timeRange = document.getElementById('timeRange').value;
    
    let newData = sampleData.salesData;
    
    // Change data based on source
    switch(dataSource) {
        case 'sales':
            newData = sampleData.salesData;
            break;
        case 'users':
            newData = sampleData.trendData;
            break;
        case 'revenue':
            newData = sampleData.performanceData;
            break;
    }
    
    // Update chart type
    charts.interactive.destroy();
    const ctx = document.getElementById('interactiveChart').getContext('2d');
    
    charts.interactive = new Chart(ctx, {
        type: chartType,
        data: newData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top'
                }
            },
            scales: chartType === 'doughnut' ? {} : {
                x: { display: true },
                y: { display: true, beginAtZero: true }
            },
            animation: {
                duration: 1000,
                easing: 'easeInOutQuart'
            }
        }
    });
}

// Chart actions
function refreshChart(chartType) {
    if (charts[chartType]) {
        // Add loading animation
        const chartElement = charts[chartType].canvas.parentElement;
        chartElement.classList.add('loading');
        
        setTimeout(() => {
            // Generate new random data
            const newData = generateRandomData(chartType);
            charts[chartType].data = newData;
            charts[chartType].update();
            chartElement.classList.remove('loading');
        }, 1000);
    }
}

function downloadChart(chartType) {
    if (charts[chartType]) {
        const link = document.createElement('a');
        link.download = `${chartType}-chart.png`;
        link.href = charts[chartType].toBase64Image();
        link.click();
    }
}

function toggleFullscreen(chartType) {
    const chartCard = charts[chartType].canvas.closest('.chart-card');
    
    if (chartCard.classList.contains('fullscreen')) {
        chartCard.classList.remove('fullscreen');
        chartCard.style.position = '';
        chartCard.style.top = '';
        chartCard.style.left = '';
        chartCard.style.width = '';
        chartCard.style.height = '';
        chartCard.style.zIndex = '';
        chartCard.style.background = '';
    } else {
        chartCard.classList.add('fullscreen');
        chartCard.style.position = 'fixed';
        chartCard.style.top = '0';
        chartCard.style.left = '0';
        chartCard.style.width = '100vw';
        chartCard.style.height = '100vh';
        chartCard.style.zIndex = '9999';
        chartCard.style.background = 'white';
    }
    
    setTimeout(() => {
        charts[chartType].resize();
    }, 100);
}

// Generate random data for chart refresh
function generateRandomData(chartType) {
    switch(chartType) {
        case 'sales':
            return {
                ...sampleData.salesData,
                datasets: sampleData.salesData.datasets.map(dataset => ({
                    ...dataset,
                    data: dataset.data.map(() => Math.floor(Math.random() * 100) + 20)
                }))
            };
        case 'category':
            return {
                ...sampleData.categoryData,
                datasets: [{
                    ...sampleData.categoryData.datasets[0],
                    data: sampleData.categoryData.datasets[0].data.map(() => Math.floor(Math.random() * 200) + 50)
                }]
            };
        case 'performance':
            return {
                ...sampleData.performanceData,
                datasets: sampleData.performanceData.datasets.map(dataset => ({
                    ...dataset,
                    data: dataset.data.map(() => Math.floor(Math.random() * 100000) + 50000)
                }))
            };
        case 'trend':
            return {
                ...sampleData.trendData,
                datasets: [{
                    ...sampleData.trendData.datasets[0],
                    data: Array.from({length: 30}, () => Math.floor(Math.random() * 100) + 50)
                }]
            };
        default:
            return sampleData.salesData;
    }
}

// Start animations
function startAnimations() {
    // Add fade-in animation to charts
    const chartCards = document.querySelectorAll('.chart-card, .metric-card, .canvas-card');
    chartCards.forEach((card, index) => {
        setTimeout(() => {
            card.classList.add('fade-in-up');
        }, index * 200);
    });
    
    // Add hover effects to metric cards
    const metricCards = document.querySelectorAll('.metric-card');
    metricCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.classList.add('pulse-animation');
        });
        
        card.addEventListener('mouseleave', function() {
            this.classList.remove('pulse-animation');
        });
    });
    
    // Add particle explosion on click
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
            createParticleExplosion(e.clientX, e.clientY);
        }
    });
}

// Create particle explosion effect
function createParticleExplosion(x, y) {
    const colors = ['#0d6efd', '#198754', '#ffc107', '#dc3545', '#0dcaf0'];
    
    for (let i = 0; i < 10; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = x + 'px';
        particle.style.top = y + 'px';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.width = Math.random() * 6 + 2 + 'px';
        particle.style.height = particle.style.width;
        
        document.body.appendChild(particle);
        
        const angle = (Math.PI * 2 * i) / 10;
        const velocity = Math.random() * 100 + 50;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        particle.style.transform = `translate(${vx}px, ${vy}px)`;
        particle.classList.add('particle-explosion');
        
        setTimeout(() => {
            particle.remove();
        }, 1000);
    }
}

// Utility functions
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function generateRandomColor() {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 70%, 50%)`;
}

// Export functionality for future use
window.DataVisualization = {
    charts,
    refreshChart,
    downloadChart,
    toggleFullscreen,
    clearCanvas,
    updateMetrics,
    formatNumber,
    generateRandomColor
};