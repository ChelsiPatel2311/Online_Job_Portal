<<<<<<< HEAD
# Online Job Portal

A comprehensive full-stack job portal application connecting students, job seekers, recruiters, and campus coordinators.

## Features

- **User Authentication**: Registration with email OTP verification, login, forgot password
- **Role-based Access**: Student, Jobseeker, Recruiter, Coordinator, Admin
- **Job Management**: Post jobs, search, apply, track applications
- **Interview Management**: Schedule interviews, send notifications
- **Profile Management**: Multi-step profile creation with resume upload
- **Campus Placement**: Coordinator-managed placement drives
- **Admin Dashboard**: User management, recruiter verification, statistics
- **Recruiter Dashboard**: Job posting, candidate management, interview scheduling
- **Learning Materials**: Educational resources with category filtering

## Project Structure

```
online-job-portal/
├── src/
│   ├── frontend/              # React.js frontend
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── components/    # Reusable components (auth, common, profile, etc.)
│   │   │   ├── pages/         # Page components
│   │   │   ├── hooks/         # Custom hooks (useAuth, useForm, useFetch)
│   │   │   ├── context/       # Context API (AuthContext, JobContext)
│   │   │   ├── utils/         # Validators, constants, helpers
│   │   │   ├── App.jsx        # Main app component with routing
│   │   │   └── index.jsx      # Entry point
│   │   └── package.json
│   │
│   └── backend/               # Node.js/Express backend
│       ├── config/            # Database and email configuration
│       ├── models/            # MongoDB Mongoose schemas (16 models)
│       ├── middleware/        # Auth, role, upload, error middleware
│       ├── controllers/       # Business logic (14 controllers)
│       ├── routes/            # API routes (14 route files)
│       ├── utils/             # Token, OTP, email, response utilities
│       ├── uploads/           # File storage (resumes, materials)
│       ├── server.js          # Express server entry point
│       ├── package.json       # Backend dependencies
│       └── .env               # Environment variables
└── README.md
```

## Tech Stack

### Frontend
- React 18+
- React Router v6
- Axios (HTTP client)
- Context API (State Management)
- CSS3 (Responsive Design)

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose ODM)
- JWT Authentication
- Nodemailer (Email)
- Multer (File Upload)
- bcryptjs (Password Hashing)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or cloud URL)
- Gmail account (for email notifications)

### Backend Setup

1. Navigate to backend directory:
```bash
cd src/backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
PORT=5000
MONGO_URI=mongodb://localhost:27017/job-portal
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_app_password
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

4. Start backend server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:5000/api`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd src/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

4. Start frontend application:
```bash
npm start
```

The frontend will open at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/login` - Login user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/logout` - Logout user

### Jobs
- `GET /api/jobs` - Get all jobs (public)
- `POST /api/jobs` - Create job (recruiter)
- `PUT /api/jobs/:id` - Update job (recruiter)
- `DELETE /api/jobs/:id` - Delete job (recruiter)

### Applications
- `POST /api/applications` - Apply for job
- `GET /api/applications` - Get applications (admin)
- `PUT /api/applications/:id/status` - Update application status
- `GET /api/applications/applicant/applications` - Get user applications

### Admin
- `GET /api/admin` - Get all users
- `PUT /api/admin/:id/status` - Update user status
- `PUT /api/admin/recruiters/:id/verify` - Verify recruiter
- `GET /api/admin/stats/dashboard` - Get statistics

### Other Routes
- `/api/profile` - Profile management
- `/api/interviews` - Interview scheduling
- `/api/notifications` - Notifications
- `/api/announcements` - Announcements
- `/api/complaints` - Complaint management
- `/api/learning` - Learning materials
- `/api/contact` - Contact messages

## Key Features Implementation

### Role-based Access Control
Each controller implements role-based middleware to ensure proper authorization:
- **Student/Jobseeker**: Browse jobs, apply, track applications
- **Recruiter**: Post jobs, manage candidates, schedule interviews
- **Coordinator**: Manage placement drives, track student placements
- **Admin**: Manage all users, verify recruiters, generate reports

### Authentication Flow
1. User registers with email → OTP sent to email
2. User verifies OTP → Account created
3. User logs in → JWT token issued
4. Token stored in localStorage → Attached to API requests
5. On 401 response → Auto-redirect to login

### Form Validation
Client-side validators included:
- Email format validation
- Password strength (8+ chars, uppercase, number, special char)
- Phone number (10 digits)
- File types (PDF, DOC, DOCX)
- File size (5MB limit)
- CGPA (0-10), Percentage (0-100)
- Date validation (minimum age 16)

### Responsive Design
- Desktop: Full layout with sidebars
- Tablet (768px): Slidable sidebar, adjusted grid
- Mobile (480px): Single column layout, hamburger menu

## File Upload

Resumes and learning materials are uploaded to:
- Resumes: `uploads/resumes/`
- Materials: `uploads/materials/`
- Max size: 5MB
- Allowed: PDF, DOC, DOCX

## Error Handling

- Global error middleware for backend
- Custom error boundary for frontend
- Try-catch in all async operations
- User-friendly error messages
- Proper HTTP status codes

## Running the Application

### Production Mode

1. Build frontend:
```bash
cd src/frontend
npm run build
```

2. Start backend:
```bash
cd src/backend
npm start
```

Both applications will run with the configuration from `.env` files.

### Development Mode

Terminal 1 (Backend):
```bash
cd src/backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd src/frontend
npm start
```

## Database Models

The application uses 16 MongoDB models:
1. User - Authentication and basic user info
2. JobseekerProfile - Job seeker details
3. StudentProfile - College student details
4. RecruiterProfile - Recruiter information
5. CoordinatorProfile - Campus coordinator info
6. CompanyProfile - Company details
7. CollegeProfile - College information
8. Job - Job postings
9. Application - Job applications
10. Interview - Interview scheduling
11. Notification - User notifications
12. PlacementDrive - Campus placement drives
13. Announcement - Admin announcements
14. Complaint - User complaints
15. ContactMessage - Contact form submissions
16. LearningMaterial - Educational resources

## Security Features

- Password hashing with bcryptjs
- JWT token-based authentication
- Role-based access control (RBAC)
- Email verification via OTP
- CORS configuration
- File upload validation
- Input validation and sanitization

## Future Enhancements

- Real-time notifications with Socket.io
- Video interview integration
- AI-powered job recommendations
- Advanced analytics and reporting
- Mobile application
- Multi-language support

## License

This project is provided as-is for educational purposes.

## Support

For issues or questions, contact: info@jobportal.com
=======
# Online_Job_Portal
>>>>>>> c0444fd1500e2f78d69843ac841c83da6838b29c
