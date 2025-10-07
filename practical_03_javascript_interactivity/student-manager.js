/*
Student Management System JavaScript
Made by Hitansh Parikh - 23CS054
*/

// Global Variables
let students = [];
let filteredStudents = [];
let selectedStudents = new Set();
let currentPage = 1;
let studentsPerPage = 10;
let sortConfig = { column: '', direction: 'asc' };
let editingStudent = null;

// Initialize Student Management System
document.addEventListener('DOMContentLoaded', function() {
    initializeStudentSystem();
    setupStudentEventListeners();
    loadStudentsFromStorage();
    updateStudentStatistics();
});

function initializeStudentSystem() {
    // Set default enrollment date to today
    const today = new Date().toISOString().split('T')[0];
    const enrollmentDateField = $('#enrollmentDate');
    if (enrollmentDateField) {
        enrollmentDateField.value = today;
    }
    
    console.log('Student Management System initialized');
}

function setupStudentEventListeners() {
    // Search functionality
    const searchInput = $('#studentSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(handleStudentSearch, 300));
    }
    
    // Filter functionality
    const courseFilter = $('#courseFilter');
    const statusFilter = $('#statusFilter');
    
    if (courseFilter) {
        courseFilter.addEventListener('change', handleStudentFilter);
    }
    
    if (statusFilter) {
        statusFilter.addEventListener('change', handleStudentFilter);
    }
    
    // Form validation
    const studentForm = $('#studentForm');
    if (studentForm) {
        const formFields = studentForm.querySelectorAll('input, select, textarea');
        formFields.forEach(field => {
            field.addEventListener('blur', validateField);
            field.addEventListener('input', clearValidationErrors);
        });
    }
}

// Student Data Management
function loadStudentsFromStorage() {
    const savedStudents = localStorage.getItem('students');
    if (savedStudents) {
        students = JSON.parse(savedStudents);
        filteredStudents = [...students];
        renderStudentsTable();
        updateStudentStatistics();
        showToast(`Loaded ${students.length} students from storage`, 'info');
    } else {
        // Load sample data if no students exist
        importSampleData();
    }
}

function saveStudentsToStorage() {
    localStorage.setItem('students', JSON.stringify(students));
}

function importSampleData() {
    const sampleStudents = [
        {
            id: 1,
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@example.com',
            phone: '+1-555-0123',
            course: 'Web Development',
            status: 'Active',
            progress: 75,
            enrollmentDate: '2024-01-15',
            dateOfBirth: '1995-03-20',
            notes: 'Excellent student with strong programming skills'
        },
        {
            id: 2,
            firstName: 'Sarah',
            lastName: 'Johnson',
            email: 'sarah.johnson@example.com',
            phone: '+1-555-0124',
            course: 'Data Science',
            status: 'Active',
            progress: 60,
            enrollmentDate: '2024-02-01',
            dateOfBirth: '1992-07-14',
            notes: 'Strong analytical skills, very dedicated'
        },
        {
            id: 3,
            firstName: 'Michael',
            lastName: 'Brown',
            email: 'michael.brown@example.com',
            phone: '+1-555-0125',
            course: 'Mobile Development',
            status: 'Inactive',
            progress: 30,
            enrollmentDate: '2023-11-10',
            dateOfBirth: '1990-12-05',
            notes: 'Taking a break, plans to resume next month'
        },
        {
            id: 4,
            firstName: 'Emily',
            lastName: 'Davis',
            email: 'emily.davis@example.com',
            phone: '+1-555-0126',
            course: 'UI/UX Design',
            status: 'Active',
            progress: 90,
            enrollmentDate: '2023-10-05',
            dateOfBirth: '1993-05-18',
            notes: 'Creative and talented designer'
        },
        {
            id: 5,
            firstName: 'David',
            lastName: 'Wilson',
            email: 'david.wilson@example.com',
            phone: '+1-555-0127',
            course: 'Cloud Computing',
            status: 'Active',
            progress: 45,
            enrollmentDate: '2024-03-01',
            dateOfBirth: '1988-09-22',
            notes: 'Working professional, studies part-time'
        }
    ];
    
    students = sampleStudents;
    filteredStudents = [...students];
    saveStudentsToStorage();
    renderStudentsTable();
    updateStudentStatistics();
    showToast('Sample data imported successfully!', 'success');
}

// Render Functions
function renderStudentsTable() {
    const tableBody = $('#studentsTableBody');
    const noStudentsMessage = $('#noStudentsMessage');
    
    if (!tableBody) return;
    
    if (filteredStudents.length === 0) {
        tableBody.innerHTML = '';
        if (noStudentsMessage) {
            noStudentsMessage.style.display = 'block';
        }
        updateStudentCount(0);
        return;
    }
    
    if (noStudentsMessage) {
        noStudentsMessage.style.display = 'none';
    }
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * studentsPerPage;
    const endIndex = startIndex + studentsPerPage;
    const paginatedStudents = filteredStudents.slice(startIndex, endIndex);
    
    tableBody.innerHTML = '';
    
    paginatedStudents.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <input type="checkbox" onchange="toggleStudentSelection(${student.id})" ${selectedStudents.has(student.id) ? 'checked' : ''}>
                    <div>
                        <strong>${student.firstName} ${student.lastName}</strong>
                        <br>
                        <small class="text-muted">ID: ${student.id}</small>
                    </div>
                </div>
            </td>
            <td>
                <div>
                    ${student.email}
                    ${student.phone ? `<br><small class="text-muted">${student.phone}</small>` : ''}
                </div>
            </td>
            <td>
                <span class="badge" style="background: var(--primary-color); color: white; padding: 0.25rem 0.5rem; border-radius: 12px; font-size: 0.75rem;">
                    ${student.course}
                </span>
            </td>
            <td>
                ${formatDate(student.enrollmentDate)}
                <br>
                <small class="text-muted">${getTimeSince(student.enrollmentDate)} ago</small>
            </td>
            <td>
                <span class="status-badge status-${student.status.toLowerCase()}" style="padding: 0.25rem 0.5rem; border-radius: 15px; font-size: 0.75rem; font-weight: 600;">
                    ${student.status}
                </span>
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div class="progress" style="flex: 1; height: 6px;">
                        <div class="progress-bar" style="width: ${student.progress}%; background: ${getProgressColor(student.progress)};"></div>
                    </div>
                    <span style="font-size: 0.75rem; font-weight: 600;">${student.progress}%</span>
                </div>
            </td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-primary btn-small" onclick="viewStudent(${student.id})" title="View Details">👁️</button>
                    <button class="btn btn-secondary btn-small" onclick="editStudent(${student.id})" title="Edit">✏️</button>
                    <button class="btn btn-error btn-small" onclick="deleteStudent(${student.id})" title="Delete">🗑️</button>
                </div>
            </td>
        `;
        
        // Add row hover effects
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
    
    // Add status badge styles
    addStatusBadgeStyles();
    
    // Update pagination
    renderPagination();
    updateStudentCount(filteredStudents.length);
    updateBulkActionButtons();
}

function addStatusBadgeStyles() {
    if (!document.getElementById('statusStyles')) {
        const style = document.createElement('style');
        style.id = 'statusStyles';
        style.textContent = `
            .status-active { background: #dcfce7; color: #166534; }
            .status-inactive { background: #fef3c7; color: #92400e; }
            .status-suspended { background: #fecaca; color: #991b1b; }
        `;
        document.head.appendChild(style);
    }
}

function renderPagination() {
    const paginationContainer = $('#pagination');
    if (!paginationContainer) return;
    
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
    
    if (totalPages <= 1) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button class="btn btn-secondary btn-small" onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
            Previous
        </button>
    `;
    
    // Page numbers
    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);
    
    if (startPage > 1) {
        paginationHTML += `<button class="btn btn-secondary btn-small" onclick="changePage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span style="padding: 0 0.5rem;">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="btn ${i === currentPage ? 'btn-primary' : 'btn-secondary'} btn-small" onclick="changePage(${i})">
                ${i}
            </button>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span style="padding: 0 0.5rem;">...</span>`;
        }
        paginationHTML += `<button class="btn btn-secondary btn-small" onclick="changePage(${totalPages})">${totalPages}</button>`;
    }
    
    // Next button
    paginationHTML += `
        <button class="btn btn-secondary btn-small" onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
            Next
        </button>
    `;
    
    paginationContainer.innerHTML = paginationHTML;
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getTimeSince(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
        return `${diffDays} days`;
    } else if (diffDays < 365) {
        const months = Math.floor(diffDays / 30);
        return `${months} months`;
    } else {
        const years = Math.floor(diffDays / 365);
        return `${years} years`;
    }
}

function getProgressColor(progress) {
    if (progress >= 80) return 'var(--success-color)';
    if (progress >= 60) return 'var(--info-color)';
    if (progress >= 40) return 'var(--warning-color)';
    return 'var(--error-color)';
}

function updateStudentCount(count) {
    const countElement = $('#studentCount');
    if (countElement) {
        const totalStudents = students.length;
        if (count === totalStudents) {
            countElement.textContent = `Showing ${count} students`;
        } else {
            countElement.textContent = `Showing ${count} of ${totalStudents} students`;
        }
    }
}

function updateStudentStatistics() {
    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'Active').length;
    const newStudents = students.filter(s => {
        const enrollmentDate = new Date(s.enrollmentDate);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return enrollmentDate >= weekAgo;
    }).length;
    
    const completionRate = totalStudents > 0 
        ? Math.round(students.reduce((sum, s) => sum + s.progress, 0) / totalStudents)
        : 0;
    
    // Animate counters
    animateCounter('totalStudents', totalStudents);
    animateCounter('activeStudents', activeStudents);
    animateCounter('newStudents', newStudents);
    
    const completionElement = $('#completionRate');
    if (completionElement) {
        animateCounter('completionRate', completionRate, '%');
    }
}

// Search and Filter Functions
function handleStudentSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    applyFilters();
    
    if (searchTerm.length > 0) {
        addFilterTag('search', searchTerm);
    } else {
        removeFilterTag('search');
    }
}

function handleStudentFilter() {
    applyFilters();
    
    const courseFilter = $('#courseFilter').value;
    const statusFilter = $('#statusFilter').value;
    
    if (courseFilter) addFilterTag('course', courseFilter);
    else removeFilterTag('course');
    
    if (statusFilter) addFilterTag('status', statusFilter);
    else removeFilterTag('status');
}

function applyFilters() {
    const searchTerm = $('#studentSearch').value.toLowerCase();
    const courseFilter = $('#courseFilter').value;
    const statusFilter = $('#statusFilter').value;
    
    filteredStudents = students.filter(student => {
        const matchesSearch = !searchTerm || 
            `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm) ||
            student.course.toLowerCase().includes(searchTerm);
        
        const matchesCourse = !courseFilter || student.course === courseFilter;
        const matchesStatus = !statusFilter || student.status === statusFilter;
        
        return matchesSearch && matchesCourse && matchesStatus;
    });
    
    currentPage = 1;
    renderStudentsTable();
}

// Sorting Functions
function sortStudents(column) {
    const direction = sortConfig.column === column && sortConfig.direction === 'asc' ? 'desc' : 'asc';
    sortConfig = { column, direction };
    
    filteredStudents.sort((a, b) => {
        let aValue = a[column];
        let bValue = b[column];
        
        // Handle different data types
        if (column === 'enrollmentDate') {
            aValue = new Date(aValue);
            bValue = new Date(bValue);
        } else if (column === 'progress') {
            aValue = parseInt(aValue);
            bValue = parseInt(bValue);
        } else if (typeof aValue === 'string') {
            aValue = aValue.toLowerCase();
            bValue = bValue.toLowerCase();
        }
        
        if (direction === 'asc') {
            return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
            return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
    });
    
    renderStudentsTable();
    
    // Update sort indicators
    $$('.sort-indicator').forEach(indicator => {
        indicator.textContent = '↕️';
    });
    
    const currentHeader = document.querySelector(`th[onclick="sortStudents('${column}')"] .sort-indicator`);
    if (currentHeader) {
        currentHeader.textContent = direction === 'asc' ? '↑' : '↓';
    }
    
    showToast(`Sorted by ${column} (${direction})`, 'info');
}

// Pagination Functions
function changePage(page) {
    const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        renderStudentsTable();
        
        // Scroll to table
        document.querySelector('#studentsTable').scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
        });
    }
}

// Modal Functions
function openAddStudentModal() {
    editingStudent = null;
    $('#modalTitle').textContent = 'Add New Student';
    $('#submitBtn').textContent = 'Add Student';
    
    // Reset form
    const form = $('#studentForm');
    form.reset();
    clearAllValidationErrors(form);
    
    // Set default values
    $('#status').value = 'Active';
    $('#progress').value = '0';
    $('#enrollmentDate').value = new Date().toISOString().split('T')[0];
    
    openModal('studentModal');
}

function closeStudentModal() {
    closeModal('studentModal');
    editingStudent = null;
}

// CRUD Operations
function handleStudentFormSubmit(e) {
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
    
    // Check for duplicate email (only if not editing the same student)
    const email = formData.get('email');
    const existingStudent = students.find(s => s.email === email && s.id !== editingStudent?.id);
    if (existingStudent) {
        showFieldError($('#email'), 'This email address is already registered');
        isValid = false;
    }
    
    if (!isValid) {
        showToast('Please fix the errors in the form', 'error');
        return;
    }
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    submitBtn.innerHTML = '<span class="loading"><span class="spinner"></span> Saving...</span>';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        const studentData = {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone') || '',
            course: formData.get('course'),
            status: formData.get('status'),
            progress: parseInt(formData.get('progress')) || 0,
            enrollmentDate: formData.get('enrollmentDate') || new Date().toISOString().split('T')[0],
            dateOfBirth: formData.get('dateOfBirth') || '',
            notes: formData.get('notes') || ''
        };
        
        if (editingStudent) {
            // Update existing student
            studentData.id = editingStudent.id;
            const index = students.findIndex(s => s.id === editingStudent.id);
            students[index] = studentData;
            showToast('Student updated successfully!', 'success');
        } else {
            // Add new student
            studentData.id = Date.now();
            students.push(studentData);
            showToast('Student added successfully!', 'success');
        }
        
        saveStudentsToStorage();
        applyFilters();
        updateStudentStatistics();
        closeStudentModal();
        
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
    }, 1000);
}

function viewStudent(studentId) {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    
    const studentDetails = `
        <div class="student-details">
            <div class="grid grid-2" style="margin-bottom: 1.5rem;">
                <div>
                    <h4>${student.firstName} ${student.lastName}</h4>
                    <p class="text-muted">Student ID: ${student.id}</p>
                </div>
                <div style="text-align: right;">
                    <span class="status-badge status-${student.status.toLowerCase()}" style="padding: 0.5rem 1rem; border-radius: 15px; font-size: 0.875rem; font-weight: 600;">
                        ${student.status}
                    </span>
                </div>
            </div>
            
            <div class="grid grid-2" style="gap: 1.5rem;">
                <div>
                    <h5>Personal Information</h5>
                    <p><strong>Email:</strong> ${student.email}</p>
                    <p><strong>Phone:</strong> ${student.phone || 'Not provided'}</p>
                    <p><strong>Date of Birth:</strong> ${student.dateOfBirth ? formatDate(student.dateOfBirth) : 'Not provided'}</p>
                </div>
                
                <div>
                    <h5>Academic Information</h5>
                    <p><strong>Course:</strong> ${student.course}</p>
                    <p><strong>Enrollment Date:</strong> ${formatDate(student.enrollmentDate)}</p>
                    <p><strong>Progress:</strong> 
                        <div class="progress" style="display: inline-block; width: 100px; height: 8px; margin-left: 0.5rem;">
                            <div class="progress-bar" style="width: ${student.progress}%; background: ${getProgressColor(student.progress)};"></div>
                        </div>
                        ${student.progress}%
                    </p>
                </div>
            </div>
            
            ${student.notes ? `
                <div style="margin-top: 1.5rem;">
                    <h5>Notes</h5>
                    <p style="background: #f8fafc; padding: 1rem; border-radius: 8px; border-left: 4px solid var(--primary-color);">
                        ${student.notes}
                    </p>
                </div>
            ` : ''}
        </div>
    `;
    
    createDynamicModal('Student Details', studentDetails, [
        { text: 'Edit Student', class: 'btn-primary', onclick: () => { closeDynamicModal(); editStudent(studentId); } },
        { text: 'Close', class: 'btn-secondary', onclick: () => closeDynamicModal() }
    ]);
}

function editStudent(studentId) {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    
    editingStudent = student;
    $('#modalTitle').textContent = 'Edit Student';
    $('#submitBtn').textContent = 'Update Student';
    
    // Populate form with student data
    $('#studentId').value = student.id;
    $('#firstName').value = student.firstName;
    $('#lastName').value = student.lastName;
    $('#email').value = student.email;
    $('#phone').value = student.phone || '';
    $('#course').value = student.course;
    $('#status').value = student.status;
    $('#progress').value = student.progress;
    $('#enrollmentDate').value = student.enrollmentDate;
    $('#dateOfBirth').value = student.dateOfBirth || '';
    $('#notes').value = student.notes || '';
    
    openModal('studentModal');
}

function deleteStudent(studentId) {
    const student = students.find(s => s.id === studentId);
    if (!student) return;
    
    const confirmMessage = `Are you sure you want to delete ${student.firstName} ${student.lastName}? This action cannot be undone.`;
    
    if (confirm(confirmMessage)) {
        students = students.filter(s => s.id !== studentId);
        selectedStudents.delete(studentId);
        
        saveStudentsToStorage();
        applyFilters();
        updateStudentStatistics();
        
        showToast('Student deleted successfully!', 'success');
    }
}

// Bulk Operations
function toggleStudentSelection(studentId) {
    if (selectedStudents.has(studentId)) {
        selectedStudents.delete(studentId);
    } else {
        selectedStudents.add(studentId);
    }
    
    updateBulkActionButtons();
}

function selectAllStudents() {
    const visibleStudents = filteredStudents.slice(
        (currentPage - 1) * studentsPerPage, 
        currentPage * studentsPerPage
    );
    
    visibleStudents.forEach(student => {
        selectedStudents.add(student.id);
    });
    
    renderStudentsTable();
    updateBulkActionButtons();
}

function clearSelection() {
    selectedStudents.clear();
    renderStudentsTable();
    updateBulkActionButtons();
}

function updateBulkActionButtons() {
    const selectedCount = selectedStudents.size;
    const countElement = $('#selectedCount');
    const bulkButtons = ['#bulkStatusBtn', '#bulkCourseBtn', '#bulkDeleteBtn'];
    
    if (countElement) {
        countElement.textContent = `${selectedCount} students selected`;
    }
    
    bulkButtons.forEach(btnSelector => {
        const btn = $(btnSelector);
        if (btn) {
            btn.disabled = selectedCount === 0;
        }
    });
}

// Export/Import Functions
function exportStudentsData() {
    const dataStr = JSON.stringify(students, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `students-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showToast('Student data exported successfully!', 'success');
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeStudentSystem);
} else {
    initializeStudentSystem();
}