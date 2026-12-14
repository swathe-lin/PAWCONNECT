# 🐾 PawConnect

**PawConnect** is a full-stack pet adoption, rescue coordination, and veterinary care platform built with **Java Spring Boot**, **React**, and **Tailwind CSS**. Designed around strict role-based access control, it connects adopters, animal shelters, volunteers, and veterinarians in one unified workflow.

---

## ✨ Key Features

* **Role-Based Dashboards:** Dedicated portals tailored to each user role with strict navigation and permission separation:
  * **Adopter Dashboard:** Browse adoptable pets, submit adoption applications, access pet health records, and download adoption certificates.
  * **Shelter Dashboard:** Manage pet listings, review adoption requests, coordinate shelter intake, and issue digital certificates.
  * **Volunteer Dashboard:** Track rescue tasks, respond to urgent alerts, and coordinate foster/transport logistics.
  * **Veterinarian Dashboard:** Log medical checkups, manage vaccination records, and issue verified health certificates.
* **Core Modules:**
  * **PawDocs:** Centralized digital documentation for pet medical histories, vaccination logs, and adoption paperwork.
  * **PawQR:** Quick-scan QR identification profiles for instant pet and owner/shelter lookup.
  * **PawAlert:** Real-time rescue and lost-pet notifications for local shelters and volunteers.
  * **PawCert:** Downloadable, template-styled adoption and veterinary health certificates.
  * **PawSOS:** Emergency medical and rescue escalation workflow.

---

## 🛠️ Tech Stack

### Frontend
* **Framework:** React (Vite)
* **Styling:** Tailwind CSS
* **Routing & State:** React Router, Context API (`AuthContext`)
* **HTTP Client:** Axios / Fetch API (`src/api`, `src/services`)

### Backend
* **Framework:** Java Spring Boot (`com.pawconnect`)
* **Security:** Spring Security with JWT Authentication
* **Architecture:** RESTful APIs with layered Controller–Service–Repository design
* **Build Tool:** Maven (`pom.xml`)

---

## 📁 Project Structure

```text
PAWCONNECT/
├── backend/                  # Spring Boot REST API (com.pawconnect)
│   ├── src/
│   └── pom.xml
└── frontend/                 # React + Vite frontend
    ├── public/
    ├── src/
    │   ├── api/              # API client configuration & endpoints
    │   ├── assets/           # Static images & icons
    │   ├── components/       # Reusable UI & certificate components (PawDocs, PawCert)
    │   ├── context/          # Global auth & role state (AuthContext)
    │   ├── dashboards/       # Role-specific dashboards (adopter, shelter, veterinarian, volunteer)
    │   ├── layouts/          # Navigation & role-guarded page layouts
    │   ├── pages/            # Public & shared views
    │   ├── routes/           # Protected & role-based route definitions
    │   ├── services/         # Business logic & API service wrappers
    │   └── utils/            # Helper functions & formatters
    ├── package.json
    └── vite.config.js