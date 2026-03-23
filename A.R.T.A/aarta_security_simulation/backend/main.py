from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import json
import uuid
from datetime import datetime

app = FastAPI(title="AARTA Security Simulation", version="1.0.0")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory="../frontend/static"), name="static")

# Data Models
class InfrastructureSelection(BaseModel):
    type: str
    name: str
    description: str

class Vulnerability(BaseModel):
    id: str
    name: str
    severity: str
    cvss_score: float
    description: str

class AttackPath(BaseModel):
    id: str
    name: str
    description: str
    likelihood: str
    impact: str
    steps: List[str]

class MitigationStrategy(BaseModel):
    id: str
    vulnerability_id: str
    strategy: str
    priority: str
    implementation_time: str

class SimulationResult(BaseModel):
    session_id: str
    infrastructure: InfrastructureSelection
    vulnerabilities: List[Vulnerability]
    attack_paths: List[AttackPath]
    mitigation_strategies: List[MitigationStrategy]
    risk_score: int
    timestamp: str

# Mock Data
INFRASTRUCTURE_TEMPLATES = [
    {
        "type": "enterprise_wifi",
        "name": "Enterprise Wi-Fi Network",
        "description": "Corporate wireless network with multiple access points and security protocols"
    },
    {
        "type": "saas_web_app",
        "name": "SaaS Web Application",
        "description": "Cloud-based software service with multi-tenant architecture"
    },
    {
        "type": "microservices_api",
        "name": "Microservices + API Gateway",
        "description": "Distributed system with containerized services and API management"
    },
    {
        "type": "ecommerce_legacy",
        "name": "E-commerce Legacy Platform",
        "description": "Traditional online retail platform with integrated payment systems"
    }
]

VULNERABILITY_DATABASE = {
    "enterprise_wifi": [
        {"id": "V001", "name": "Weak WPA2 Encryption", "severity": "High", "cvss_score": 8.1, "description": "WPA2 implementation vulnerable to KRACK attacks"},
        {"id": "V002", "name": "Rogue Access Point", "severity": "Medium", "cvss_score": 6.5, "description": "Unauthorized access points detected in network range"},
        {"id": "V003", "name": "Weak Password Policy", "severity": "Medium", "cvss_score": 5.8, "description": "Wi-Fi passwords do not meet complexity requirements"}
    ],
    "saas_web_app": [
        {"id": "V004", "name": "SQL Injection", "severity": "Critical", "cvss_score": 9.8, "description": "User input not properly sanitized in database queries"},
        {"id": "V005", "name": "Insecure Direct Object References", "severity": "High", "cvss_score": 7.5, "description": "Users can access other tenants' data"},
        {"id": "V006", "name": "Insufficient Rate Limiting", "severity": "Medium", "cvss_score": 5.3, "description": "API endpoints vulnerable to brute force attacks"}
    ],
    "microservices_api": [
        {"id": "V007", "name": "Broken Authentication", "severity": "Critical", "cvss_score": 9.2, "description": "JWT tokens not properly validated across services"},
        {"id": "V008", "name": "Container Escape Vulnerability", "severity": "High", "cvss_score": 8.5, "description": "Outdated container runtime with known escape vectors"},
        {"id": "V009", "name": "Service-to-Service Encryption", "severity": "Medium", "cvss_score": 6.8, "description": "Internal service communication not encrypted"}
    ],
    "ecommerce_legacy": [
        {"id": "V010", "name": "Outdated Payment Gateway", "severity": "Critical", "cvss_score": 9.5, "description": "Payment processing using deprecated PCI-DSS version"},
        {"id": "V011", "name": "Cross-Site Scripting (XSS)", "severity": "High", "cvss_score": 7.2, "description": "Reflected XSS in product search functionality"},
        {"id": "V012", "name": "Insecure File Upload", "severity": "Medium", "cvss_score": 6.1, "description": "User avatar upload vulnerable to malicious file execution"}
    ]
}

ATTACK_PATHS = {
    "enterprise_wifi": [
        {
            "id": "AP001",
            "name": "Wi-Fi Password Cracking",
            "description": "Brute force attack on weak Wi-Fi passwords",
            "likelihood": "High",
            "impact": "High",
            "steps": ["Discover Wi-Fi network", "Capture handshake", "Run dictionary attack", "Gain network access"]
        },
        {
            "id": "AP002", 
            "name": "KRACK Attack",
            "description": "Key reinstallation attack on WPA2 protocol",
            "likelihood": "Medium",
            "impact": "High",
            "steps": ["Identify vulnerable AP", "Exploit KRACK vulnerability", "Decrypt traffic", "Extract sensitive data"]
        }
    ],
    "saas_web_app": [
        {
            "id": "AP003",
            "name": "SQL Injection to Data Breach",
            "description": "Inject malicious SQL to extract customer data",
            "likelihood": "High",
            "impact": "Critical",
            "steps": ["Identify input field", "Craft SQL payload", "Extract database schema", "Dump sensitive data"]
        }
    ],
    "microservices_api": [
        {
            "id": "AP004",
            "name": "JWT Token Manipulation",
            "description": "Forge JWT tokens to access privileged services",
            "likelihood": "Medium",
            "impact": "Critical",
            "steps": ["Intercept token", "Analyze token structure", "Forge admin token", "Access privileged APIs"]
        }
    ],
    "ecommerce_legacy": [
        {
            "id": "AP005",
            "name": "Payment Gateway Exploitation",
            "description": "Exploit outdated payment system to steal credit cards",
            "likelihood": "Low",
            "impact": "Critical",
            "steps": ["Identify payment endpoint", "Exploit CVE-2020-1234", "Intercept payment data", "Exfiltrate card numbers"]
        }
    ]
}

MITIGATION_STRATEGIES = {
    "V001": [
        {"id": "M001", "vulnerability_id": "V001", "strategy": "Upgrade to WPA3", "priority": "High", "implementation_time": "2-4 weeks"},
        {"id": "M002", "vulnerability_id": "V001", "strategy": "Install security patches for KRACK", "priority": "High", "implementation_time": "1-2 weeks"}
    ],
    "V004": [
        {"id": "M003", "vulnerability_id": "V004", "strategy": "Implement parameterized queries", "priority": "Critical", "implementation_time": "1-2 weeks"},
        {"id": "M004", "vulnerability_id": "V004", "strategy": "Deploy Web Application Firewall", "priority": "High", "implementation_time": "2-3 weeks"}
    ]
}

# API Endpoints
@app.get("/", response_class=HTMLResponse)
async def serve_frontend():
    """Serve the main frontend page"""
    with open("../frontend/templates/index.html", "r") as f:
        return HTMLResponse(content=f.read())

@app.get("/api/infrastructure-templates")
async def get_infrastructure_templates():
    """Get available infrastructure templates"""
    return {"templates": INFRASTRUCTURE_TEMPLATES}

@app.post("/api/select-infrastructure")
async def select_infrastructure(selection: InfrastructureSelection):
    """Select infrastructure type for simulation"""
    return {"message": f"Infrastructure '{selection.name}' selected successfully", "selection": selection}

@app.post("/api/analyze-infrastructure")
async def analyze_infrastructure(selection: InfrastructureSelection):
    """Analyze selected infrastructure and identify vulnerabilities"""
    vulnerabilities = VULNERABILITY_DATABASE.get(selection.type, [])
    
    # Calculate risk score based on vulnerabilities
    if vulnerabilities:
        risk_score = int(sum(v["cvss_score"] for v in vulnerabilities) / len(vulnerabilities) * 10)
    else:
        risk_score = 0
    
    return {
        "vulnerabilities": vulnerabilities,
        "risk_score": min(risk_score, 100),
        "analysis_complete": True
    }

@app.post("/api/generate-attack-paths")
async def generate_attack_paths(selection: InfrastructureSelection):
    """Generate attack patterns and paths"""
    attack_paths = ATTACK_PATHS.get(selection.type, [])
    
    return {
        "attack_paths": attack_paths,
        "generation_complete": True
    }

@app.post("/api/generate-mitigation")
async def generate_mitigation_strategies(selection: InfrastructureSelection):
    """Generate mitigation strategies"""
    vulnerabilities = VULNERABILITY_DATABASE.get(selection.type, [])
    all_strategies = []
    
    for vuln in vulnerabilities:
        strategies = MITIGATION_STRATEGIES.get(vuln["id"], [])
        all_strategies.extend(strategies)
    
    # Add default strategies if none found
    if not all_strategies:
        all_strategies = [
            {
                "id": f"M_DEFAULT_{uuid.uuid4().hex[:6]}",
                "vulnerability_id": vuln["id"],
                "strategy": "Apply security patches and updates",
                "priority": "High",
                "implementation_time": "1-2 weeks"
            }
            for vuln in vulnerabilities[:2]
        ]
    
    return {
        "mitigation_strategies": all_strategies,
        "generation_complete": True
    }

@app.post("/api/run-simulation")
async def run_full_simulation(selection: InfrastructureSelection):
    """Run complete security simulation"""
    session_id = str(uuid.uuid4())
    timestamp = datetime.now().isoformat()
    
    # Get all data
    vulnerabilities = VULNERABILITY_DATABASE.get(selection.type, [])
    attack_paths = ATTACK_PATHS.get(selection.type, [])
    
    # Calculate risk score
    if vulnerabilities:
        risk_score = int(sum(v["cvss_score"] for v in vulnerabilities) / len(vulnerabilities) * 10)
    else:
        risk_score = 0
    
    # Get mitigation strategies
    all_strategies = []
    for vuln in vulnerabilities:
        strategies = MITIGATION_STRATEGIES.get(vuln["id"], [])
        all_strategies.extend(strategies)
    
    if not all_strategies:
        all_strategies = [
            {
                "id": f"M_DEFAULT_{uuid.uuid4().hex[:6]}",
                "vulnerability_id": vuln["id"],
                "strategy": "Apply security patches and updates",
                "priority": "High",
                "implementation_time": "1-2 weeks"
            }
            for vuln in vulnerabilities[:2]
        ]
    
    result = SimulationResult(
        session_id=session_id,
        infrastructure=selection,
        vulnerabilities=vulnerabilities,
        attack_paths=attack_paths,
        mitigation_strategies=all_strategies,
        risk_score=min(risk_score, 100),
        timestamp=timestamp
    )
    
    return result

@app.get("/api/simulation-status/{session_id}")
async def get_simulation_status(session_id: str):
    """Get simulation status (for loading animations)"""
    # Simulate processing time
    import time
    time.sleep(1)
    
    return {
        "session_id": session_id,
        "status": "completed",
        "progress": 100
    }

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
