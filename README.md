# JobHub - Full-Featured Job Platform

A modern, responsive job platform built with Next.js 15, TypeScript, and real-time WebSocket updates. Features a sleek black and green theme with mobile-first design.

## 🚀 Features

### User Features
- **Browse Jobs**: Real-time job listings with instant updates
- **Apply Instantly**: Quick application form with modal interface
- **User Authentication**: Secure login/signup system
- **Profile Management**: Edit profile and view application history
- **Mobile-First**: Bottom navigation for native app feel
- **Real-Time Updates**: Instant notifications for new jobs

### Admin Features
- **Job Management**: Create, edit, and delete job postings
- **Application Tracking**: View all job applications in real-time
- **Admin Dashboard**: Comprehensive management interface
- **Real-Time Notifications**: Instant alerts for new applications
- **Secure Access**: Admin authentication with JWT tokens

### Technical Features
- **Real-Time WebSocket**: Live updates for jobs and applications
- **Responsive Design**: Mobile-first with desktop enhancement
- **Modern UI**: Black background with green accent theme
- **TypeScript**: Full type safety throughout
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT-based secure sessions

## 🛠️ Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 with shadcn/ui
- **Database**: SQLite with Prisma ORM
- **Real-Time**: Socket.IO WebSocket
- **Authentication**: JWT tokens
- **UI Components**: Complete shadcn/ui library
- **Icons**: Lucide React
- **State Management**: React hooks with Zustand

## 📱 Pages & Routes

### Public Routes
- `/` - Job explore page (main landing)
- `/login` - User login
- `/signup` - User registration

### User Routes
- `/profile` - User profile and application history

### Admin Routes
- `/admin` - Admin login
- `/admin/dashboard` - Admin management panel

### API Routes
- `/api/jobs` - Job listings and creation
- `/api/applications` - Job applications
- `/api/auth/*` - Authentication endpoints
- `/api/admin/*` - Admin management endpoints

## 🎨 Design Theme

- **Background**: Black (`#000000`)
- **Text**: White (`#FFFFFF`)
- **Primary Accent**: Green (`#00FF7F`)
- **Card Background**: Dark gray (`#333333`)
- **Border**: Subtle gray with transparency

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and install dependencies**:
   ```bash
   npm install
   ```

2. **Set up the database**:
   ```bash
   npm run db:push
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:3000`

## 🔑 Admin Access

- **URL**: `http://localhost:3000/admin`
- **Username**: `YouBTech`
- **Password**: `admin123`

## 📊 Database Schema

### Users
- `id`, `email`, `name`, `password`, `whatsapp`, `createdAt`, `updatedAt`

### Jobs
- `id`, `title`, `company`, `location`, `salary`, `jobType`, `description`, `requirements`, `isActive`, `createdAt`, `updatedAt`

### JobApplications
- `id`, `fullName`, `email`, `whatsapp`, `message`, `jobId`, `userId`, `createdAt`, `updatedAt`

## 🔌 Real-Time Features

### WebSocket Events
- `job-added` - New job posted
- `job-updated` - Job details modified
- `job-deleted` - Job removed
- `application-added` - New application submitted

### Auto-Refresh
- Jobs update instantly when posted/edited by admin
- Admin sees new applications in real-time
- No page reloads required

## 📱 Mobile Experience

- **Bottom Navigation**: Fixed navigation bar like native apps
- **Touch-Friendly**: 44px minimum touch targets
- **Responsive**: Optimized for all screen sizes
- **Smooth Animations**: Framer Motion transitions
- **Native Feel**: Fast interactions and no page reloads

## 🔒 Security Features

- **JWT Authentication**: Secure token-based sessions
- **Password Hashing**: bcrypt for password security
- **Admin Protection**: Separate admin authentication
- **API Validation**: Input validation on all endpoints
- **SQL Injection Protection**: Prisma ORM safeguards

## 🎯 Usage Examples

### For Job Seekers
1. Browse available jobs on the main page
2. Click "View Details" to see full job information
3. Click "Apply Now" to submit application
4. Fill out the quick application form
5. View application history in profile

### For Admins
1. Login to admin panel
2. Create new job postings with detailed information
3. Edit or delete existing jobs
4. Monitor new applications in real-time
5. View applicant details and contact information

## 🛠️ Development Commands

```bash
# Development
npm run dev          # Start development server
npm run lint         # Run ESLint
npm run build        # Build for production

# Database
npm run db:push      # Push schema to database
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:reset     # Reset database
```

## 📁 Project Structure

```
src/
├── app/                 # Next.js app router pages
│   ├── api/            # API routes
│   ├── admin/          # Admin pages
│   ├── login/          # Login page
│   ├── signup/         # Signup page
│   ├── profile/        # User profile
│   └── page.tsx        # Main job page
├── components/         # React components
│   └── ui/            # shadcn/ui components
├── hooks/             # Custom React hooks
├── lib/               # Utility libraries
└── styles/            # Global styles
```

## 🌟 Key Features Highlight

### Real-Time Updates
- Instant job posting updates
- Live application notifications
- No manual refresh needed

### Mobile-First Design
- Bottom navigation bar
- Touch-optimized interface
- Responsive card layouts

### Professional Theme
- Black background for focus
- Green accent for actions
- High contrast for readability

### Admin Dashboard
- Complete job management
- Application tracking
- Real-time monitoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ using Next.js 15, TypeScript, and modern web technologies**