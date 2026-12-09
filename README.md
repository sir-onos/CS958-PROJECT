Web-Based Telemedicine Application
A microservices-based telemedicine platform enabling secure virtual consultations, appointment scheduling, and healthcare management.
Overview
This web-based telemedicine application demonstrates the practical implementation of microservices architecture in healthcare delivery. Built as part of an MSc Software Development dissertation, the platform addresses critical healthcare accessibility challenges by enabling remote consultations, reducing hospital visits, and extending care to underserved areas.
Key Features

Secure Authentication: Role-based access control for patients and medical professionals with JWT-based authentication
Video Consultations: HIPAA-compliant virtual consultations with real-time note-taking capabilities
Appointment Management: Integrated scheduling system for both virtual and in-person appointments
Medical Records: Comprehensive patient health record management with secure storage and retrieval
Notifications: Real-time alerts for appointments, test results, and healthcare updates
Pharmacy Integration: Electronic prescription management (planned feature)

Technology Stack
Front-End

React.js 18.x: Component-based UI with responsive design
Modern SPA architecture for seamless user experience

Back-End

Node.js 16.x + Express: Asynchronous, event-driven microservices
RESTful API architecture

Databases

MongoDB 6.x: User authentication and session management
PostgreSQL 13.x: Medical records with ACID compliance
SQLite 3.x: Lightweight notification service

Additional Technologies

Docker: Containerization for consistent deployment
Zoom API: Video conferencing integration
JWT: Secure token-based authentication

Architecture
The application follows a microservices architecture where each service operates independently:

Authentication Service: User registration, login, and role-based access control
Consultation Service: Video conferencing and clinical documentation
Medical Records Service: Patient health information management
Appointment Service: Scheduling and calendar management
Notification Service: Real-time alerts and reminders

This modular approach ensures:

Independent service deployment and scaling
System resilience (failure isolation)
Technology flexibility per service
Enhanced maintainability

Security & Compliance
The application implements industry-standard security measures aligned with HIPAA and GDPR requirements:

Data Encryption: HTTPS for data in transit, AES-256 for data at rest
Password Security: Bcrypt hashing for credential storage
Access Control: JWT-based role-based access control (RBAC)
Input Validation: Protection against SQL injection and XSS attacks
Audit Trails: Comprehensive logging for accountability

Installation
Prerequisites

Node.js 16.x or higher
Docker (optional, for containerized deployment)
MongoDB 6.x
PostgreSQL 13.x
SQLite 3.x

Setup Instructions

Clone the repository

bash   git clone <https://github.com/sir-onos/CS958-PROJECT>
   cd telemedicine-app

Install dependencies

bash   # Install backend dependencies
   npm install
   
   # Install frontend dependencies
   cd client
   npm install
```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
```
   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/telemedicine_auth
   POSTGRES_URI=postgresql://user:password@localhost:5432/medical_records
   
   # JWT Configuration
   JWT_SECRET=your_secret_key
   JWT_EXPIRY=24h
   
   # Zoom API Configuration
   ZOOM_API_KEY=your_zoom_api_key
   ZOOM_API_SECRET=your_zoom_api_secret
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development

Set up databases

bash   # Initialize PostgreSQL schema
   npm run db:setup

Start the application

bash   # Development mode
   npm run dev
   
   # Production mode
   npm start

Access the application
Navigate to http://localhost:3000 in your browser

Usage
For Patients

Register for an account with personal details
Log in to access the patient dashboard
Book appointments with medical professionals
Join video consultations at scheduled times
View medical records and test results
Receive notifications for appointments and updates

For Medical Professionals

Register with professional credentials
Access the provider dashboard
View and manage patient appointments
Conduct video consultations with note-taking
Create and update patient medical records
Prescribe medications electronically
Order and review laboratory tests

Testing
The project includes multiple testing levels:
Unit Testing
bashnpm run test:unit
Integration Testing
bashnpm run test:integration
System Testing

API testing performed using Postman
Test collections available in /tests/postman

Project Status
Current Implementation (MVP):

✅ User authentication and registration
✅ Video consultation service
✅ Medical records management
✅ Appointment scheduling
✅ Notification system

Planned Enhancements:

Pharmacy service integration
Mobile application development
Emergency care features
Advanced analytics and reporting
Multi-language support

Known Issues

Frontend dependency bug affecting full implementation
Data synchronization between MongoDB and PostgreSQL requires optimization
Calendar display issue for appointments (under investigation)
Unit test coverage needs expansion across all services

Contributing
This project was developed as an academic dissertation. For questions or collaboration opportunities, please contact the project maintainer.
License
This project is submitted in partial fulfillment of the requirements for MSc in Software Development at the University of Strathclyde, December 2024.
Acknowledgments

Supervisor: Dr. William Bell
Course Director: Dr. Konstantinos Liakos
Department of Computer and Information Sciences, University of Strathclyde

References
For detailed technical documentation, architecture decisions, and research background, please refer to the full dissertation document.

Author: Onowareke Obote
Institution: University of Strathclyde
Program: MSc Software Development
Date: December 2024
