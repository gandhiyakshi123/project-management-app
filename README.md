## Live Demo
[Live app](https://project-management-app-prod.up.railway.app) — note: the demo needs a redeploy after the PORT fix in this repo; if it returns 404, run locally instead. Sample projects are seeded automatically on first run.


# Project Management Dashboard

## How to Run the Application

### Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org) (v20 or higher)
- npm (comes with Node.js)

### Steps to Run

1. **Install dependencies**
   npm install

2. **Start the server**
   npm start

3. **Open in browser**
    http://localhost:3000

---

## Technologies & Frameworks Used

### Backend
Node.js ( JavaScript runtime environment ) |
Express.js ( Web framework for handling HTTP requests ) |
better-sqlite3 ( SQLite database connection and queries ) |
cors ( Allows frontend to communicate with backend ) |

### Frontend
HTML5 ( Structure and layout ) |
CSS3 ( Custom styling ) |
Bootstrap 5 ( Responsive UI components ) |
JavaScript ( Frontend logic and API calls ) |
Chart.js ( Interactive charts and visualizations ) |
DataTables.js ( Sortable and searchable project table ) |
Font Awesome ( Icons throughout the dashboard ) |

---

## Approach & Architecture

### Overall Structure
I built this as a **REST API + Single Page Application**:
- The **backend** (Express.js) exposes API endpoints
- The **frontend** fetches data from the API and renders it dynamically
- No page refresh needed for any operation

### Backend — MVC Pattern
I followed the **MVC (Model-View-Controller)** pattern:
- `models/db.js` → handles database connection
- `controllers/projectController.js` → all CRUD business logic
- `app.js` → defines routes and starts the server

### API Endpoints
[ Method ( Endpoint ) - Description ]

 GET ( /api/projects ) - Fetch all projects |
 POST ( /api/projects ) - Create a new project |
 PUT ( /api/projects/:id ) - Update existing project |
 DELETE ( /api/projects/:id ) - Delete a project |

### Frontend Design
- **Dashboard** → summary statistics and charts at a glance
- **Projects** → full table with filtering and sorting
- **Analytics** → detailed chart breakdowns
- All data updates **instantly** without page refresh

### Form Validation
- All required fields validated before submission
- End date is optional
- Visual feedback shown for invalid fields
- Parameterized queries used to prevent SQL injection

---

## Features

### Required Features
- ✅ Create, Read, Update, Delete projects
- ✅ Summary statistics (total, in progress, completed, critical)
- ✅ Charts — projects by status, priority, bureau
- ✅ Filter by status, priority, bureau
- ✅ Sort by any column
- ✅ Form validation
- ✅ SQLite database integration

### Bonus Features
- ✅ Delete confirmation modal
- ✅ Toast notifications for all actions
- ✅ Color coded status and priority badges
- ✅ Collapsible sidebar navigation
- ✅ Analytics dedicated page
- ✅ Recent projects section
- ✅ Responsive design for mobile
