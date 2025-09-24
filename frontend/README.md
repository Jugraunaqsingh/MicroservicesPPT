# Microservices Failover Demo - Frontend

A beautiful, modern web interface to test and visualize the microservices failover mechanism with circuit breaker and retry patterns.

## Features

🎨 **Modern UI Design**
- Clean, responsive interface
- Real-time status indicators  
- Animated progress tracking
- Beautiful API response visualization

⚡ **Smart Testing**
- Configure number of calls (1-50)
- Adjustable delay between calls
- Choose between Primary or Client service
- Real-time statistics tracking

📊 **Live Monitoring**
- Success/failure/fallback counters
- Response time tracking
- Detailed API response logs
- Progress visualization

🔄 **Service Integration**
- Calls Primary Service (port 9001) directly
- Calls Client Service (port 9002) with failover
- CORS enabled for seamless frontend integration
- Automatic service status monitoring

## Quick Start

### 1. Start Backend Services

**Terminal 1 - Primary Service:**
```bash
cd ../failover-primary
mvn spring-boot:run
```

**Terminal 2 - Client Service:**
```bash
cd ../failover-client  
mvn spring-boot:run
```

### 2. Start Frontend Server

**Option A - Using Python:**
```bash
python server.py
```

**Option B - Using Batch File (Windows):**
```bash
start-frontend.bat
```

### 3. Open Browser

Navigate to: `http://localhost:8080`

## Service Endpoints

| Service | Port | Endpoint | Description |
|---------|------|----------|-------------|
| Frontend | 8080 | / | Web interface |
| Primary | 9001 | /primary/data | Direct service (60% failure rate) |
| Client | 9002 | /data | With circuit breaker & fallback |

## Testing Scenarios

### Scenario 1: Test Primary Service Directly
- Select "Primary Service" 
- Set calls to 10
- Observe 40% success, 60% failure rate

### Scenario 2: Test Client Service with Failover  
- Select "Client Service (Recommended)"
- Set calls to 10  
- Observe mixture of primary success and fallback responses

### Scenario 3: Load Testing
- Select "Client Service"
- Set calls to 50 with 500ms delay
- Watch circuit breaker patterns emerge

## Expected Behavior

**Primary Service (Direct):**
- ✅ `Data from Primary Service` (40% of time)
- ❌ `Primary Service Failed!` (60% of time)

**Client Service (With Failover):**
- ✅ `Data from Primary Service` (when primary succeeds)
- ⚡ `Data from Backup Service (Fallback)` (when primary fails)
- Should have ~100% success rate due to fallback

## Architecture

```
Frontend (8080) → Client Service (9002) → Primary Service (9001)
                      ↓ (fallback)
                 Backup Service (embedded)
```

The Client Service implements:
- **Circuit Breaker**: Opens after 50% failure rate in sliding window
- **Retry**: 3 attempts with 500ms delay
- **Fallback**: Returns backup data when primary fails

## Troubleshooting

**CORS Errors:**
- Ensure CORS is enabled on backend services
- Check browser console for specific errors

**Connection Refused:**
- Verify backend services are running on correct ports
- Check firewall settings

**Frontend Not Loading:**
- Ensure Python is installed
- Try accessing directly: `http://localhost:8080/index.html`

**No Responses:**
- Check backend service logs
- Verify port configuration matches frontend calls

## Technology Stack

- **Frontend**: Vanilla JavaScript, Modern CSS, HTML5
- **Backend**: Spring Boot, Resilience4j
- **Server**: Python HTTP Server
- **Styling**: CSS Grid, Flexbox, CSS Variables

Enjoy testing the microservices resilience patterns! 🚀
