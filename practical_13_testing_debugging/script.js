// TestPro Suite - Advanced Testing & Debugging Framework
// Made by Hitansh Parikh - 23CS054

// Global Variables
let testSuite = [];
let testResults = [];
let networkLogs = [];
let consoleHistory = [];
let automationQueue = [];
let performanceMetrics = {
    loadTime: 0,
    memoryUsage: 0,
    cpuUsage: 0,
    bundleSize: 0
};

// Chart instances
let testOverviewChart = null;
let testSummaryChart = null;
let performanceChart = null;

// Initialize application when DOM loads
document.addEventListener('DOMContentLoaded', function() {
    initializeCharts();
    loadSampleData();
    setupEventListeners();
    updateDashboard();
    startPerformanceMonitoring();
});

// Navigation Functions
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionId + 'Section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    const navLinks = document.querySelectorAll('.navbar-nav .nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    const activeLink = document.querySelector(`[href="#${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Add activity log
    addActivity('navigation', `Navigated to ${sectionId} section`, 'primary');
}

// Chart Initialization
function initializeCharts() {
    // Test Overview Chart
    const overviewCtx = document.getElementById('testOverviewChart');
    if (overviewCtx) {
        testOverviewChart = new Chart(overviewCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Tests Passed',
                    data: [185, 210, 235, 247],
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4
                }, {
                    label: 'Tests Failed',
                    data: [15, 12, 8, 3],
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Testing Progress Overview'
                    }
                }
            }
        });
    }
    
    // Test Summary Pie Chart
    const summaryCtx = document.getElementById('testSummaryChart');
    if (summaryCtx) {
        testSummaryChart = new Chart(summaryCtx, {
            type: 'doughnut',
            data: {
                labels: ['Passed', 'Failed', 'Skipped'],
                datasets: [{
                    data: [247, 3, 5],
                    backgroundColor: ['#28a745', '#dc3545', '#ffc107'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    // Performance Chart  
    const performanceCtx = document.getElementById('performanceChart');
    if (performanceCtx) {
        performanceChart = new Chart(performanceCtx, {
            type: 'bar',
            data: {
                labels: ['Load Time', 'Memory', 'CPU', 'Bundle Size'],
                datasets: [{
                    label: 'Current',
                    data: [2.3, 45, 23, 1.2],
                    backgroundColor: ['#007bff', '#28a745', '#ffc107', '#17a2b8']
                }, {
                    label: 'Target',
                    data: [2.0, 40, 20, 1.0],
                    backgroundColor: ['rgba(0, 123, 255, 0.3)', 'rgba(40, 167, 69, 0.3)', 'rgba(255, 193, 7, 0.3)', 'rgba(23, 162, 184, 0.3)']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: 'Performance Metrics'
                    }
                }
            }
        });
    }
}

// Load Sample Data
function loadSampleData() {
    // Sample test results
    testResults = [
        {
            id: 1,
            name: 'User Authentication Test',
            status: 'passed',
            duration: '120ms',
            details: 'All authentication flows working correctly'
        },
        {
            id: 2,
            name: 'API Response Validation',
            status: 'passed',
            duration: '85ms',
            details: 'All API endpoints returning valid responses'
        },
        {
            id: 3,
            name: 'Database Connection Test',
            status: 'failed',
            duration: '2500ms',
            details: 'Connection timeout after 2.5 seconds'
        }
    ];
    
    // Sample automation queue
    automationQueue = [
        {
            id: 1,
            name: 'Regression Test Suite',
            type: 'selenium',
            status: 'completed',
            progress: 100
        },
        {
            id: 2,
            name: 'API Integration Tests',
            type: 'jest',
            status: 'running',
            progress: 65
        },
        {
            id: 3,
            name: 'Performance Tests',
            type: 'cypress',
            status: 'pending',
            progress: 0
        }
    ];
    
    // Sample performance issues
    const performanceIssues = [
        {
            severity: 'high',
            title: 'Large Bundle Size',
            description: 'Bundle size exceeds 1MB, consider code splitting'
        },
        {
            severity: 'medium',
            title: 'Memory Usage',
            description: 'Memory usage slightly above optimal range'
        },
        {
            severity: 'low',
            title: 'CSS Optimization',
            description: 'Some unused CSS rules detected'
        }
    ];
    
    displayPerformanceIssues(performanceIssues);
    updateAutomationQueue();
    addSampleActivities();
}

// Setup Event Listeners
function setupEventListeners() {
    // Console input enter key
    const consoleInput = document.getElementById('consoleInput');
    if (consoleInput) {
        consoleInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                executeConsoleCommand();
            }
        });
    }
    
    // Auto-generate test code based on function selection
    const testFunction = document.getElementById('testFunction');
    if (testFunction) {
        testFunction.addEventListener('change', generateSampleTestCode);
    }
}

// Unit Testing Functions
function createTest() {
    const testName = document.getElementById('testName').value;
    const testCode = document.getElementById('testCode').value;
    const testFunction = document.getElementById('testFunction').value;
    
    if (!testName || !testCode) {
        showToast('Error', 'Please enter test name and code', 'danger');
        return;
    }
    
    const newTest = {
        id: Date.now(),
        name: testName,
        code: testCode,
        function: testFunction,
        status: 'pending'
    };
    
    testSuite.push(newTest);
    updateTestSuite();
    showToast('Success', 'Test created successfully', 'success');
    addActivity('test', `Created test: ${testName}`, 'success');
}

function runSingleTest() {
    const testCode = document.getElementById('testCode').value;
    const testName = document.getElementById('testName').value || 'Unnamed Test';
    
    if (!testCode) {
        showToast('Error', 'Please enter test code', 'danger');
        return;
    }
    
    const startTime = performance.now();
    let testResult;
    
    try {
        // Simulate test execution
        eval(testCode);
        const endTime = performance.now();
        const duration = Math.round(endTime - startTime);
        
        testResult = {
            id: Date.now(),
            name: testName,
            status: 'passed',
            duration: `${duration}ms`,
            details: 'Test executed successfully'
        };
        
        showToast('Success', 'Test passed successfully', 'success');
    } catch (error) {
        const endTime = performance.now();
        const duration = Math.round(endTime - startTime);
        
        testResult = {
            id: Date.now(),
            name: testName,
            status: 'failed',
            duration: `${duration}ms`,
            details: error.message
        };
        
        showToast('Error', 'Test failed: ' + error.message, 'danger');
    }
    
    testResults.unshift(testResult);
    displayTestResults();
    updateMetrics();
    addActivity('test', `Executed test: ${testName}`, testResult.status === 'passed' ? 'success' : 'danger');
}

function clearTestEditor() {
    document.getElementById('testName').value = '';
    document.getElementById('testCode').value = '';
    document.getElementById('testFunction').value = 'calculator';
}

function loadSampleTests() {
    const sampleTests = `// Sample Unit Test
function testAddition() {
    const result = 2 + 2;
    if (result !== 4) {
        throw new Error('Addition test failed');
    }
    console.log('Addition test passed');
}

testAddition();`;
    
    document.getElementById('testCode').value = sampleTests;
    document.getElementById('testName').value = 'Addition Test';
    showToast('Info', 'Sample test loaded', 'info');
}

function generateSampleTestCode() {
    const functionType = document.getElementById('testFunction').value;
    let sampleCode = '';
    
    switch (functionType) {
        case 'calculator':
            sampleCode = `// Calculator Test
function testCalculator() {
    // Test addition
    if (add(2, 3) !== 5) throw new Error('Addition failed');
    
    // Test subtraction
    if (subtract(5, 3) !== 2) throw new Error('Subtraction failed');
    
    console.log('Calculator tests passed');
}

// Helper functions
function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }

testCalculator();`;
            break;
            
        case 'validation':
            sampleCode = `// Validation Test
function testValidation() {
    // Test email validation
    if (!isValidEmail('test@example.com')) throw new Error('Email validation failed');
    if (isValidEmail('invalid-email')) throw new Error('Invalid email passed validation');
    
    console.log('Validation tests passed');
}

// Helper function
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

testValidation();`;
            break;
            
        case 'utils':
            sampleCode = `// Utility Test
function testUtils() {
    // Test string utilities
    if (capitalize('hello') !== 'Hello') throw new Error('Capitalize failed');
    if (reverse('abc') !== 'cba') throw new Error('Reverse failed');
    
    console.log('Utility tests passed');
}

// Helper functions
function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }
function reverse(str) { return str.split('').reverse().join(''); }

testUtils();`;
            break;
            
        default:
            sampleCode = '// Write your custom test here\nconsole.log("Test executed");';
    }
    
    document.getElementById('testCode').value = sampleCode;
}

function runAllUnitTests() {
    if (testSuite.length === 0) {
        showToast('Warning', 'No tests in suite', 'warning');
        return;
    }
    
    showToast('Info', 'Running all unit tests...', 'info');
    let passedCount = 0;
    let failedCount = 0;
    
    testSuite.forEach(test => {
        const startTime = performance.now();
        
        try {
            eval(test.code);
            const endTime = performance.now();
            const duration = Math.round(endTime - startTime);
            
            test.status = 'passed';
            test.duration = `${duration}ms`;
            passedCount++;
        } catch (error) {
            const endTime = performance.now();
            const duration = Math.round(endTime - startTime);
            
            test.status = 'failed';
            test.duration = `${duration}ms`;
            test.error = error.message;
            failedCount++;
        }
    });
    
    updateTestSuite();
    updateMetrics();
    showToast('Success', `Tests completed: ${passedCount} passed, ${failedCount} failed`, 'info');
    addActivity('test', `Executed ${testSuite.length} unit tests`, 'info');
}

function generateCoverageReport() {
    const totalTests = testSuite.length;
    const passedTests = testSuite.filter(test => test.status === 'passed').length;
    const coverage = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
    
    const report = `
# Test Coverage Report
Generated: ${new Date().toLocaleString()}

## Summary
- Total Tests: ${totalTests}
- Passed Tests: ${passedTests}  
- Failed Tests: ${totalTests - passedTests}
- Coverage: ${coverage}%

## Test Results
${testSuite.map(test => `- ${test.name}: ${test.status} (${test.duration || 'N/A'})`).join('\n')}
    `;
    
    downloadFile('test-coverage-report.md', report);
    showToast('Success', 'Coverage report generated', 'success');
    addActivity('report', 'Generated coverage report', 'info');
}

function exportTestResults() {
    const data = {
        summary: {
            totalTests: testSuite.length,
            passedTests: testSuite.filter(test => test.status === 'passed').length,
            failedTests: testSuite.filter(test => test.status === 'failed').length,
            generatedAt: new Date().toISOString()
        },
        tests: testSuite
    };
    
    downloadFile('test-results.json', JSON.stringify(data, null, 2));
    showToast('Success', 'Test results exported', 'success');
    addActivity('export', 'Exported test results', 'info');
}

function clearAllTests() {
    if (confirm('Are you sure you want to clear all tests?')) {
        testSuite = [];
        testResults = [];
        updateTestSuite();
        displayTestResults();
        updateMetrics();
        showToast('Info', 'All tests cleared', 'info');
        addActivity('test', 'Cleared all tests', 'warning');
    }
}

// Integration Testing Functions
function sendApiRequest() {
    const method = document.getElementById('httpMethod').value;
    const url = document.getElementById('apiUrl').value;
    const headers = document.getElementById('requestHeaders').value;
    const body = document.getElementById('requestBody').value;
    
    if (!url) {
        showToast('Error', 'Please enter API URL', 'danger');
        return;
    }
    
    showToast('Info', 'Sending API request...', 'info');
    
    const startTime = performance.now();
    
    // Simulate API request
    setTimeout(() => {
        const endTime = performance.now();
        const duration = Math.round(endTime - startTime);
        
        const mockResponse = {
            status: Math.random() > 0.2 ? 200 : 500,
            statusText: Math.random() > 0.2 ? 'OK' : 'Internal Server Error',
            data: {
                message: 'Mock API response',
                timestamp: new Date().toISOString(),
                method: method,
                url: url
            },
            duration: `${duration}ms`,
            headers: {
                'Content-Type': 'application/json',
                'Server': 'TestPro Mock Server'
            }
        };
        
        displayApiResponse(mockResponse);
        addToIntegrationHistory(method, url, mockResponse.status, duration);
        addActivity('api', `${method} request to ${url}`, mockResponse.status === 200 ? 'success' : 'danger');
    }, Math.random() * 1000 + 500);
}

function displayApiResponse(response) {
    const responseDiv = document.getElementById('apiResponse');
    if (!responseDiv) return;
    
    const statusClass = response.status === 200 ? 'response-success' : 'response-error';
    
    responseDiv.innerHTML = `
        <div class="api-response ${statusClass}">
            <div class="response-header">
                <strong>Status:</strong> ${response.status} ${response.statusText}
                <span class="float-end">${response.duration}</span>
            </div>
            <div class="response-body mt-2">
                <strong>Response:</strong>
                <pre>${JSON.stringify(response.data, null, 2)}</pre>
            </div>
            <div class="response-headers mt-2">
                <strong>Headers:</strong>
                <pre>${JSON.stringify(response.headers, null, 2)}</pre>
            </div>
        </div>
    `;
}

function saveApiTest() {
    const method = document.getElementById('httpMethod').value;
    const url = document.getElementById('apiUrl').value;
    const headers = document.getElementById('requestHeaders').value;
    const body = document.getElementById('requestBody').value;
    
    if (!url) {
        showToast('Error', 'Please enter API URL', 'danger');
        return;
    }
    
    const testName = prompt('Enter test name:');
    if (!testName) return;
    
    const savedTest = {
        id: Date.now(),
        name: testName,
        method: method,
        url: url,
        headers: headers,
        body: body,
        savedAt: new Date().toISOString()
    };
    
    // Save to localStorage
    const savedTests = JSON.parse(localStorage.getItem('apiTests') || '[]');
    savedTests.push(savedTest);
    localStorage.setItem('apiTests', JSON.stringify(savedTests));
    
    updateSavedApiTests();
    showToast('Success', 'API test saved', 'success');
    addActivity('api', `Saved API test: ${testName}`, 'info');
}

function clearApiTest() {
    document.getElementById('apiUrl').value = '';
    document.getElementById('requestHeaders').value = '{"Content-Type": "application/json"}';
    document.getElementById('requestBody').value = '';
    document.getElementById('apiResponse').innerHTML = '';
}

function updateSavedApiTests() {
    const savedTests = JSON.parse(localStorage.getItem('apiTests') || '[]');
    const container = document.getElementById('savedApiTests');
    
    if (!container) return;
    
    if (savedTests.length === 0) {
        container.innerHTML = `
            <div class="no-saved-tests">
                <i class="fas fa-folder-open fa-2x text-muted mb-2"></i>
                <p>No saved API tests</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = savedTests.map(test => `
        <div class="saved-test-item" onclick="loadApiTest(${test.id})">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h6 class="mb-1">${test.name}</h6>
                    <small class="text-muted">${test.method} ${test.url}</small>
                </div>
                <button class="btn btn-sm btn-outline-danger" onclick="event.stopPropagation(); deleteApiTest(${test.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function loadApiTest(testId) {
    const savedTests = JSON.parse(localStorage.getItem('apiTests') || '[]');
    const test = savedTests.find(t => t.id === testId);
    
    if (test) {
        document.getElementById('httpMethod').value = test.method;
        document.getElementById('apiUrl').value = test.url;
        document.getElementById('requestHeaders').value = test.headers;
        document.getElementById('requestBody').value = test.body;
        showToast('Info', 'API test loaded', 'info');
    }
}

function deleteApiTest(testId) {
    if (confirm('Delete this API test?')) {
        const savedTests = JSON.parse(localStorage.getItem('apiTests') || '[]');
        const filteredTests = savedTests.filter(t => t.id !== testId);
        localStorage.setItem('apiTests', JSON.stringify(filteredTests));
        updateSavedApiTests();
        showToast('Info', 'API test deleted', 'info');
    }
}

function addToIntegrationHistory(method, url, status, duration) {
    const historyContainer = document.getElementById('integrationTestHistory');
    if (!historyContainer) return;
    
    const historyItem = document.createElement('div');
    historyItem.className = 'test-history-item mb-2';
    historyItem.innerHTML = `
        <div class="d-flex justify-content-between align-items-center p-2 bg-light rounded">
            <div>
                <span class="badge bg-${status === 200 ? 'success' : 'danger'}">${method}</span>
                <small class="ms-2">${url.substring(0, 30)}${url.length > 30 ? '...' : ''}</small>
            </div>
            <div>
                <small class="text-muted">${duration}</small>
            </div>
        </div>
    `;
    
    historyContainer.prepend(historyItem);
    
    // Keep only last 10 items
    const items = historyContainer.querySelectorAll('.test-history-item');
    if (items.length > 10) {
        items[items.length - 1].remove();
    }
}

// Performance Testing Functions
function startPerformanceTest() {
    showToast('Info', 'Starting performance test...', 'info');
    
    // Simulate performance testing
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        
        // Update metrics with random realistic values
        performanceMetrics.loadTime = (2.0 + Math.random() * 1.0).toFixed(1);
        performanceMetrics.memoryUsage = Math.floor(40 + Math.random() * 20);
        performanceMetrics.cpuUsage = Math.floor(20 + Math.random() * 30);
        performanceMetrics.bundleSize = (1.0 + Math.random() * 0.5).toFixed(1);
        
        updatePerformanceDisplay();
        
        if (progress >= 100) {
            clearInterval(interval);
            showToast('Success', 'Performance test completed', 'success');
            addActivity('performance', 'Completed performance test', 'success');
        }
    }, 200);
    
    addActivity('performance', 'Started performance test', 'info');
}

function stressTest() {
    showToast('Warning', 'Starting stress test...', 'warning');
    
    // Simulate stress testing with higher resource usage
    const stressMetrics = {
        loadTime: (3.0 + Math.random() * 2.0).toFixed(1),
        memoryUsage: Math.floor(60 + Math.random() * 30),
        cpuUsage: Math.floor(50 + Math.random() * 40),
        bundleSize: (1.5 + Math.random() * 1.0).toFixed(1)
    };
    
    Object.assign(performanceMetrics, stressMetrics);
    updatePerformanceDisplay();
    
    // Update performance chart with stress test data
    if (performanceChart) {
        performanceChart.data.datasets[0].data = [
            parseFloat(stressMetrics.loadTime),
            stressMetrics.memoryUsage,
            stressMetrics.cpuUsage,
            parseFloat(stressMetrics.bundleSize)
        ];
        performanceChart.update();
    }
    
    showToast('Warning', 'Stress test completed - Performance degraded as expected', 'warning');
    addActivity('performance', 'Completed stress test', 'warning');
}

function updatePerformanceDisplay() {
    const elements = {
        loadTime: document.getElementById('loadTime'),
        memoryUsage: document.getElementById('memoryUsage'),
        cpuUsage: document.getElementById('cpuUsage'),
        bundleSize: document.getElementById('bundleSize')
    };
    
    if (elements.loadTime) elements.loadTime.textContent = performanceMetrics.loadTime + 's';
    if (elements.memoryUsage) elements.memoryUsage.textContent = performanceMetrics.memoryUsage + 'MB';
    if (elements.cpuUsage) elements.cpuUsage.textContent = performanceMetrics.cpuUsage + '%';
    if (elements.bundleSize) elements.bundleSize.textContent = performanceMetrics.bundleSize + 'MB';
}

function displayPerformanceIssues(issues) {
    const container = document.getElementById('performanceIssues');
    if (!container) return;
    
    container.innerHTML = issues.map(issue => `
        <div class="performance-issue issue-severity-${issue.severity}">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h6 class="mb-1">${issue.title}</h6>
                    <p class="mb-0 text-muted small">${issue.description}</p>
                </div>
                <span class="badge bg-${issue.severity === 'high' ? 'danger' : issue.severity === 'medium' ? 'warning' : 'info'}">
                    ${issue.severity.toUpperCase()}
                </span>
            </div>
        </div>
    `).join('');
}

function exportPerformanceReport() {
    const report = {
        timestamp: new Date().toISOString(),
        metrics: performanceMetrics,
        recommendations: [
            'Optimize image loading with lazy loading',
            'Implement code splitting for large bundles',
            'Use service workers for caching',
            'Minimize CSS and JavaScript files'
        ]
    };
    
    downloadFile('performance-report.json', JSON.stringify(report, null, 2));
    showToast('Success', 'Performance report exported', 'success');
    addActivity('export', 'Exported performance report', 'info');
}

function clearPerformanceData() {
    performanceMetrics = {
        loadTime: 0,
        memoryUsage: 0,
        cpuUsage: 0,
        bundleSize: 0
    };
    updatePerformanceDisplay();
    showToast('Info', 'Performance data cleared', 'info');
}

// Debugging Tools Functions
function executeConsoleCommand() {
    const input = document.getElementById('consoleInput');
    const command = input.value.trim();
    
    if (!command) return;
    
    addConsoleMessage('command', `> ${command}`);
    
    try {
        const result = eval(command);
        if (result !== undefined) {
            addConsoleMessage('result', String(result));
        }
    } catch (error) {
        addConsoleMessage('error', `Error: ${error.message}`);
    }
    
    input.value = '';
    consoleHistory.push(command);
    addActivity('debug', `Executed console command: ${command}`, 'info');
}

function addConsoleMessage(type, message) {
    const output = document.getElementById('consoleOutput');
    if (!output) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `console-log ${type}`;
    messageDiv.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    
    output.appendChild(messageDiv);
    output.scrollTop = output.scrollHeight;
}

function addConsoleLog(level) {
    const messages = {
        info: 'This is an info message',
        warn: 'This is a warning message', 
        error: 'This is an error message'
    };
    
    addConsoleMessage(level, messages[level]);
}

function clearConsole() {
    const output = document.getElementById('consoleOutput');
    if (output) {
        output.innerHTML = '';
        showToast('Info', 'Console cleared', 'info');
    }
}

function analyzeError() {
    const errorCode = document.getElementById('errorCode').value;
    if (!errorCode) {
        showToast('Warning', 'Please enter error code or stack trace', 'warning');
        return;
    }
    
    // Simulate error analysis
    const analysis = generateErrorAnalysis(errorCode);
    displayErrorAnalysis(analysis);
    addActivity('debug', 'Analyzed error code', 'info');
}

function generateErrorAnalysis(errorCode) {
    const commonErrors = [
        {
            pattern: /TypeError.*undefined/i,
            type: 'TypeError',
            description: 'Attempting to access property of undefined variable',
            suggestions: [
                'Check if variable is defined before accessing properties',
                'Use optional chaining (?.) operator',
                'Add null/undefined checks'
            ]
        },
        {
            pattern: /ReferenceError.*not defined/i,
            type: 'ReferenceError',
            description: 'Variable or function is not defined in current scope',
            suggestions: [
                'Check variable declaration and spelling',
                'Ensure proper import/export statements',
                'Verify function is defined before calling'
            ]
        },
        {
            pattern: /SyntaxError/i,
            type: 'SyntaxError',
            description: 'Invalid JavaScript syntax detected',
            suggestions: [
                'Check for missing brackets, parentheses, or semicolons',
                'Verify proper string quotation marks',
                'Use a linter to catch syntax errors'
            ]
        }
    ];
    
    const matchedError = commonErrors.find(error => error.pattern.test(errorCode));
    
    return matchedError || {
        type: 'Generic Error',
        description: 'Unable to automatically categorize this error',
        suggestions: [
            'Review the stack trace for line numbers',
            'Check browser developer tools for more details',
            'Search for similar errors online'
        ]
    };
}

function displayErrorAnalysis(analysis) {
    const container = document.getElementById('errorAnalysis');
    if (!container) return;
    
    container.innerHTML = `
        <div class="error-analysis-result">
            <h6 class="text-danger">
                <i class="fas fa-exclamation-triangle me-2"></i>
                ${analysis.type}
            </h6>
            <p class="mb-3">${analysis.description}</p>
            
            <h6 class="text-info">
                <i class="fas fa-lightbulb me-2"></i>
                Suggested Fixes:
            </h6>
            <ul class="mb-0">
                ${analysis.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
            </ul>
        </div>
    `;
}

function suggestFix() {
    const errorCode = document.getElementById('errorCode').value;
    if (!errorCode) {
        showToast('Warning', 'Please enter error code first', 'warning');
        return;
    }
    
    const analysis = generateErrorAnalysis(errorCode);
    const fixedCode = generateFixedCode(errorCode, analysis);
    
    const container = document.getElementById('errorAnalysis');
    if (container) {
        container.innerHTML += `
            <div class="error-suggestion mt-3">
                <h6><i class="fas fa-code me-2"></i>Suggested Code Fix:</h6>
                <pre class="bg-light p-2 rounded"><code>${fixedCode}</code></pre>
            </div>
        `;
    }
    
    addActivity('debug', 'Generated code fix suggestion', 'success');
}

function generateFixedCode(originalCode, analysis) {
    // Simple code fix suggestions based on error type
    if (analysis.type === 'TypeError') {
        return `// Fixed code with null checking
if (variable && variable.property) {
    // Safe to access property
    console.log(variable.property);
}

// Or use optional chaining
console.log(variable?.property);`;
    } else if (analysis.type === 'ReferenceError') {
        return `// Fixed code with proper declaration
let variableName = 'default value';

// Or check if function exists
if (typeof functionName === 'function') {
    functionName();
}`;
    } else {
        return `// Review and fix syntax errors
// Check for:
// - Missing brackets: { }
// - Missing parentheses: ( )
// - Missing semicolons: ;
// - Proper string quotes: " " or ' '`;
    }
}

function clearErrorInspector() {
    document.getElementById('errorCode').value = '';
    document.getElementById('errorAnalysis').innerHTML = `
        <div class="no-error">
            <i class="fas fa-search fa-2x text-muted mb-2"></i>
            <p>Paste error code above to analyze</p>
        </div>
    `;
}

// Network Monitoring Functions
let networkMonitoring = false;

function startNetworkMonitoring() {
    if (networkMonitoring) return;
    
    networkMonitoring = true;
    showToast('Info', 'Network monitoring started', 'info');
    
    // Simulate network requests
    const interval = setInterval(() => {
        if (!networkMonitoring) {
            clearInterval(interval);
            return;
        }
        
        // Generate mock network requests
        const mockRequests = [
            { method: 'GET', url: '/api/users', status: 200 },
            { method: 'POST', url: '/api/auth/login', status: 200 },
            { method: 'GET', url: '/api/data', status: 404 },
            { method: 'PUT', url: '/api/users/123', status: 200 }
        ];
        
        const request = mockRequests[Math.floor(Math.random() * mockRequests.length)];
        addNetworkLog(request);
        
    }, Math.random() * 3000 + 1000);
    
    addActivity('network', 'Started network monitoring', 'info');
}

function stopNetworkMonitoring() {
    networkMonitoring = false;
    showToast('Info', 'Network monitoring stopped', 'info');
    addActivity('network', 'Stopped network monitoring', 'warning');
}

function addNetworkLog(request) {
    const logContainer = document.getElementById('networkLogs');
    if (!logContainer) return;
    
    const timestamp = new Date().toLocaleTimeString();
    const statusClass = request.status >= 200 && request.status < 300 ? 'success' : 'error';
    
    const logEntry = document.createElement('div');
    logEntry.className = 'network-log-entry';
    logEntry.innerHTML = `
        <span class="text-muted">[${timestamp}]</span>
        <span class="log-method">${request.method}</span>
        <span class="log-url">${request.url}</span>
        <span class="log-status ${statusClass}">${request.status}</span>
    `;
    
    logContainer.appendChild(logEntry);
    logContainer.scrollTop = logContainer.scrollHeight;
    
    networkLogs.push({ ...request, timestamp });
    
    // Keep only last 50 logs
    if (networkLogs.length > 50) {
        networkLogs.shift();
        const firstChild = logContainer.firstChild;
        if (firstChild) firstChild.remove();
    }
}

function exportNetworkLogs() {
    const data = {
        exportedAt: new Date().toISOString(),
        totalRequests: networkLogs.length,
        logs: networkLogs
    };
    
    downloadFile('network-logs.json', JSON.stringify(data, null, 2));
    showToast('Success', 'Network logs exported', 'success');
    addActivity('export', 'Exported network logs', 'info');
}

function clearNetworkLogs() {
    networkLogs = [];
    const logContainer = document.getElementById('networkLogs');
    if (logContainer) {
        logContainer.innerHTML = '';
    }
    showToast('Info', 'Network logs cleared', 'info');
}

// Test Automation Functions
function saveAutomationScript() {
    const scriptName = document.getElementById('scriptName').value;
    const scriptType = document.getElementById('scriptType').value;
    const scriptCode = document.getElementById('automationScript').value;
    
    if (!scriptName || !scriptCode) {
        showToast('Error', 'Please enter script name and code', 'danger');
        return;
    }
    
    const script = {
        id: Date.now(),
        name: scriptName,
        type: scriptType,
        code: scriptCode,
        status: 'saved',
        createdAt: new Date().toISOString()
    };
    
    automationQueue.push(script);
    updateAutomationQueue();
    showToast('Success', 'Automation script saved', 'success');
    addActivity('automation', `Saved script: ${scriptName}`, 'success');
}

function runAutomationScript() {
    const scriptName = document.getElementById('scriptName').value;
    const scriptCode = document.getElementById('automationScript').value;
    
    if (!scriptName || !scriptCode) {
        showToast('Error', 'Please enter script name and code', 'danger');
        return;
    }
    
    showToast('Info', 'Running automation script...', 'info');
    
    // Simulate script execution
    const script = {
        id: Date.now(),
        name: scriptName,
        status: 'running',
        progress: 0
    };
    
    automationQueue.push(script);
    updateAutomationQueue();
    
    // Simulate progress
    const interval = setInterval(() => {
        script.progress += Math.random() * 20;
        
        if (script.progress >= 100) {
            script.progress = 100;
            script.status = 'completed';
            clearInterval(interval);
            showToast('Success', 'Automation script completed', 'success');
            addAutomationResult(script);
        }
        
        updateAutomationQueue();
    }, 500);
    
    addActivity('automation', `Executed script: ${scriptName}`, 'info');
}

function scheduleScript() {
    const scriptName = document.getElementById('scriptName').value;
    
    if (!scriptName) {
        showToast('Error', 'Please enter script name', 'danger');
        return;
    }
    
    const scheduleTime = prompt('Enter schedule time (e.g., "2024-01-01 10:00"):');
    if (!scheduleTime) return;
    
    showToast('Success', `Script "${scriptName}" scheduled for ${scheduleTime}`, 'success');
    addActivity('automation', `Scheduled script: ${scriptName} for ${scheduleTime}`, 'info');
}

function clearAutomationEditor() {
    document.getElementById('scriptName').value = '';
    document.getElementById('automationScript').value = '';
    document.getElementById('scriptType').value = 'selenium';
}

function updateAutomationQueue() {
    const container = document.getElementById('automationQueue');
    if (!container) return;
    
    if (automationQueue.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted">
                <i class="fas fa-robot fa-2x mb-2"></i>
                <p>No automation scripts in queue</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = automationQueue.map(script => `
        <div class="queue-item">
            <div class="queue-item-info">
                <h6>${script.name}</h6>
                <p>${script.type || 'automation'}</p>
                ${script.progress !== undefined ? `
                    <div class="progress" style="height: 4px;">
                        <div class="progress-bar" style="width: ${script.progress}%"></div>
                    </div>
                ` : ''}
            </div>
            <span class="queue-status ${script.status}">
                ${script.status.toUpperCase()}
            </span>
        </div>
    `).join('');
}

function addAutomationResult(script) {
    const container = document.getElementById('automationResults');
    if (!container) return;
    
    if (container.querySelector('.no-results')) {
        container.innerHTML = '';
    }
    
    const result = document.createElement('div');
    result.className = 'automation-result mb-2';
    result.innerHTML = `
        <div class="p-2 bg-light rounded">
            <div class="d-flex justify-content-between align-items-center">
                <div>
                    <h6 class="mb-0">${script.name}</h6>
                    <small class="text-success">Completed successfully</small>
                </div>
                <span class="badge bg-success">PASSED</span>
            </div>
        </div>
    `;
    
    container.prepend(result);
}

// Dashboard and Utility Functions
function updateDashboard() {
    updateMetrics();
    updateTestSuite();
    displayTestResults();
    updateSavedApiTests();
}

function updateMetrics() {
    const totalTests = testSuite.length + testResults.length;
    const passedTests = testSuite.filter(test => test.status === 'passed').length + 
                       testResults.filter(test => test.status === 'passed').length;
    const failedTests = totalTests - passedTests;
    const successRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0;
    
    // Update main metrics
    const elements = {
        passedTests: document.getElementById('passedTests'),
        failedTests: document.getElementById('failedTests'),
        coveragePercent: document.getElementById('coveragePercent'),
        totalTests: document.getElementById('totalTests'),
        passedTestsSidebar: document.getElementById('passedTestsSidebar'),
        failedTestsSidebar: document.getElementById('failedTestsSidebar'),
        successRate: document.getElementById('successRate')
    };
    
    if (elements.passedTests) elements.passedTests.textContent = passedTests;
    if (elements.failedTests) elements.failedTests.textContent = failedTests;
    if (elements.coveragePercent) elements.coveragePercent.textContent = successRate + '%';
    if (elements.totalTests) elements.totalTests.textContent = totalTests;
    if (elements.passedTestsSidebar) elements.passedTestsSidebar.textContent = passedTests;
    if (elements.failedTestsSidebar) elements.failedTestsSidebar.textContent = failedTests;
    if (elements.successRate) elements.successRate.textContent = successRate + '%';
    
    // Update test status badge
    const testStatus = document.getElementById('testStatus');
    if (testStatus) {
        if (failedTests === 0) {
            testStatus.innerHTML = '<i class="fas fa-check-circle me-1"></i>All Tests Passing';
            testStatus.className = 'badge bg-success';
        } else {
            testStatus.innerHTML = `<i class="fas fa-exclamation-triangle me-1"></i>${failedTests} Tests Failing`;
            testStatus.className = 'badge bg-danger';
        }
    }
    
    // Update charts
    if (testSummaryChart) {
        testSummaryChart.data.datasets[0].data = [passedTests, failedTests, 5]; // 5 skipped
        testSummaryChart.update();
    }
}

function updateTestSuite() {
    const container = document.getElementById('testSuiteList');
    if (!container) return;
    
    if (testSuite.length === 0) {
        container.innerHTML = `
            <div class="text-center text-muted">
                <i class="fas fa-vial fa-2x mb-2"></i>
                <p>No tests in suite</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = testSuite.map(test => `
        <div class="test-suite-item">
            <div class="suite-item-info">
                <div class="test-icon">
                    <i class="fas fa-${test.status === 'passed' ? 'check text-success' : test.status === 'failed' ? 'times text-danger' : 'clock text-warning'}"></i>
                </div>
                <div>
                    <h6 class="mb-0">${test.name}</h6>
                    <small class="text-muted">${test.function} - ${test.duration || 'Pending'}</small>
                </div>
            </div>
            <div class="suite-item-actions">
                <button class="btn btn-sm btn-outline-primary" onclick="runTestById(${test.id})">
                    <i class="fas fa-play"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteTest(${test.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function displayTestResults() {
    const container = document.getElementById('unitTestResults');
    if (!container) return;
    
    if (testResults.length === 0) {
        container.innerHTML = `
            <div class="no-tests">
                <i class="fas fa-vial fa-3x text-muted mb-3"></i>
                <p>No tests executed yet</p>
                <button class="btn btn-primary btn-sm" onclick="loadSampleTests()">
                    Load Sample Tests
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = testResults.map(test => `
        <div class="test-result-item ${test.status}">
            <div class="test-result-header">
                <span class="test-result-name">${test.name}</span>
                <span class="test-result-status ${test.status}">${test.status.toUpperCase()}</span>
            </div>
            <div class="test-result-details">
                <small>${test.details} - Duration: ${test.duration}</small>
            </div>
        </div>
    `).join('');
}

function runTestById(testId) {
    const test = testSuite.find(t => t.id === testId);
    if (!test) return;
    
    const startTime = performance.now();
    
    try {
        eval(test.code);
        const endTime = performance.now();
        const duration = Math.round(endTime - startTime);
        
        test.status = 'passed';
        test.duration = `${duration}ms`;
        showToast('Success', `Test "${test.name}" passed`, 'success');
    } catch (error) {
        const endTime = performance.now();
        const duration = Math.round(endTime - startTime);
        
        test.status = 'failed';
        test.duration = `${duration}ms`;
        test.error = error.message;
        showToast('Error', `Test "${test.name}" failed: ${error.message}`, 'danger');
    }
    
    updateTestSuite();
    updateMetrics();
    addActivity('test', `Executed test: ${test.name}`, test.status === 'passed' ? 'success' : 'danger');
}

function deleteTest(testId) {
    if (confirm('Delete this test?')) {
        testSuite = testSuite.filter(test => test.id !== testId);
        updateTestSuite();
        updateMetrics();
        showToast('Info', 'Test deleted', 'info');
        addActivity('test', 'Deleted test', 'warning');
    }
}

// Quick Tools Functions
function runQuickTest() {
    showToast('Info', 'Running quick test...', 'info');
    
    // Simulate quick test
    setTimeout(() => {
        const passed = Math.random() > 0.3;
        showToast(passed ? 'Success' : 'Error', 
                 passed ? 'Quick test passed' : 'Quick test failed', 
                 passed ? 'success' : 'danger');
        addActivity('test', 'Executed quick test', passed ? 'success' : 'danger');
    }, 1000);
}

function checkCodeQuality() {
    showToast('Info', 'Analyzing code quality...', 'info');
    
    setTimeout(() => {
        const issues = Math.floor(Math.random() * 5);
        showToast('Info', `Code quality check completed - ${issues} issues found`, 'info');
        addActivity('quality', `Code quality check - ${issues} issues found`, issues > 2 ? 'warning' : 'success');
    }, 1500);
}

function generateTestData() {
    const testData = {
        users: Array.from({length: 10}, (_, i) => ({
            id: i + 1,
            name: `User ${i + 1}`,
            email: `user${i + 1}@example.com`,
            active: Math.random() > 0.2
        })),
        products: Array.from({length: 5}, (_, i) => ({
            id: i + 1,
            name: `Product ${i + 1}`,
            price: Math.floor(Math.random() * 100) + 10,
            category: ['Electronics', 'Clothing', 'Books', 'Home', 'Sports'][i]
        }))
    };
    
    downloadFile('test-data.json', JSON.stringify(testData, null, 2));
    showToast('Success', 'Test data generated and downloaded', 'success');
    addActivity('data', 'Generated test data', 'success');
}

function validateForms() {
    showToast('Info', 'Validating forms...', 'info');
    
    // Check all forms on the page
    const forms = document.querySelectorAll('form');
    let validForms = 0;
    let totalForms = forms.length;
    
    forms.forEach(form => {
        if (form.checkValidity()) {
            validForms++;
        }
    });
    
    showToast('Info', `Form validation: ${validForms}/${totalForms} forms valid`, validForms === totalForms ? 'success' : 'warning');
    addActivity('validation', `Validated ${totalForms} forms`, validForms === totalForms ? 'success' : 'warning');
}

function checkAccessibility() {
    showToast('Info', 'Checking accessibility...', 'info');
    
    setTimeout(() => {
        const issues = Math.floor(Math.random() * 3);
        const severity = issues === 0 ? 'success' : issues === 1 ? 'warning' : 'danger';
        showToast('Info', `Accessibility check: ${issues} issues found`, severity);
        addActivity('accessibility', `Accessibility check - ${issues} issues`, severity);
    }, 2000);
}

// Activity and Notification Functions
function addActivity(type, message, level) {
    const activity = {
        id: Date.now(),
        type: type,
        message: message,
        level: level,
        timestamp: new Date().toLocaleTimeString()
    };
    
    // Add to beginning of array
    if (!window.recentActivities) {
        window.recentActivities = [];
    }
    window.recentActivities.unshift(activity);
    
    // Keep only last 20 activities
    if (window.recentActivities.length > 20) {
        window.recentActivities = window.recentActivities.slice(0, 20);
    }
    
    updateRecentActivity();
}

function updateRecentActivity() {
    const container = document.getElementById('recentActivity');
    if (!container || !window.recentActivities) return;
    
    container.innerHTML = window.recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-icon bg-${activity.level}">
                <i class="fas fa-${getActivityIcon(activity.type)}"></i>
            </div>
            <div class="activity-info">
                <h6>${activity.message}</h6>
                <p>${activity.timestamp}</p>
            </div>
        </div>
    `).join('');
}

function getActivityIcon(type) {
    const icons = {
        test: 'vial',
        api: 'network-wired',
        performance: 'tachometer-alt',
        debug: 'bug',
        automation: 'robot',
        export: 'download',
        navigation: 'compass',
        quality: 'search',
        data: 'database',
        validation: 'check-square',
        accessibility: 'universal-access',
        network: 'wifi',
        report: 'file-alt'
    };
    return icons[type] || 'info-circle';
}

function addSampleActivities() {
    const sampleActivities = [
        { type: 'test', message: 'Unit test suite completed', level: 'success' },
        { type: 'api', message: 'API integration test passed', level: 'success' },
        { type: 'performance', message: 'Performance benchmark started', level: 'info' },
        { type: 'debug', message: 'Error analysis completed', level: 'warning' },
        { type: 'automation', message: 'Automation script executed', level: 'success' }
    ];
    
    sampleActivities.forEach((activity, index) => {
        setTimeout(() => {
            addActivity(activity.type, activity.message, activity.level);
        }, index * 500);
    });
}

function showToast(title, message, type) {
    const toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) return;
    
    const toastId = 'toast-' + Date.now();
    const bgClass = type === 'success' ? 'bg-success' : 
                   type === 'danger' ? 'bg-danger' : 
                   type === 'warning' ? 'bg-warning' : 'bg-info';
    
    const toastHTML = `
        <div id="${toastId}" class="toast" role="alert">
            <div class="toast-header ${bgClass} text-white">
                <i class="fas fa-${type === 'success' ? 'check-circle' : 
                                  type === 'danger' ? 'exclamation-triangle' : 
                                  type === 'warning' ? 'exclamation' : 'info-circle'} me-2"></i>
                <strong class="me-auto">${title}</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    // Remove toast element after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// Global Test Running Functions
function runAllTests() {
    showToast('Info', 'Running all tests across all modules...', 'info');
    
    // Simulate running tests from all modules
    let totalTests = 0;
    let passedTests = 0;
    
    // Unit tests
    totalTests += testSuite.length;
    passedTests += testSuite.filter(test => test.status === 'passed').length;
    
    // Integration tests (simulated)
    totalTests += 15;
    passedTests += 13;
    
    // Performance tests (simulated)
    totalTests += 8;
    passedTests += 7;
    
    // Automation tests
    totalTests += automationQueue.filter(script => script.status === 'completed').length;
    passedTests += automationQueue.filter(script => script.status === 'completed').length;
    
    setTimeout(() => {
        const failedTests = totalTests - passedTests;
        const successRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0;
        
        showToast('Success', 
                 `All tests completed: ${passedTests}/${totalTests} passed (${successRate}%)`, 
                 failedTests === 0 ? 'success' : 'warning');
        
        // Update global metrics
        document.getElementById('totalTests').textContent = totalTests;
        document.getElementById('passedTestsSidebar').textContent = passedTests;
        document.getElementById('failedTestsSidebar').textContent = failedTests;
        document.getElementById('successRate').textContent = successRate + '%';
        
        addActivity('test', `Global test run: ${passedTests}/${totalTests} passed`, failedTests === 0 ? 'success' : 'warning');
    }, 2000);
}

// Performance Monitoring
function startPerformanceMonitoring() {
    // Monitor real performance metrics
    if (window.performance && window.performance.memory) {
        setInterval(() => {
            const memory = window.performance.memory;
            performanceMetrics.memoryUsage = Math.round(memory.usedJSHeapSize / 1024 / 1024);
            updatePerformanceDisplay();
        }, 5000);
    }
    
    // Monitor page load time
    window.addEventListener('load', () => {
        const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
        performanceMetrics.loadTime = (loadTime / 1000).toFixed(1);
        updatePerformanceDisplay();
    });
}

// Utility Functions
function downloadFile(filename, content) {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

// Error Handling
window.addEventListener('error', function(event) {
    addConsoleMessage('error', `Global Error: ${event.error.message} at ${event.filename}:${event.lineno}`);
    addActivity('debug', 'Global error caught', 'danger');
});

window.addEventListener('unhandledrejection', function(event) {
    addConsoleMessage('error', `Unhandled Promise Rejection: ${event.reason}`);
    addActivity('debug', 'Unhandled promise rejection', 'danger');
});

// Initialize tooltips and other Bootstrap components
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    // Initialize Bootstrap popovers
    const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
    popoverTriggerList.map(function (popoverTriggerEl) {
        return new bootstrap.Popover(popoverTriggerEl);
    });
});

// Export functions for global access
window.TestProSuite = {
    showSection,
    createTest,
    runSingleTest,
    runAllTests,
    sendApiRequest,
    startPerformanceTest,
    executeConsoleCommand,
    saveAutomationScript,
    runAutomationScript
};