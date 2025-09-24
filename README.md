# Microservices Failover Demo

This project demonstrates microservices architecture with failover capabilities using Spring Boot and Resilience4j.

## Project Structure

### Failover Primary Service (`failover-primary`)
- **Port**: 8080
- **Description**: Primary service that randomly fails to simulate real-world failures
- **Endpoints**:
  - `GET /api/data` - Returns data or fails randomly

### Failover Client Service (`failover-client`)
- **Port**: 8081
- **Description**: Client service with circuit breaker, retry mechanism, and backup service
- **Endpoints**:
  - `GET /api/client/data` - Calls primary service with fallback to backup
- **Features**:
  - Circuit Breaker pattern using Resilience4j
  - Retry mechanism
  - Fallback to backup service
  - Prometheus metrics integration

## Technologies Used

- **Spring Boot 3.2.0**
- **Java 17**
- **Resilience4j** - Circuit breaker and retry patterns
- **Spring Boot Actuator** - Health checks and metrics
- **Micrometer/Prometheus** - Metrics collection

## Running the Services

### Prerequisites
- Java 17 or higher
- Maven 3.6+

### Start Primary Service
```bash
cd failover-primary
mvn spring-boot:run
```

### Start Client Service
```bash
cd failover-client
mvn spring-boot:run
```

## Testing the Failover

1. **Test successful calls**:
   ```bash
   curl http://localhost:8081/api/client/data
   ```

2. **Monitor circuit breaker state**:
   ```bash
   curl http://localhost:8081/actuator/health
   ```

3. **View metrics**:
   ```bash
   curl http://localhost:8081/actuator/prometheus
   ```

## Circuit Breaker Configuration

The circuit breaker is configured in `application.yml`:
- **Failure Rate Threshold**: 50%
- **Wait Duration in Open State**: 30 seconds
- **Sliding Window Size**: 10 calls
- **Minimum Number of Calls**: 5

## Demo Scenarios

1. **Normal Operation**: Both services running, calls succeed
2. **Primary Service Failure**: Primary fails, circuit breaker opens, fallback to backup
3. **Circuit Breaker Recovery**: After wait duration, circuit breaker attempts to call primary service again

This demonstrates how microservices can maintain availability even when dependent services fail.
