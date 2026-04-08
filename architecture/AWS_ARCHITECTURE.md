# StayEase AWS Architecture

## Overview
StayEase is designed for high availability, scalability, and performance, targeting Tier 2 & 3 cities in India with varying network conditions.

## Components

### 1. Edge Layer
* **Route 53**: DNS management.
* **CloudFront**: CDN for caching static assets (images, frontend build) with edge locations in major Indian cities (Mumbai, Delhi, Chennai, Bangalore).
* **WAF**: Web Application Firewall to protect against common web exploits.

### 2. Networking
* **VPC**: Isolated network with public and private subnets.
* **API Gateway**: Entry point for all microservices, handling rate limiting, authentication, and request routing.
* **Application Load Balancer (ALB)**: Distributes traffic across EKS pods.

### 3. Compute (Microservices)
* **Amazon EKS (Elastic Kubernetes Service)**: Orchestrates microservices.
    * **Auth Service**
    * **Listing Service**
    * **Booking Service**
    * **Payment Service**
    * **Chat Service (WebSockets)**
* **Auto Scaling Group**: Scales EC2 worker nodes based on CPU/Memory utilization.

### 4. Storage & Databases
* **Amazon S3**: Stores property images and user documents.
* **MongoDB Atlas (on AWS)**: Primary NoSQL database for flexible schemas.
* **Amazon ElastiCache (Redis)**: Caching hot data like trending listings and user sessions.
* **Amazon OpenSearch (Elasticsearch)**: For fast geo-spatial search and filters.

### 5. Messaging & Events
* **Amazon MSK (Managed Streaming for Kafka)**: Decouples services and handles async events (e.g., `booking_confirmed` -> `notification_service`).

### 6. Observability
* **CloudWatch**: Logs, metrics, and dashboards.
* **AWS X-Ray**: Distributed tracing for microservices.

## High Availability
* Multi-AZ deployment for RDS/MongoDB and EKS worker nodes.
* Cross-region replication for S3 buckets (optional for disaster recovery).
