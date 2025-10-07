/*
Dashboard-specific JavaScript Functions
Made by Hitansh Parikh - 23CS054
*/

// Course Data and Management
let courses = [];
let filteredCourses = [];
let sortOrder = { column: '', direction: 'asc' };

// Course Management Functions
function generateRandomCourses() {
    const courseNames = [
        'JavaScript Fundamentals', 'React Advanced Concepts', 'Node.js Backend Development',
        'Python Data Science', 'Machine Learning Basics', 'Web Design Principles',
        'Database Management', 'Cloud Computing AWS', 'Mobile App Development',
        'Cybersecurity Fundamentals', 'DevOps Engineering', 'UI/UX Design',
        'Angular Framework', 'Vue.js Development', 'Docker Containerization',
        'Kubernetes Orchestration', 'GraphQL APIs', 'Blockchain Basics',
        'Artificial Intelligence', 'Internet of Things', 'Game Development',
        'Digital Marketing', 'Project Management', 'Agile Methodology'
    ];
    
    const categories = ['Programming', 'Design', 'Data Science', 'Cloud', 'Security', 'Mobile', 'Web', 'AI/ML'];
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    const durations = ['4 weeks', '6 weeks', '8 weeks', '12 weeks', '16 weeks'];
    
    courses = [];
    
    for (let i = 0; i < 15; i++) {
        const course = {
            id: i + 1,
            name: courseNames[Math.floor(Math.random() * courseNames.length)],
            category: categories[Math.floor(Math.random() * categories.length)],
            duration: durations[Math.floor(Math.random() * durations.length)],
            level: levels[Math.floor(Math.random() * levels.length)],
            instructor: generateRandomInstructor(),
            students: Math.floor(Math.random() * 500) + 50,
            rating: (Math.random() * 2 + 3).toFixed(1) // 3.0 to 5.0
        };
        courses.push(course);
    }
    
    filteredCourses = [...courses];
    renderCoursesTable();
    updateCourseCount(courses.length);
    
    showToast('Course data generated successfully!', 'success');
}

function generateRandomInstructor() {
    const firstNames = ['John', 'Sarah', 'Michael', 'Emily', 'David', 'Lisa', 'James', 'Maria', 'Robert', 'Anna'];
    const lastNames = ['Smith', 'Johnson', 'Brown', 'Davis', 'Miller', 'Wilson', 'Moore', 'Taylor', 'Anderson', 'Thomas'];
    
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    return `${firstName} ${lastName}`;
}

function renderCoursesTable() {
    const tableBody = $('#coursesTableBody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    filteredCourses.forEach(course => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <strong>${course.name}</strong>
                <br>
                <small class="text-muted">by ${course.instructor}</small>
            </td>
            <td>
                <span class="badge" style="background: var(--primary-color); color: white; padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem;">
                    ${course.category}
                </span>
            </td>
            <td>${course.duration}</td>
            <td>
                <span class="level-badge level-${course.level.toLowerCase()}" style="padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600;">
                    ${course.level}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-primary btn-small" onclick="viewCourse(${course.id})">View</button>
                    <button class="btn btn-secondary btn-small" onclick="enrollCourse(${course.id})">Enroll</button>
                </div>
            </td>
        `;
        
        // Add hover effect
        row.addEventListener('mouseenter', () => {
            row.style.background = '#f8fafc';
            row.style.transform = 'scale(1.01)';
            row.style.transition = 'all 0.2s ease';
        });
        
        row.addEventListener('mouseleave', () => {
            row.style.background = '';
            row.style.transform = '';
        });
        
        tableBody.appendChild(row);
    });
    
    // Add level badge styles
    addLevelBadgeStyles();
}

function addLevelBadgeStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .level-beginner { background: #dcfce7; color: #166534; }
        .level-intermediate { background: #fef3c7; color: #92400e; }
        .level-advanced { background: #fecaca; color: #991b1b; }
    `;
    document.head.appendChild(style);
}

function sortTable(column) {
    const currentDirection = sortOrder.column === column && sortOrder.direction === 'asc' ? 'desc' : 'asc';
    sortOrder = { column, direction: currentDirection };
    
    filteredCourses.sort((a, b) => {
        let aValue = a[column];
        let bValue = b[column];
        
        // Convert to string for comparison
        aValue = aValue.toString().toLowerCase();
        bValue = bValue.toString().toLowerCase();
        
        if (currentDirection === 'asc') {
            return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
            return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
    });
    
    renderCoursesTable();
    
    // Update sort indicators
    $$('.sort-indicator').forEach(indicator => {
        indicator.textContent = '↕️';
    });
    
    const currentHeader = document.querySelector(`th[onclick="sortTable('${column}')"] .sort-indicator`);
    if (currentHeader) {
        currentHeader.textContent = currentDirection === 'asc' ? '↑' : '↓';
    }
    
    showToast(`Sorted by ${column} (${currentDirection})`, 'info');
}

function updateCourseCount(count) {
    const countElement = $('#courseCount');
    if (countElement) {
        countElement.textContent = `Showing ${count} courses`;
    }
}

function loadMoreCourses() {
    const additionalCourses = Math.floor(Math.random() * 5) + 3;
    
    // Add loading state
    const loadBtn = event.target;
    const originalText = loadBtn.textContent;
    loadBtn.innerHTML = '<span class="loading"><span class="spinner"></span> Loading...</span>';
    loadBtn.disabled = true;
    
    setTimeout(() => {
        // Generate additional courses
        for (let i = 0; i < additionalCourses; i++) {
            generateRandomCourse();
        }
        
        filteredCourses = [...courses];
        renderCoursesTable();
        updateCourseCount(courses.length);
        
        loadBtn.textContent = originalText;
        loadBtn.disabled = false;
        
        showToast(`Loaded ${additionalCourses} more courses!`, 'success');
    }, 1000);
}

function generateRandomCourse() {
    const courseNames = [
        'Advanced TypeScript', 'Redis Caching', 'MongoDB Essentials',
        'Express.js API Development', 'Socket.io Real-time Apps', 'Jest Testing Framework',
        'Webpack Configuration', 'Sass Preprocessing', 'PWA Development',
        'GraphQL Schema Design', 'Microservices Architecture', 'API Gateway Patterns'
    ];
    
    const categories = ['Programming', 'Database', 'Testing', 'Architecture', 'Tools'];
    const levels = ['Beginner', 'Intermediate', 'Advanced'];
    const durations = ['3 weeks', '5 weeks', '7 weeks', '10 weeks'];
    
    const course = {
        id: courses.length + 1,
        name: courseNames[Math.floor(Math.random() * courseNames.length)],
        category: categories[Math.floor(Math.random() * categories.length)],
        duration: durations[Math.floor(Math.random() * durations.length)],
        level: levels[Math.floor(Math.random() * levels.length)],
        instructor: generateRandomInstructor(),
        students: Math.floor(Math.random() * 300) + 25,
        rating: (Math.random() * 1.5 + 3.5).toFixed(1)
    };
    
    courses.push(course);
}

// Course Actions
function viewCourse(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    
    const courseDetails = `
        <div class="course-details">
            <h3>${course.name}</h3>
            <div class="course-meta" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin: 1rem 0;">
                <div><strong>Category:</strong> ${course.category}</div>
                <div><strong>Level:</strong> ${course.level}</div>
                <div><strong>Duration:</strong> ${course.duration}</div>
                <div><strong>Students:</strong> ${course.students}</div>
                <div><strong>Instructor:</strong> ${course.instructor}</div>
                <div><strong>Rating:</strong> ⭐ ${course.rating}/5.0</div>
            </div>
            <div class="course-description">
                <h4>Course Description</h4>
                <p>This comprehensive course covers all aspects of ${course.name}. Perfect for ${course.level.toLowerCase()} learners looking to advance their skills. The course includes hands-on projects, real-world examples, and expert guidance from ${course.instructor}.</p>
            </div>
            <div class="course-curriculum">
                <h4>What You'll Learn</h4>
                <ul style="padding-left: 1.5rem; margin-top: 0.5rem;">
                    <li>Core concepts and fundamentals</li>
                    <li>Best practices and industry standards</li>
                    <li>Hands-on practical exercises</li>
                    <li>Real-world project development</li>
                    <li>Advanced techniques and optimization</li>
                </ul>
            </div>
        </div>
    `;
    
    // Create and show modal
    createDynamicModal('Course Details', courseDetails, [
        { text: 'Enroll Now', class: 'btn-primary', onclick: () => enrollCourse(courseId) },
        { text: 'Close', class: 'btn-secondary', onclick: () => closeDynamicModal() }
    ]);
}

function enrollCourse(courseId) {
    const course = courses.find(c => c.id === courseId);
    if (!course) return;
    
    // Simulate enrollment process
    showToast('Processing enrollment...', 'info');
    
    setTimeout(() => {
        // Update student count
        course.students += 1;
        renderCoursesTable();
        
        showToast(`Successfully enrolled in "${course.name}"!`, 'success');
        closeDynamicModal();
        
        // Save enrollment to localStorage
        const enrollments = JSON.parse(localStorage.getItem('enrollments') || '[]');
        enrollments.push({
            courseId: course.id,
            courseName: course.name,
            enrollmentDate: new Date().toISOString(),
            progress: 0
        });
        localStorage.setItem('enrollments', JSON.stringify(enrollments));
        
    }, 1500);
}

// Dynamic Modal Functions
function createDynamicModal(title, content, buttons = []) {
    // Remove existing dynamic modal
    const existingModal = $('#dynamicModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'dynamicModal';
    
    const buttonHtml = buttons.map(btn => 
        `<button class="btn ${btn.class}" onclick="${btn.onclick.toString().slice(6, -1)}">${btn.text}</button>`
    ).join('');
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" onclick="closeDynamicModal()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="card-actions" style="margin-top: 1.5rem;">
                ${buttonHtml}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Show modal
    setTimeout(() => {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }, 10);
    
    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeDynamicModal();
        }
    });
}

function closeDynamicModal() {
    const modal = $('#dynamicModal');
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = '';
        setTimeout(() => modal.remove(), 300);
    }
}

// Advanced Search Functions
function handleAdvancedSearch() {
    const searchTerm = $('#courseSearch').value.toLowerCase();
    const categoryFilter = $('#categoryFilter') ? $('#categoryFilter').value : '';
    const levelFilter = $('#levelFilter') ? $('#levelFilter').value : '';
    
    filteredCourses = courses.filter(course => {
        const matchesSearch = course.name.toLowerCase().includes(searchTerm) || 
                            course.category.toLowerCase().includes(searchTerm) ||
                            course.instructor.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || course.category === categoryFilter;
        const matchesLevel = !levelFilter || course.level === levelFilter;
        
        return matchesSearch && matchesCategory && matchesLevel;
    });
    
    renderCoursesTable();
    updateCourseCount(filteredCourses.length);
    
    // Update filter tags
    if (categoryFilter) addFilterTag('category', categoryFilter);
    if (levelFilter) addFilterTag('level', levelFilter);
}

// Statistics Update Functions
function updateDashboardStats() {
    const stats = {
        totalCourses: courses.length,
        totalStudents: courses.reduce((sum, course) => sum + course.students, 0),
        averageRating: (courses.reduce((sum, course) => sum + parseFloat(course.rating), 0) / courses.length).toFixed(1),
        completionRate: Math.floor(Math.random() * 30 + 70) // Simulated
    };
    
    // Update stats display with animation
    Object.keys(stats).forEach(statKey => {
        const element = $(`#${statKey}`);
        if (element) {
            animateStatUpdate(element, stats[statKey]);
        }
    });
}

function animateStatUpdate(element, newValue) {
    element.style.transform = 'scale(1.1)';
    element.style.color = 'var(--success-color)';
    
    setTimeout(() => {
        element.textContent = newValue;
        element.style.transform = 'scale(1)';
        element.style.transition = 'all 0.3s ease';
    }, 150);
    
    setTimeout(() => {
        element.style.color = '';
    }, 500);
}

// Local Storage Functions
function saveDashboardState() {
    const dashboardState = {
        courses: courses,
        sortOrder: sortOrder,
        lastUpdated: new Date().toISOString()
    };
    
    localStorage.setItem('dashboardState', JSON.stringify(dashboardState));
}

function loadDashboardState() {
    const savedState = localStorage.getItem('dashboardState');
    if (savedState) {
        const state = JSON.parse(savedState);
        courses = state.courses || [];
        sortOrder = state.sortOrder || { column: '', direction: 'asc' };
        filteredCourses = [...courses];
        
        renderCoursesTable();
        updateCourseCount(courses.length);
        
        showToast('Dashboard state restored!', 'info');
    }
}

// Export Functions for Data
function exportCoursesData() {
    const dataStr = JSON.stringify(courses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'courses-data.json';
    link.click();
    
    showToast('Course data exported successfully!', 'success');
}

// Performance Monitoring
function measurePerformance(functionName, func) {
    return function(...args) {
        const start = performance.now();
        const result = func.apply(this, args);
        const end = performance.now();
        
        console.log(`${functionName} took ${(end - start).toFixed(2)} milliseconds`);
        return result;
    };
}

// Wrap performance-critical functions
generateRandomCourses = measurePerformance('generateRandomCourses', generateRandomCourses);
renderCoursesTable = measurePerformance('renderCoursesTable', renderCoursesTable);

// Auto-save dashboard state
setInterval(saveDashboardState, 30000); // Save every 30 seconds

// Initialize dashboard features
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardState();
    
    // Setup periodic stats update
    setInterval(updateDashboardStats, 10000); // Update every 10 seconds
});