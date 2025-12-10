# EventSphere Management

## Project Overview

EventSphere Management is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) application designed for an event management company specializing in expos and trade shows. The platform supports multiple user roles including Admin/Organizer, Exhibitor, and Attendee, providing tailored dashboards, real-time data updates, and seamless communication features. This eProject aims to streamline event organization, participation, and management through a modern, responsive web interface.

## Features

### Functional Requirements
- **User Authentication & Authorization**: JWT-based authentication with role-based access control (Admin/Organizer, Exhibitor, Attendee)
- **Role-Specific Dashboards**:
  - Admin/Organizer: Event creation, management, analytics, and user oversight
  - Exhibitor: Booth management, product listings, and attendee interactions
  - Attendee: Event browsing, registration, networking, and feedback submission
- **Event Management**: Create, update, and monitor expos and trade shows with detailed scheduling
- **Real-Time Data**: Live updates on event statistics, attendee counts, and booth interactions
- **Communication Tools**: Integrated messaging, notifications, and chat features for stakeholders
- **File Uploads**: Support for media uploads (images, documents) with cloud storage integration (future phase)

### Non-Functional Requirements
- **Performance**: Optimized for real-time data handling and concurrent users
- **Security**: Secure API endpoints with JWT tokens and input validation
- **Scalability**: Modular architecture supporting future expansions
- **Usability**: Intuitive Material UI-based interface for all user roles
- **Responsiveness**: Mobile-friendly design for on-the-go access

## Folder Structure

```
EventSphere Management/
├── backend/          # Express.js server, API routes, models, middleware
├── frontend/         # React.js client with Material UI components
└── README.md         # Project documentation
```

## Tech Stack

- **Frontend**: React.js with Material UI, React Router, Axios, Recharts
- **Backend**: Node.js with Express.js for RESTful API development
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) for secure user sessions
- **Notifications**: React Toastify for user feedback
- **Charts**: Recharts for data visualization
- **Architecture**: RESTful API design with modular code structure
- **Additional**: ES6 JavaScript, Protected Routes, Role-based access control

## Installation Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (create a `.env` file):
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/eventsphere
   JWT_SECRET=your_jwt_secret_key
   ```
4. Start MongoDB service if running locally.

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables (create a `.env` file):
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

## Run Commands

### Backend
- Start the development server:
  ```bash
  cd backend
  npm start
  ```
- For development with auto-reload:
  ```bash
  npm run dev
  ```

### Frontend
- Start the React development server:
  ```bash
  cd frontend
  npm start
  ```
- Build for production:
  ```bash
  npm run build
  ```

## Contribution Guide

1. Fork the repository and create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Follow ES6 JavaScript standards and ensure code is modular and well-documented.
3. Write tests for new features and ensure existing tests pass.
4. Commit changes with clear, descriptive messages.
5. Submit a pull request with a detailed description of changes.
6. Adhere to the project's coding style and use Prettier/ESLint for consistency.

## Latest Features & Updates

### ✅ **Implemented Features**

#### **Role-Based Dashboards**
- **Admin Dashboard**: Complete event management, user oversight, and analytics
- **Exhibitor Dashboard**: Booth management, product listings, and profile management
- **Attendee Dashboard**: Event browsing, registration, and personal scheduling

#### **Advanced UI Components**
- **Material UI Integration**: Responsive design with custom theme
- **Toast Notifications**: Real-time user feedback with React Toastify
- **Protected Routes**: JWT-based route protection with role validation
- **404 Error Page**: Custom not-found page with navigation options
- **Loading States**: Professional loading indicators throughout the app

#### **Analytics & Reporting**
- **Real-time Charts**: Interactive data visualization with Recharts
- **MongoDB Aggregation**: Advanced queries for business intelligence
- **User Analytics**: Registration trends, attendance patterns
- **Event Analytics**: Popularity metrics, exhibitor performance
- **Auto-refresh**: Live data updates every 30 seconds

#### **Security Enhancements**
- **Role-Based Access Control**: Admin, Exhibitor, Attendee permissions
- **JWT Authentication**: Secure token-based sessions
- **Protected API Endpoints**: Server-side authorization
- **Input Validation**: Comprehensive data validation

### **📱 User Journey**

#### **Admin User Flow**
1. **Login** → Automatic redirect to admin dashboard
2. **Dashboard Overview** → Platform statistics and KPIs
3. **Event Management** → CRUD operations for events
4. **Exhibitor Approval** → Review and approve applications
5. **User Management** → Administer user accounts
6. **Analytics** → View detailed reports and charts

#### **Exhibitor User Flow**
1. **Registration** → Apply for events with company details
2. **Profile Setup** → Complete company and product information
3. **Booth Management** → Track booth assignments and status
4. **Product Management** → Add and manage product listings
5. **Event Participation** → Engage with attendees and organizers

#### **Attendee User Flow**
1. **Event Discovery** → Browse available events and expos
2. **Registration** → One-click event registration
3. **Personal Schedule** → Track registered events
4. **Session Bookmarking** → Save interesting sessions
5. **Search & Filter** → Find events and exhibitors
6. **Networking** → Connect with exhibitors and other attendees

## Quick Start Guide

### **🚀 Getting Started**

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd "EventSphere Management"
   ```

2. **Backend Setup**:
   ```bash
   cd backend
   npm install
   # Create .env file with required variables
   npm run dev
   ```

3. **Frontend Setup** (in new terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. **Access the Application**:
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

### **🔧 Environment Configuration**

#### **Backend (.env)**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventsphere
JWT_SECRET=your_super_secret_jwt_key_here
```

#### **Frontend (.env)**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### **📊 Demo Data**

The application includes sample data for testing:
- **Admin User**: admin@eventsphere.com / admin123
- **Exhibitor User**: exhibitor@company.com / exhibitor123
- **Attendee User**: attendee@email.com / attendee123

## API Documentation

### **Authentication Endpoints**
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Password reset

### **Event Management**
- `GET /api/expos` - Get all events
- `POST /api/expos` - Create event (Admin)
- `PUT /api/expos/:id` - Update event (Admin)
- `DELETE /api/expos/:id` - Delete event (Admin)

### **Exhibitor Management**
- `POST /api/exhibitors/register` - Register as exhibitor
- `GET /api/exhibitors` - Get all exhibitors (Admin)
- `PUT /api/exhibitors/approve/:id` - Approve exhibitor (Admin)

### **Analytics**
- `GET /api/analytics/reports/attendees` - Attendee analytics
- `GET /api/analytics/reports/exhibitors` - Exhibitor analytics
- `GET /api/analytics/reports/sessions` - Event analytics

## Troubleshooting

### **Common Issues**

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running locally or update connection string
   - Check network connectivity for cloud databases

2. **Port Already in Use**:
   - Change PORT in backend/.env
   - Update REACT_APP_API_URL in frontend/.env

3. **CORS Errors**:
   - Verify API URL configuration
   - Check backend CORS settings

4. **Authentication Issues**:
   - Clear browser localStorage
   - Verify JWT_SECRET consistency

### **Development Commands**

```bash
# Backend
npm run dev          # Development server with nodemon
npm start           # Production server
npm test            # Run tests

# Frontend
npm run dev         # Vite development server
npm run build       # Production build
npm run preview     # Preview production build
```

## Future Enhancements

- **Cloud Storage Integration**: Implement AWS S3 or similar for file uploads
- **Real-Time Communication**: Add WebSocket support for live chat and notifications
- **Advanced Analytics**: Enhanced data visualization and predictive analytics
- **Mobile App**: Develop React Native companion app
- **Multi-Language Support**: Add internationalization (i18n) features
- **Payment Integration**: Enable online ticket sales and booth bookings
- **Email Notifications**: Automated email templates for registrations and updates
- **Push Notifications**: Real-time browser notifications

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.