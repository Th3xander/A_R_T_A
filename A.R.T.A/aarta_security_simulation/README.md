# AARTA Security Simulation Platform

A sophisticated cybersecurity simulation application built with FastAPI backend and modern frontend, designed to demonstrate infrastructure vulnerability analysis, attack path generation, and mitigation strategies.

## Features

- **Infrastructure Selection**: Choose from various infrastructure templates (Enterprise Wi-Fi, SaaS Web App, Microservices, E-commerce)
- **Vulnerability Analysis**: Automated identification of security vulnerabilities with CVSS scoring
- **Attack Path Generation**: Visual representation of potential attack vectors and progression
- **Mitigation Strategies**: Prioritized recommendations for security improvements
- **Risk Assessment**: Comprehensive risk scoring with visual gauges
- **Report Generation**: Downloadable security assessment reports
- **Real-time Activity Logging**: Terminal-style activity monitoring

## Project Structure

```
aarta_security_simulation/
├── backend/
│   ├── main.py              # FastAPI application with all endpoints
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── templates/
│   │   └── index.html      # Main frontend application
│   └── static/
│       └── app.js          # Frontend JavaScript logic
└── README.md               # This file
```

## Installation and Setup

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd aarta_security_simulation/backend
   ```

2. Create a virtual environment (recommended):
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   
   **Windows:**
   ```bash
   venv\Scripts\activate
   ```
   
   **Mac/Linux:**
   ```bash
   source venv/bin/activate
   ```

4. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

### Running the Application

1. Start the FastAPI backend server:
   ```bash
   cd aarta_security_simulation/backend
   python main.py
   ```

2. Open your web browser and navigate to:
   ```
   http://localhost:8000
   ```

The application will load with the AARTA Security Simulation interface.

## API Endpoints

The FastAPI backend provides the following endpoints:

- `GET /` - Serve the main frontend page
- `GET /api/infrastructure-templates` - Get available infrastructure templates
- `POST /api/select-infrastructure` - Select infrastructure for simulation
- `POST /api/analyze-infrastructure` - Analyze infrastructure vulnerabilities
- `POST /api/generate-attack-paths` - Generate attack patterns and paths
- `POST /api/generate-mitigation` - Generate mitigation strategies
- `POST /api/run-simulation` - Run complete security simulation
- `GET /api/simulation-status/{session_id}` - Get simulation status
- `GET /api/health` - Health check endpoint

## Usage Guide

1. **Select Infrastructure**: Choose from the available infrastructure templates
2. **Run Simulation**: Click "RUN SIMULATION" to start the security analysis
3. **View Results**: The system will display:
   - Risk score with visual gauge
   - Identified vulnerabilities with severity levels
   - Attack paths with step-by-step progression
   - Mitigation strategies with priority levels
   - Real-time activity log
4. **Download Report**: Generate and download a comprehensive security report
5. **Start New Simulation**: Reset and run another analysis

## Infrastructure Templates

### Enterprise Wi-Fi Network
- **Vulnerabilities**: Weak WPA2 encryption, rogue access points, weak password policies
- **Attack Paths**: Wi-Fi password cracking, KRACK attacks
- **Mitigation**: Upgrade to WPA3, install security patches

### SaaS Web Application
- **Vulnerabilities**: SQL injection, insecure direct object references, insufficient rate limiting
- **Attack Paths**: SQL injection to data breach
- **Mitigation**: Parameterized queries, Web Application Firewall

### Microservices + API Gateway
- **Vulnerabilities**: Broken authentication, container escape, service-to-service encryption
- **Attack Paths**: JWT token manipulation
- **Mitigation**: Token validation, container security updates

### E-commerce Legacy Platform
- **Vulnerabilities**: Outdated payment gateway, XSS, insecure file upload
- **Attack Paths**: Payment gateway exploitation
- **Mitigation**: PCI-DSS compliance, input sanitization

## Technology Stack

### Backend
- **FastAPI**: Modern, fast web framework for building APIs
- **Python 3.8+**: Programming language
- **Pydantic**: Data validation using Python type annotations
- **Uvicorn**: ASGI server for running FastAPI

### Frontend
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework
- **Vanilla JavaScript**: No framework dependencies
- **Font Awesome**: Icon library

## Development

### Adding New Infrastructure Templates

1. Update `INFRASTRUCTURE_TEMPLATES` in `backend/main.py`
2. Add corresponding vulnerabilities to `VULNERABILITY_DATABASE`
3. Define attack paths in `ATTACK_PATHS`
4. Add mitigation strategies to `MITIGATION_STRATEGIES`

### Customizing Risk Scoring

The risk score calculation is based on CVSS scores of identified vulnerabilities. Modify the calculation in the `analyze_infrastructure` endpoint to customize the scoring algorithm.

### Frontend Customization

The frontend uses Tailwind CSS for styling. Modify `frontend/templates/index.html` for layout changes and `frontend/static/app.js` for functionality updates.

## Security Features

- CORS middleware for cross-origin requests
- Input validation using Pydantic models
- Session-based simulation tracking
- Secure file handling for report generation

## Performance Considerations

- Asynchronous API endpoints for better performance
- Efficient data structures for vulnerability storage
- Optimized frontend rendering with lazy loading
- Minimal external dependencies

## Troubleshooting

### Common Issues

1. **Port already in use**: Change the port in `main.py` or stop the conflicting service
2. **Dependencies not found**: Ensure virtual environment is activated and requirements are installed
3. **Frontend not loading**: Check file paths and ensure backend is running
4. **CORS errors**: Verify CORS middleware configuration

### Debug Mode

Run the application with debug logging:
```bash
uvicorn main:app --reload --log-level debug
```

## License

This project is for demonstration purposes. Use responsibly and in accordance with applicable laws and regulations.

## Support

For issues and questions, please refer to the application logs and API documentation available at `http://localhost:8000/docs` when the server is running.
