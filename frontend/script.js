class MicroservicesTester {
    constructor() {
        this.isRunning = false;
        this.currentCall = 0;
        this.totalCalls = 0;
        this.stats = {
            total: 0,
            successful: 0,
            failed: 0,
            fallback: 0
        };
        
        this.initializeEventListeners();
        this.updateUI();
    }

    initializeEventListeners() {
        // Button event listeners
        document.getElementById('start-calls').addEventListener('click', () => this.startCalls());
        document.getElementById('stop-calls').addEventListener('click', () => this.stopCalls());
        document.getElementById('clear-results').addEventListener('click', () => this.clearResults());
        
        // Form validation
        document.getElementById('call-count').addEventListener('input', this.validateForm);
        document.getElementById('delay').addEventListener('input', this.validateForm);
    }

    validateForm() {
        const callCount = parseInt(document.getElementById('call-count').value);
        const delay = parseInt(document.getElementById('delay').value);
        const startButton = document.getElementById('start-calls');
        
        startButton.disabled = callCount < 1 || callCount > 50 || delay < 100;
    }

    async startCalls() {
        const serviceType = document.querySelector('input[name="service"]:checked').value;
        const callCount = parseInt(document.getElementById('call-count').value);
        const delay = parseInt(document.getElementById('delay').value);

        if (callCount < 1 || callCount > 50) {
            this.showError('Please enter a valid number of calls (1-50)');
            return;
        }

        this.isRunning = true;
        this.currentCall = 0;
        this.totalCalls = callCount;
        this.resetStats();
        this.updateButtonStates();
        this.clearEmptyState();

        const serviceUrl = serviceType === 'primary' 
            ? 'http://localhost:9001/primary/data'
            : 'http://localhost:9002/data';

        for (let i = 0; i < callCount && this.isRunning; i++) {
            this.currentCall = i + 1;
            this.updateProgress();
            
            try {
                await this.makeApiCall(serviceUrl, serviceType, i + 1);
            } catch (error) {
                this.addResponseItem({
                    status: 'error',
                    content: `Network error: ${error.message}`,
                    url: serviceUrl,
                    callNumber: i + 1,
                    timestamp: new Date()
                });
                this.stats.failed++;
            }
            
            this.updateStats();
            
            if (i < callCount - 1 && this.isRunning) {
                await this.delay(delay);
            }
        }

        this.isRunning = false;
        this.updateButtonStates();
        this.updateProgress(100);
        
        if (this.currentCall === callCount) {
            this.showCompletionMessage();
        }
    }

    async makeApiCall(url, serviceType, callNumber) {
        const startTime = Date.now();
        
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'text/plain',
                    'Cache-Control': 'no-cache'
                }
            });

            const endTime = Date.now();
            const responseTime = endTime - startTime;
            const responseText = await response.text();

            if (response.ok) {
                const isFallback = responseText.includes('Backup Service') || responseText.includes('Fallback');
                const status = isFallback ? 'fallback' : 'success';
                
                this.addResponseItem({
                    status: status,
                    content: responseText,
                    url: url,
                    callNumber: callNumber,
                    timestamp: new Date(),
                    responseTime: responseTime,
                    httpStatus: response.status
                });

                if (isFallback) {
                    this.stats.fallback++;
                } else {
                    this.stats.successful++;
                }
            } else {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

        } catch (error) {
            this.addResponseItem({
                status: 'error',
                content: error.message,
                url: url,
                callNumber: callNumber,
                timestamp: new Date(),
                httpStatus: 'Error'
            });
            this.stats.failed++;
        }

        this.stats.total++;
    }

    addResponseItem(data) {
        const container = document.getElementById('results-container');
        const item = document.createElement('div');
        item.className = `response-item ${data.status}`;
        
        const statusIcon = this.getStatusIcon(data.status);
        const statusText = this.getStatusText(data.status);
        
        item.innerHTML = `
            <div class="response-header">
                <div class="response-status">
                    <i class="${statusIcon}"></i>
                    Call #${data.callNumber} - ${statusText}
                </div>
                <div class="response-timestamp">
                    ${data.timestamp.toLocaleTimeString()}.${data.timestamp.getMilliseconds().toString().padStart(3, '0')}
                    ${data.responseTime ? `(${data.responseTime}ms)` : ''}
                </div>
            </div>
            <div class="response-content">${this.escapeHtml(data.content)}</div>
            <div class="response-url">
                ${data.httpStatus ? `HTTP ${data.httpStatus} • ` : ''}${data.url}
            </div>
        `;
        
        container.appendChild(item);
        
        // Auto-scroll to bottom
        container.scrollTop = container.scrollHeight;
        
        // Limit to last 50 items for performance
        while (container.children.length > 50) {
            container.removeChild(container.firstChild);
        }
    }

    getStatusIcon(status) {
        switch (status) {
            case 'success': return 'fas fa-check-circle';
            case 'fallback': return 'fas fa-shield-alt';
            case 'error': return 'fas fa-times-circle';
            default: return 'fas fa-question-circle';
        }
    }

    getStatusText(status) {
        switch (status) {
            case 'success': return 'Success (Primary)';
            case 'fallback': return 'Success (Fallback)';
            case 'error': return 'Failed';
            default: return 'Unknown';
        }
    }

    stopCalls() {
        this.isRunning = false;
        this.updateButtonStates();
        this.addSystemMessage('Calls stopped by user', 'warning');
    }

    clearResults() {
        const container = document.getElementById('results-container');
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-rocket"></i>
                <p>Click "Start Calls" to begin testing the microservices</p>
            </div>
        `;
        
        this.resetStats();
        this.updateStats();
        this.updateProgress(0);
    }

    clearEmptyState() {
        const container = document.getElementById('results-container');
        if (container.querySelector('.empty-state')) {
            container.innerHTML = '';
        }
    }

    addSystemMessage(message, type = 'info') {
        this.addResponseItem({
            status: type,
            content: message,
            url: 'System Message',
            callNumber: '•',
            timestamp: new Date()
        });
    }

    resetStats() {
        this.stats = { total: 0, successful: 0, failed: 0, fallback: 0 };
    }

    updateStats() {
        document.getElementById('total-calls').textContent = this.stats.total;
        document.getElementById('successful-calls').textContent = this.stats.successful;
        document.getElementById('failed-calls').textContent = this.stats.failed;
        document.getElementById('fallback-calls').textContent = this.stats.fallback;
    }

    updateProgress(percentage = null) {
        if (percentage === null) {
            percentage = this.totalCalls > 0 ? (this.currentCall / this.totalCalls) * 100 : 0;
        }
        
        const progressBar = document.getElementById('progress-bar');
        progressBar.style.width = `${percentage}%`;
    }

    updateButtonStates() {
        const startButton = document.getElementById('start-calls');
        const stopButton = document.getElementById('stop-calls');
        
        startButton.disabled = this.isRunning;
        stopButton.disabled = !this.isRunning;
        
        if (this.isRunning) {
            startButton.innerHTML = '<div class="loading"></div> Running...';
        } else {
            startButton.innerHTML = '<i class="fas fa-play"></i> Start Calls';
        }
    }

    updateUI() {
        this.updateStats();
        this.updateButtonStates();
        this.updateProgress(0);
    }

    showCompletionMessage() {
        const successRate = this.stats.total > 0 ? 
            ((this.stats.successful + this.stats.fallback) / this.stats.total * 100).toFixed(1) : 0;
        
        this.addSystemMessage(
            `✅ Completed ${this.stats.total} calls with ${successRate}% success rate 
            (${this.stats.successful} primary, ${this.stats.fallback} fallback, ${this.stats.failed} failed)`, 
            'success'
        );
    }

    showError(message) {
        this.addSystemMessage(`❌ Error: ${message}`, 'error');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Service Status Checker
class ServiceStatusChecker {
    constructor() {
        this.checkInterval = null;
        this.services = [
            { name: 'Primary Service', url: 'http://localhost:9001/primary/data', status: 'unknown' },
            { name: 'Client Service', url: 'http://localhost:9002/data', status: 'unknown' }
        ];
    }

    async checkServiceStatus(service) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 3000);
            
            const response = await fetch(service.url, {
                method: 'HEAD',
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            return response.ok ? 'online' : 'error';
        } catch (error) {
            return 'offline';
        }
    }

    async checkAllServices() {
        for (const service of this.services) {
            service.status = await this.checkServiceStatus(service);
        }
        this.updateServiceIndicators();
    }

    updateServiceIndicators() {
        // You can extend this to show service status indicators in the UI
        console.log('Service Status:', this.services);
    }

    startMonitoring() {
        this.checkAllServices();
        this.checkInterval = setInterval(() => this.checkAllServices(), 10000);
    }

    stopMonitoring() {
        if (this.checkInterval) {
            clearInterval(this.checkInterval);
            this.checkInterval = null;
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.microservicesTester = new MicroservicesTester();
    window.serviceStatusChecker = new ServiceStatusChecker();
    
    // Start service monitoring
    window.serviceStatusChecker.startMonitoring();
    
    console.log('🚀 Microservices Failover Demo initialized!');
    console.log('📍 Make sure both services are running:');
    console.log('   • Primary Service: http://localhost:9001');
    console.log('   • Client Service: http://localhost:9002');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.serviceStatusChecker) {
        window.serviceStatusChecker.stopMonitoring();
    }
});
