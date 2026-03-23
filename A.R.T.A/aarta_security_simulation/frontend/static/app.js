// AARTA Security Simulation Frontend JavaScript

class AARTASimulator {
    constructor() {
        this.selectedInfrastructure = null;
        this.simulationResults = null;
        this.currentStep = 'selection';
        this.init();
    }

    init() {
        this.loadInfrastructureTemplates();
        this.setupEventListeners();
        this.addLogEntry('[SYSTEM] AARTA Security Simulation initialized');
    }

    setupEventListeners() {
        document.getElementById('run-simulation-btn').addEventListener('click', () => this.runSimulation());
        document.getElementById('download-report-btn').addEventListener('click', () => this.downloadReport());
        document.getElementById('new-simulation-btn').addEventListener('click', () => this.resetSimulation());
    }

    async loadInfrastructureTemplates() {
        try {
            const response = await fetch('/api/infrastructure-templates');
            const data = await response.json();
            this.renderInfrastructureCards(data.templates);
        } catch (error) {
            console.error('Error loading infrastructure templates:', error);
            this.addLogEntry('[ERROR] Failed to load infrastructure templates', 'error');
        }
    }

    renderInfrastructureCards(templates) {
        const grid = document.getElementById('infrastructure-grid');
        grid.innerHTML = '';

        templates.forEach(template => {
            const card = document.createElement('div');
            card.className = 'infrastructure-card glass-card p-4 border border-gray-700';
            card.innerHTML = `
                <div class="text-center">
                    <div class="w-12 h-12 mx-auto mb-3 bg-blue-600 rounded-lg flex items-center justify-center">
                        <i class="fas ${this.getInfrastructureIcon(template.type)} text-white"></i>
                    </div>
                    <h4 class="font-semibold text-sm mb-2">${template.name}</h4>
                    <p class="text-xs text-gray-400">${template.description}</p>
                </div>
            `;

            card.addEventListener('click', () => this.selectInfrastructure(template, card));
            grid.appendChild(card);
        });
    }

    getInfrastructureIcon(type) {
        const icons = {
            'enterprise_wifi': 'fa-wifi',
            'saas_web_app': 'fa-cloud',
            'microservices_api': 'fa-project-diagram',
            'ecommerce_legacy': 'fa-shopping-cart'
        };
        return icons[type] || 'fa-server';
    }

    selectInfrastructure(template, cardElement) {
        // Remove previous selection
        document.querySelectorAll('.infrastructure-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Add selection to clicked card
        cardElement.classList.add('selected');

        this.selectedInfrastructure = template;
        document.getElementById('run-simulation-btn').disabled = false;

        this.addLogEntry(`[INFO] Selected infrastructure: ${template.name}`);
    }

    async runSimulation() {
        if (!this.selectedInfrastructure) {
            this.addLogEntry('[ERROR] No infrastructure selected', 'error');
            return;
        }

        this.showLoading();
        this.addLogEntry('[INFO] Starting security simulation...');

        try {
            // Step 1: Select infrastructure
            await this.selectInfrastructureAPI();

            // Step 2: Analyze vulnerabilities
            this.updateProgress(25);
            this.addLogEntry('[INFO] Analyzing infrastructure for vulnerabilities...');
            const analysisResult = await this.analyzeInfrastructure();

            // Step 3: Generate attack paths
            this.updateProgress(50);
            this.addLogEntry('[INFO] Generating attack paths...');
            const attackPathsResult = await this.generateAttackPaths();

            // Step 4: Generate mitigation strategies
            this.updateProgress(75);
            this.addLogEntry('[INFO] Generating mitigation strategies...');
            const mitigationResult = await this.generateMitigationStrategies();

            // Step 5: Complete simulation
            this.updateProgress(100);
            this.addLogEntry('[INFO] Simulation completed successfully');

            // Run full simulation to get complete results
            const fullResults = await this.runFullSimulation();
            this.displayResults(fullResults);

        } catch (error) {
            console.error('Simulation error:', error);
            this.addLogEntry('[ERROR] Simulation failed: ' + error.message, 'error');
            this.hideLoading();
        }
    }

    async selectInfrastructureAPI() {
        const response = await fetch('/api/select-infrastructure', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.selectedInfrastructure)
        });
        return await response.json();
    }

    async analyzeInfrastructure() {
        const response = await fetch('/api/analyze-infrastructure', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.selectedInfrastructure)
        });
        return await response.json();
    }

    async generateAttackPaths() {
        const response = await fetch('/api/generate-attack-paths', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.selectedInfrastructure)
        });
        return await response.json();
    }

    async generateMitigationStrategies() {
        const response = await fetch('/api/generate-mitigation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.selectedInfrastructure)
        });
        return await response.json();
    }

    async runFullSimulation() {
        const response = await fetch('/api/run-simulation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.selectedInfrastructure)
        });
        return await response.json();
    }

    showLoading() {
        document.getElementById('infrastructure-selection').classList.add('hidden');
        document.getElementById('loading-section').classList.remove('hidden');
        document.getElementById('results-dashboard').classList.add('hidden');
        this.updateProgress(0);
    }

    hideLoading() {
        document.getElementById('loading-section').classList.add('hidden');
        document.getElementById('results-dashboard').classList.remove('hidden');
    }

    updateProgress(percentage) {
        document.getElementById('progress-bar').style.width = percentage + '%';
    }

    displayResults(results) {
        this.simulationResults = results;
        this.hideLoading();

        // Update risk score
        this.updateRiskScore(results.risk_score);

        // Update stats
        document.getElementById('vulnerability-count').textContent = results.vulnerabilities.length;
        document.getElementById('attack-path-count').textContent = results.attack_paths.length;
        document.getElementById('mitigation-count').textContent = results.mitigation_strategies.length;

        // Display vulnerabilities
        this.displayVulnerabilities(results.vulnerabilities);

        // Display attack paths
        this.displayAttackPaths(results.attack_paths);

        // Display mitigation strategies
        this.displayMitigationStrategies(results.mitigation_strategies);

        // Display attack vectors
        this.displayAttackVectors(results.attack_paths);

        this.addLogEntry('[SUCCESS] Results displayed successfully');
    }

    updateRiskScore(score) {
        document.getElementById('risk-score-value').textContent = score;
        
        let riskLevel = 'Low Risk';
        let color = '#16a34a';
        
        if (score >= 70) {
            riskLevel = 'High Risk';
            color = '#dc2626';
        } else if (score >= 40) {
            riskLevel = 'Medium Risk';
            color = '#f59e0b';
        }

        document.getElementById('risk-level').textContent = riskLevel;
        document.getElementById('risk-level').style.color = color;

        // Update needle position (0-100 score maps to 0-180 degrees)
        const needle = document.getElementById('risk-needle');
        const rotation = (score / 100) * 180 - 90; // -90 to 90 degrees
        needle.style.transform = `rotate(${rotation}deg)`;
    }

    displayVulnerabilities(vulnerabilities) {
        const container = document.getElementById('vulnerabilities-list');
        container.innerHTML = '';

        vulnerabilities.forEach(vuln => {
            const card = document.createElement('div');
            card.className = 'bg-gray-800 rounded-lg p-3 border-l-4 border-' + this.getSeverityColor(vuln.severity);
            card.innerHTML = `
                <div class="flex justify-between items-start">
                    <div>
                        <h5 class="font-semibold text-sm">${vuln.name}</h5>
                        <p class="text-xs text-gray-400 mt-1">${vuln.description}</p>
                    </div>
                    <div class="text-right">
                        <div class="text-xs font-semibold severity-${vuln.severity.toLowerCase()}">${vuln.severity}</div>
                        <div class="text-xs text-gray-400">CVSS: ${vuln.cvss_score}</div>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    displayAttackPaths(attackPaths) {
        const container = document.getElementById('attack-paths-list');
        container.innerHTML = '';

        attackPaths.forEach(path => {
            const card = document.createElement('div');
            card.className = 'bg-gray-800 rounded-lg p-3';
            card.innerHTML = `
                <div class="flex justify-between items-start mb-2">
                    <h5 class="font-semibold text-sm">${path.name}</h5>
                    <div class="text-xs">
                        <span class="text-orange-400">${path.likelihood}</span> / <span class="text-red-400">${path.impact}</span>
                    </div>
                </div>
                <p class="text-xs text-gray-400 mb-2">${path.description}</p>
                <div class="text-xs">
                    <div class="text-gray-500 mb-1">Attack Steps:</div>
                    <ol class="list-decimal list-inside space-y-1">
                        ${path.steps.map(step => `<li class="text-gray-300">${step}</li>`).join('')}
                    </ol>
                </div>
            `;
            container.appendChild(card);
        });
    }

    displayMitigationStrategies(strategies) {
        const container = document.getElementById('mitigation-list');
        container.innerHTML = '';

        strategies.forEach(strategy => {
            const card = document.createElement('div');
            card.className = 'bg-gray-800 rounded-lg p-3';
            card.innerHTML = `
                <div class="flex justify-between items-start mb-2">
                    <h5 class="font-semibold text-sm">${strategy.strategy}</h5>
                    <div class="text-xs">
                        <span class="priority-${strategy.priority.toLowerCase()}">${strategy.priority}</span>
                    </div>
                </div>
                <div class="flex justify-between items-center text-xs text-gray-400">
                    <span><i class="fas fa-clock mr-1"></i>${strategy.implementation_time}</span>
                    <span class="text-blue-400">ID: ${strategy.id}</span>
                </div>
            `;
            container.appendChild(card);
        });
    }

    displayAttackVectors(attackPaths) {
        const container = document.getElementById('attack-vectors');
        container.innerHTML = '';

        const vectorIcons = {
            'SQL Injection': 'fa-database',
            'Wi-Fi': 'fa-wifi',
            'JWT': 'fa-key',
            'Payment': 'fa-credit-card',
            'XSS': 'fa-code',
            'Default': 'fa-bug'
        };

        attackPaths.slice(0, 4).forEach((path, index) => {
            const vector = document.createElement('div');
            vector.className = 'text-center attack-vector-icon';
            
            const iconClass = vectorIcons[path.name.includes('SQL') ? 'SQL Injection' : 
                              path.name.includes('Wi-Fi') ? 'Wi-Fi' :
                              path.name.includes('JWT') ? 'JWT' :
                              path.name.includes('Payment') ? 'Payment' :
                              path.name.includes('XSS') ? 'XSS' : 'Default'];
            
            vector.innerHTML = `
                <div class="w-12 h-12 mx-auto mb-2 bg-red-600 rounded-lg flex items-center justify-center">
                    <i class="fas ${iconClass} text-white"></i>
                </div>
                <div class="text-xs text-gray-400">${path.name.split(' ')[0]}</div>
            `;
            container.appendChild(vector);
        });
    }

    getSeverityColor(severity) {
        const colors = {
            'Critical': 'red-600',
            'High': 'orange-600',
            'Medium': 'blue-600',
            'Low': 'green-600'
        };
        return colors[severity] || 'gray-600';
    }

    addLogEntry(message, type = 'info') {
        const log = document.getElementById('activity-log');
        const entry = document.createElement('div');
        const timestamp = new Date().toLocaleTimeString();
        
        let colorClass = 'text-green-400';
        if (type === 'error') colorClass = 'text-red-400';
        else if (type === 'warning') colorClass = 'text-yellow-400';
        else if (type === 'info') colorClass = 'text-blue-400';
        
        entry.className = `log-entry ${colorClass}`;
        entry.textContent = `[${timestamp}] ${message}`;
        
        log.appendChild(entry);
        log.scrollTop = log.scrollHeight;
    }

    downloadReport() {
        if (!this.simulationResults) {
            this.addLogEntry('[ERROR] No simulation results to export', 'error');
            return;
        }

        const report = this.generateReport();
        const blob = new Blob([report], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AARTA_Security_Report_${this.selectedInfrastructure.type}_${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.addLogEntry('[INFO] Security report downloaded successfully');
    }

    generateReport() {
        const results = this.simulationResults;
        let report = `AARTA SECURITY SIMULATION REPORT\n`;
        report += `Generated: ${new Date().toLocaleString()}\n`;
        report += `Infrastructure: ${results.infrastructure.name}\n`;
        report += `Risk Score: ${results.risk_score}/100\n\n`;

        report += `EXECUTIVE SUMMARY\n`;
        report += `==================\n`;
        report += `The security simulation identified ${results.vulnerabilities.length} vulnerabilities, `;
        report += `${results.attack_paths.length} potential attack paths, and `;
        report += `${results.mitigation_strategies.length} mitigation strategies.\n\n`;

        report += `IDENTIFIED VULNERABILITIES\n`;
        report += `========================\n`;
        results.vulnerabilities.forEach(vuln => {
            report += `• ${vuln.name} (${vuln.severity}, CVSS: ${vuln.cvss_score})\n`;
            report += `  ${vuln.description}\n\n`;
        });

        report += `ATTACK PATHS\n`;
        report += `===========\n`;
        results.attack_paths.forEach(path => {
            report += `• ${path.name} (${path.likelihood} likelihood, ${path.impact} impact)\n`;
            report += `  ${path.description}\n`;
            path.steps.forEach((step, i) => {
                report += `    ${i + 1}. ${step}\n`;
            });
            report += `\n`;
        });

        report += `MITIGATION STRATEGIES\n`;
        report += `====================\n`;
        results.mitigation_strategies.forEach(strategy => {
            report += `• ${strategy.strategy} (${strategy.priority} priority)\n`;
            report += `  Implementation time: ${strategy.implementation_time}\n\n`;
        });

        return report;
    }

    resetSimulation() {
        this.selectedInfrastructure = null;
        this.simulationResults = null;
        
        document.getElementById('infrastructure-selection').classList.remove('hidden');
        document.getElementById('loading-section').classList.add('hidden');
        document.getElementById('results-dashboard').classList.add('hidden');
        document.getElementById('run-simulation-btn').disabled = true;
        
        document.querySelectorAll('.infrastructure-card').forEach(card => {
            card.classList.remove('selected');
        });

        // Clear logs
        document.getElementById('activity-log').innerHTML = '<div class="log-entry text-green-400">[SYSTEM] AARTA Security Simulation initialized</div>';
        
        this.addLogEntry('[INFO] Simulation reset - ready for new analysis');
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AARTASimulator();
});
