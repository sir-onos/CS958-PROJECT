Backend Services
This directory contains all the backend microservices for the telemedicine application. The backend was the primary focus of the project, designed to demonstrate the architectural benefits of a microservices approach — where each service is independently deployable, maintainable, and responsible for a single domain of the application.
Services
🔐 auth-service
Handles user authentication and authorisation across the platform.
📅 appointment-service
Manages the booking, scheduling, and management of patient appointments.
🏥 medical-records
Responsible for storing and retrieving patient medical records securely.
🔔 notification-service
Handles sending notifications to users, including appointment reminders and updates.
📹 zoom-consultation-service
The primary video consultation service, built around Zoom integration to enable real-time remote consultations between patients and healthcare providers.
🔄 alternative-consultation-service
Created as a fallback after encountering integration issues with the Zoom API. This service provides an alternative approach to video consultations, demonstrating the resilience and flexibility that microservices architecture offers — the ability to swap or replace individual services without impacting the rest of the system.

Documentation
Each service contains a dedicated text file with its own documentation, covering its purpose, endpoints, and implementation details.

Architecture Note
The use of separate services was a deliberate design choice to highlight the advantages of microservices over a monolithic architecture — including separation of concerns, independent scalability, and fault isolation.
