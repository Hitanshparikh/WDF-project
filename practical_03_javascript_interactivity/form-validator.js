/*
Advanced Form Validation JavaScript
Made by Hitansh Parikh - 23CS054
*/

// Multi-step form variables
let currentStep = 1;
const totalSteps = 4;
let formData = {};

// Dynamic form builder variables
let dynamicFieldCounter = 0;
let dynamicFormFields = [];

// Initialize form functionality
document.addEventListener('DOMContentLoaded', function() {
    initializeForms();
    setupFormValidation();
    setupPasswordStrengthIndicator();
    setupCreditCardValidation();
    setupRealTimeValidation();
});

function initializeForms() {
    updateStepProgress();
    console.log('Interactive forms initialized');
}

// Multi-step form functions
function nextStep() {
    if (validateCurrentStep()) {
        saveCurrentStepData();
        
        if (currentStep < totalSteps) {
            // Hide current step
            document.getElementById(`step${currentStep}`).classList.remove('active');
            
            currentStep++;
            
            // Show next step
            document.getElementById(`step${currentStep}`).classList.add('active');
            
            updateStepProgress();
            updateNavigationButtons();
            
            if (currentStep === 4) {
                generateRegistrationSummary();
            }
        }
    }
}

function previousStep() {
    if (currentStep > 1) {
        // Hide current step
        document.getElementById(`step${currentStep}`).classList.remove('active');
        
        currentStep--;
        
        // Show previous step
        document.getElementById(`step${currentStep}`).classList.add('active');
        
        updateStepProgress();
        updateNavigationButtons();
    }
}

function validateCurrentStep() {
    const currentStepElement = document.getElementById(`step${currentStep}`);
    const requiredFields = currentStepElement.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (field.type === 'radio') {
            const radioGroup = currentStepElement.querySelectorAll(`[name="${field.name}"]`);
            const isChecked = Array.from(radioGroup).some(radio => radio.checked);
            if (!isChecked) {
                showFieldError(field, 'Please select an option');
                isValid = false;
            }
        } else if (!validateSingleField(field)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function saveCurrentStepData() {
    const currentStepElement = document.getElementById(`step${currentStep}`);
    const formElements = currentStepElement.querySelectorAll('input, select, textarea');
    
    formElements.forEach(element => {
        if (element.type === 'checkbox') {
            if (!formData[element.name]) {
                formData[element.name] = [];
            }
            if (element.checked) {
                formData[element.name].push(element.value);
            }
        } else if (element.type === 'radio') {
            if (element.checked) {
                formData[element.name] = element.value;
            }
        } else {
            formData[element.name] = element.value;
        }
    });
}

function updateStepProgress() {
    const progress = (currentStep / totalSteps) * 100;
    document.getElementById('stepProgress').style.width = `${progress}%`;
    document.getElementById('formProgress').textContent = `Step ${currentStep} of ${totalSteps}`;
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-flex';
    nextBtn.style.display = currentStep === totalSteps ? 'none' : 'inline-flex';
    submitBtn.style.display = currentStep === totalSteps ? 'inline-flex' : 'none';
}

function updateCourseInfo(courseValue) {
    const courseInfo = document.getElementById('courseInfo');
    
    const courseDetails = {
        'web-dev': {
            title: 'Web Development Bootcamp',
            duration: '16 weeks',
            level: 'Beginner to Advanced',
            description: 'Learn HTML, CSS, JavaScript, React, Node.js, and database integration.',
            price: '$2,999'
        },
        'data-science': {
            title: 'Data Science & Analytics',
            duration: '20 weeks',
            level: 'Intermediate',
            description: 'Master Python, statistics, machine learning, and data visualization.',
            price: '$3,499'
        },
        'mobile-dev': {
            title: 'Mobile App Development',
            duration: '18 weeks',
            level: 'Intermediate',
            description: 'Build iOS and Android apps using React Native and Flutter.',
            price: '$3,299'
        },
        'ui-ux': {
            title: 'UI/UX Design Mastery',
            duration: '12 weeks',
            level: 'Beginner to Intermediate',
            description: 'Learn design principles, prototyping, and user research methods.',
            price: '$2,499'
        },
        'cloud': {
            title: 'Cloud Computing & DevOps',
            duration: '14 weeks',
            level: 'Intermediate to Advanced',
            description: 'Master AWS, Docker, Kubernetes, and CI/CD pipelines.',
            price: '$3,799'
        },
        'cybersecurity': {
            title: 'Cybersecurity Fundamentals',
            duration: '16 weeks',
            level: 'Beginner to Intermediate',
            description: 'Learn network security, ethical hacking, and security protocols.',
            price: '$3,199'
        }
    };
    
    if (courseValue && courseDetails[courseValue]) {
        const course = courseDetails[courseValue];
        courseInfo.innerHTML = `
            <h5>${course.title}</h5>
            <div class="grid grid-2" style="gap: 1rem; margin-top: 1rem;">
                <div><strong>Duration:</strong> ${course.duration}</div>
                <div><strong>Level:</strong> ${course.level}</div>
                <div><strong>Price:</strong> ${course.price}</div>
                <div><strong>Format:</strong> Online + Projects</div>
            </div>
            <p style="margin-top: 1rem;">${course.description}</p>
        `;
        courseInfo.style.display = 'block';
    } else {
        courseInfo.style.display = 'none';
    }
}

function showExperienceDetails(level) {
    const experienceDetails = document.getElementById('experienceDetails');
    if (level && level !== 'beginner') {
        experienceDetails.style.display = 'block';
    } else {
        experienceDetails.style.display = 'none';
    }
}

function generateRegistrationSummary() {
    const summary = document.getElementById('registrationSummary');
    
    // Get additional courses
    const additionalCourses = formData.additionalCourses ? formData.additionalCourses.join(', ') : 'None selected';
    
    // Get learning styles
    const learningStyles = formData.learningStyle ? formData.learningStyle.join(', ') : 'Not specified';
    
    summary.innerHTML = `
        <h5 style="margin-bottom: 1rem;">Registration Summary</h5>
        <div class="grid grid-2" style="gap: 1.5rem;">
            <div>
                <h6>Personal Information</h6>
                <p><strong>Name:</strong> ${formData.firstName || ''} ${formData.lastName || ''}</p>
                <p><strong>Email:</strong> ${formData.email || ''}</p>
                <p><strong>Phone:</strong> ${formData.phone || 'Not provided'}</p>
            </div>
            <div>
                <h6>Course Selection</h6>
                <p><strong>Primary Course:</strong> ${getCourseTitle(formData.primaryCourse)}</p>
                <p><strong>Additional Courses:</strong> ${additionalCourses}</p>
                <p><strong>Schedule:</strong> ${formatSchedule(formData.schedule)}</p>
            </div>
            <div>
                <h6>Background</h6>
                <p><strong>Experience:</strong> ${formatExperience(formData.experienceLevel)}</p>
                <p><strong>Learning Styles:</strong> ${learningStyles}</p>
            </div>
            <div>
                <h6>Goals</h6>
                <p>${formData.careerGoals || 'Not specified'}</p>
            </div>
        </div>
    `;
}

function getCourseTitle(courseValue) {
    const titles = {
        'web-dev': 'Web Development Bootcamp',
        'data-science': 'Data Science & Analytics',
        'mobile-dev': 'Mobile App Development',
        'ui-ux': 'UI/UX Design Mastery',
        'cloud': 'Cloud Computing & DevOps',
        'cybersecurity': 'Cybersecurity Fundamentals'
    };
    return titles[courseValue] || courseValue;
}

function formatSchedule(schedule) {
    const schedules = {
        'full-time': 'Full-time (40+ hours/week)',
        'part-time': 'Part-time (20-30 hours/week)',
        'flexible': 'Flexible (10-20 hours/week)'
    };
    return schedules[schedule] || schedule;
}

function formatExperience(experience) {
    const levels = {
        'beginner': 'Complete Beginner',
        'some-knowledge': 'Some Knowledge',
        'intermediate': 'Intermediate',
        'advanced': 'Advanced'
    };
    return levels[experience] || experience;
}

// Form submission handler
document.getElementById('multiStepForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (validateCurrentStep()) {
        saveCurrentStepData();
        
        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.textContent;
        
        submitBtn.innerHTML = '<span class="loading"><span class="spinner"></span> Processing...</span>';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            showToast('Registration completed successfully!', 'success');
            console.log('Form Data:', formData);
            
            // Save to localStorage
            const registrations = JSON.parse(localStorage.getItem('registrations') || '[]');
            registrations.push({
                ...formData,
                id: Date.now(),
                submissionDate: new Date().toISOString()
            });
            localStorage.setItem('registrations', JSON.stringify(registrations));
            
            // Reset form
            document.getElementById('multiStepForm').reset();
            currentStep = 1;
            formData = {};
            document.querySelectorAll('.form-step').forEach((step, index) => {
                step.classList.toggle('active', index === 0);
            });
            updateStepProgress();
            updateNavigationButtons();
            
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
        }, 2000);
    }
});

// Dynamic Form Builder Functions
function addField(type) {
    dynamicFieldCounter++;
    const fieldId = `dynamic-field-${dynamicFieldCounter}`;
    const fieldName = `field_${dynamicFieldCounter}`;
    
    let fieldHTML = '';
    
    switch (type) {
        case 'text':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Text Field ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <input type="text" class="form-control" name="${fieldName}" placeholder="Enter text...">
                </div>
            `;
            break;
        case 'email':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Email Field ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <input type="email" class="form-control" name="${fieldName}" placeholder="Enter email...">
                </div>
            `;
            break;
        case 'number':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Number Field ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <input type="number" class="form-control" name="${fieldName}" placeholder="Enter number...">
                </div>
            `;
            break;
        case 'select':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Dropdown ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <select class="form-control" name="${fieldName}">
                        <option value="">Select option...</option>
                        <option value="option1">Option 1</option>
                        <option value="option2">Option 2</option>
                        <option value="option3">Option 3</option>
                    </select>
                </div>
            `;
            break;
        case 'textarea':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Text Area ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <textarea class="form-control" name="${fieldName}" rows="3" placeholder="Enter text..."></textarea>
                </div>
            `;
            break;
        case 'checkbox':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Checkbox Group ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="checkbox" name="${fieldName}" value="option1">
                            <span>Checkbox Option 1</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="checkbox" name="${fieldName}" value="option2">
                            <span>Checkbox Option 2</span>
                        </label>
                    </div>
                </div>
            `;
            break;
        case 'radio':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Radio Group ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="radio" name="${fieldName}" value="option1">
                            <span>Radio Option 1</span>
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="radio" name="${fieldName}" value="option2">
                            <span>Radio Option 2</span>
                        </label>
                    </div>
                </div>
            `;
            break;
        case 'date':
            fieldHTML = `
                <div class="form-group" data-field-id="${fieldId}">
                    <label class="form-label">Date Field ${dynamicFieldCounter} <button type="button" onclick="removeField('${fieldId}')" style="background: none; border: none; color: red; margin-left: 0.5rem;">×</button></label>
                    <input type="date" class="form-control" name="${fieldName}">
                </div>
            `;
            break;
    }
    
    const dynamicForm = document.getElementById('dynamicForm');
    const emptyMessage = dynamicForm.querySelector('p');
    if (emptyMessage) {
        emptyMessage.remove();
    }
    
    dynamicForm.insertAdjacentHTML('beforeend', fieldHTML);
    
    dynamicFormFields.push({
        id: fieldId,
        type: type,
        name: fieldName,
        counter: dynamicFieldCounter
    });
    
    showToast(`${type} field added successfully!`, 'success');
}

function removeField(fieldId) {
    const fieldElement = document.querySelector(`[data-field-id="${fieldId}"]`);
    if (fieldElement) {
        fieldElement.remove();
        dynamicFormFields = dynamicFormFields.filter(field => field.id !== fieldId);
        
        showToast('Field removed successfully!', 'info');
        
        // Add empty message if no fields left
        const dynamicForm = document.getElementById('dynamicForm');
        if (dynamicFormFields.length === 0) {
            dynamicForm.innerHTML = '<p class="text-muted text-center">Add fields using the controls on the left</p>';
        }
    }
}

function clearDynamicForm() {
    const dynamicForm = document.getElementById('dynamicForm');
    dynamicForm.innerHTML = '<p class="text-muted text-center">Add fields using the controls on the left</p>';
    dynamicFormFields = [];
    dynamicFieldCounter = 0;
    showToast('Dynamic form cleared!', 'info');
}

function updateFormTitle() {
    const title = document.getElementById('formTitle').value;
    const formTitleElement = document.getElementById('dynamicFormTitle');
    formTitleElement.textContent = title || 'Dynamic Form Preview';
}

function exportForm() {
    const formData = {
        title: document.getElementById('formTitle').value || 'Dynamic Form',
        fields: dynamicFormFields,
        created: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(formData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'dynamic-form.json';
    link.click();
    
    showToast('Form exported successfully!', 'success');
}

function previewForm() {
    if (dynamicFormFields.length === 0) {
        showToast('Please add some fields first!', 'warning');
        return;
    }
    
    const formData = new FormData(document.getElementById('dynamicForm'));
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (data[key]) {
            if (Array.isArray(data[key])) {
                data[key].push(value);
            } else {
                data[key] = [data[key], value];
            }
        } else {
            data[key] = value;
        }
    }
    
    const previewData = JSON.stringify(data, null, 2);
    createDynamicModal('Form Preview Data', `<pre style="background: #f8fafc; padding: 1rem; border-radius: 4px; overflow-x: auto;">${previewData}</pre>`, [
        { text: 'Close', class: 'btn-secondary', onclick: () => closeDynamicModal() }
    ]);
}

function submitDynamicForm() {
    if (dynamicFormFields.length === 0) {
        showToast('Please add some fields first!', 'warning');
        return;
    }
    
    const formData = new FormData(document.getElementById('dynamicForm'));
    const data = {};
    
    for (let [key, value] of formData.entries()) {
        if (data[key]) {
            if (Array.isArray(data[key])) {
                data[key].push(value);
            } else {
                data[key] = [data[key], value];
            }
        } else {
            data[key] = value;
        }
    }
    
    console.log('Dynamic Form Submitted:', data);
    showToast('Form submitted successfully!', 'success');
}

function validateDynamicForm() {
    const requiredFields = document.querySelectorAll('#dynamicForm [required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.style.borderColor = 'var(--error-color)';
            isValid = false;
        } else {
            field.style.borderColor = 'var(--success-color)';
        }
    });
    
    if (isValid) {
        showToast('All fields are valid!', 'success');
    } else {
        showToast('Some fields need attention!', 'warning');
    }
}

// Real-time validation setup
function setupFormValidation() {
    // Character counter for career goals
    const careerGoalsField = document.querySelector('[name="careerGoals"]');
    if (careerGoalsField) {
        careerGoalsField.addEventListener('input', function() {
            const charCount = this.value.length;
            const counter = this.parentNode.querySelector('.char-counter');
            if (counter) {
                counter.textContent = `${charCount} characters`;
                counter.style.color = charCount >= 20 ? 'var(--success-color)' : '#6b7280';
            }
        });
    }
}

function setupPasswordStrengthIndicator() {
    const passwordField = document.getElementById('password');
    const confirmPasswordField = document.getElementById('confirmPassword');
    
    if (passwordField) {
        passwordField.addEventListener('input', function() {
            updatePasswordStrength(this.value);
        });
    }
    
    if (confirmPasswordField) {
        confirmPasswordField.addEventListener('input', function() {
            validatePasswordMatch();
        });
    }
    
    if (passwordField && confirmPasswordField) {
        passwordField.addEventListener('input', validatePasswordMatch);
    }
}

function updatePasswordStrength(password) {
    const strengthBars = document.querySelectorAll('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    const requirements = document.querySelectorAll('.requirement');
    
    // Reset
    strengthBars.forEach(bar => bar.style.background = '#e5e7eb');
    
    let score = 0;
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /\d/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    // Update requirements
    requirements.forEach(req => {
        const requirement = req.dataset.requirement;
        if (checks[requirement]) {
            req.style.color = 'var(--success-color)';
            req.innerHTML = '✓ ' + req.textContent.substring(2);
            score++;
        } else {
            req.style.color = '#6b7280';
            req.innerHTML = '• ' + req.textContent.substring(2);
        }
    });
    
    // Update strength bars and text
    const colors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#059669'];
    const texts = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    
    for (let i = 0; i < Math.min(score, 5); i++) {
        strengthBars[i].style.background = colors[score - 1];
    }
    
    if (password.length > 0) {
        strengthText.textContent = texts[score - 1] || 'Very Weak';
        strengthText.style.color = colors[score - 1] || '#ef4444';
    } else {
        strengthText.textContent = 'Enter a password';
        strengthText.style.color = '#6b7280';
    }
}

function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const confirmField = document.getElementById('confirmPassword');
    
    if (confirmPassword.length > 0) {
        if (password === confirmPassword) {
            confirmField.classList.remove('error');
            confirmField.classList.add('success');
            hideFieldError(confirmField);
        } else {
            confirmField.classList.remove('success');
            confirmField.classList.add('error');
            showFieldError(confirmField, 'Passwords do not match');
        }
    }
}

function setupCreditCardValidation() {
    const creditCardField = document.getElementById('creditCard');
    const cardTypeDisplay = document.getElementById('cardType');
    
    if (creditCardField) {
        creditCardField.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
            
            // Detect card type
            const cardType = detectCardType(value);
            if (cardTypeDisplay) {
                cardTypeDisplay.textContent = cardType ? `Card Type: ${cardType}` : '';
            }
            
            // Validate card number
            if (value.length >= 13) {
                const isValid = luhnCheck(value);
                if (isValid) {
                    e.target.classList.remove('error');
                    e.target.classList.add('success');
                    hideFieldError(e.target);
                } else {
                    e.target.classList.remove('success');
                    e.target.classList.add('error');
                    showFieldError(e.target, 'Invalid credit card number');
                }
            }
        });
    }
}

function detectCardType(number) {
    const cardTypes = {
        visa: /^4[0-9]{12}(?:[0-9]{3})?$/,
        mastercard: /^5[1-5][0-9]{14}$/,
        amex: /^3[47][0-9]{13}$/,
        discover: /^6(?:011|5[0-9]{2})[0-9]{12}$/
    };
    
    for (let [type, pattern] of Object.entries(cardTypes)) {
        if (pattern.test(number)) {
            return type.charAt(0).toUpperCase() + type.slice(1);
        }
    }
    
    return null;
}

function luhnCheck(number) {
    let sum = 0;
    let isEven = false;
    
    for (let i = number.length - 1; i >= 0; i--) {
        let digit = parseInt(number.charAt(i), 10);
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

function setupRealTimeValidation() {
    // Username validation
    const usernameField = document.getElementById('username');
    if (usernameField) {
        usernameField.addEventListener('input', debounce(function() {
            const pattern = new RegExp(this.dataset.pattern);
            const isValid = pattern.test(this.value);
            
            if (this.value.length > 0) {
                if (isValid) {
                    this.classList.remove('error');
                    this.classList.add('success');
                    hideFieldError(this);
                    
                    // Simulate username availability check
                    setTimeout(() => {
                        const successMsg = this.parentNode.querySelector('.success-message');
                        if (successMsg) {
                            successMsg.style.display = 'block';
                        }
                    }, 500);
                } else {
                    this.classList.remove('success');
                    this.classList.add('error');
                    showFieldError(this, 'Username must be 3-20 characters, letters, numbers, and underscores only');
                    
                    const successMsg = this.parentNode.querySelector('.success-message');
                    if (successMsg) {
                        successMsg.style.display = 'none';
                    }
                }
            }
        }, 300));
    }
    
    // URL validation
    const urlField = document.getElementById('website');
    if (urlField) {
        urlField.addEventListener('input', function() {
            if (this.value.length > 0) {
                try {
                    new URL(this.value);
                    this.classList.remove('error');
                    this.classList.add('success');
                    hideFieldError(this);
                } catch {
                    this.classList.remove('success');
                    this.classList.add('error');
                    showFieldError(this, 'Please enter a valid URL');
                }
            }
        });
    }
    
    // Age validation
    const ageField = document.getElementById('age');
    if (ageField) {
        ageField.addEventListener('input', function() {
            const age = parseInt(this.value);
            if (this.value.length > 0) {
                if (age >= 18 && age <= 99) {
                    this.classList.remove('error');
                    this.classList.add('success');
                    hideFieldError(this);
                } else {
                    this.classList.remove('success');
                    this.classList.add('error');
                    showFieldError(this, 'Age must be between 18 and 99');
                }
            }
        });
    }
    
    // Future date validation
    const futureDateField = document.getElementById('futureDate');
    if (futureDateField) {
        futureDateField.addEventListener('input', function() {
            if (this.value) {
                const selectedDate = new Date(this.value);
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                
                if (selectedDate > today) {
                    this.classList.remove('error');
                    this.classList.add('success');
                    hideFieldError(this);
                } else {
                    this.classList.remove('success');
                    this.classList.add('error');
                    showFieldError(this, 'Please select a future date');
                }
            }
        });
    }
}

function validateSingleField(field) {
    const value = field.value.trim();
    const fieldType = field.type;
    const isRequired = field.hasAttribute('required');
    
    // Clear previous validation states
    field.classList.remove('error', 'success');
    hideFieldError(field);
    
    // Required field validation
    if (isRequired && !value) {
        showFieldError(field, 'This field is required');
        return false;
    }
    
    if (value) {
        // Email validation
        if (fieldType === 'email' && !isValidEmail(value)) {
            showFieldError(field, 'Please enter a valid email address');
            return false;
        }
        
        // Minimum length validation
        const minLength = field.dataset.minLength;
        if (minLength && value.length < parseInt(minLength)) {
            showFieldError(field, `Minimum ${minLength} characters required`);
            return false;
        }
        
        // Pattern validation
        const pattern = field.dataset.pattern;
        if (pattern && !new RegExp(pattern).test(value)) {
            showFieldError(field, 'Invalid format');
            return false;
        }
        
        // Minimum age validation
        const minAge = field.dataset.minAge;
        if (minAge && fieldType === 'date') {
            const birthDate = new Date(value);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear();
            if (age < parseInt(minAge)) {
                showFieldError(field, `You must be at least ${minAge} years old`);
                return false;
            }
        }
    }
    
    field.classList.add('success');
    return true;
}

function validateAllFields() {
    const form = document.getElementById('validationDemo');
    const fields = form.querySelectorAll('input, select, textarea');
    let allValid = true;
    
    fields.forEach(field => {
        if (!validateSingleField(field)) {
            allValid = false;
        }
    });
    
    if (allValid) {
        showToast('All fields are valid! ✓', 'success');
    } else {
        showToast('Some fields need attention', 'warning');
    }
}

function clearValidationDemo() {
    const form = document.getElementById('validationDemo');
    form.reset();
    
    const fields = form.querySelectorAll('input, select, textarea');
    fields.forEach(field => {
        field.classList.remove('error', 'success');
        hideFieldError(field);
    });
    
    // Reset password strength
    const strengthBars = document.querySelectorAll('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    const requirements = document.querySelectorAll('.requirement');
    
    strengthBars.forEach(bar => bar.style.background = '#e5e7eb');
    if (strengthText) {
        strengthText.textContent = 'Enter a password';
        strengthText.style.color = '#6b7280';
    }
    
    requirements.forEach(req => {
        req.style.color = '#6b7280';
        req.innerHTML = '• ' + req.textContent.substring(2);
    });
    
    showToast('Form cleared!', 'info');
}