# EduFeedback Platform

A modern web application for student course feedback management with comprehensive admin controls.

## Features

### Authentication & Authorization
- Student and Admin role-based access control
- Secure login/registration with password validation
- JWT-based session management 

### Student Features
- Submit course feedback with ratings (1-5) and detailed comments
- View and manage personal feedback submissions
- Edit and delete existing feedback
- Comprehensive profile management
- Responsive dashboard with activity overview

### Admin Features
- Complete student account management (block/unblock/delete)
- Course management (add/edit/delete courses)
- Feedback analytics and filtering
- Export feedback data to CSV
- Comprehensive dashboard with platform statistics

### Technical Features
- Professional responsive design with modern UI
- Client-side data persistence using localStorage
- Real-time form validation
- Search and pagination functionality
- Toast notifications for user feedback

## Technology Stack

- **Frontend**: React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: shadcn/ui
- **Routing**: React Router v6
- **State Management**: React Hooks
- **Build Tool**: Vite

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd edufeedback-platform
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Default Credentials

### Admin Access
- **Email**: Admin's email
- **Password**: Admin's password

### Student Access
- Create a new account through the registration page
- Password requirements: minimum 8 characters, 1 number, 1 special character

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components 
│   ├── Layout.tsx      # Main application layout
│   └── ProtectedRoute.tsx # Route protection
├── pages/              # Application pages
│   ├── admin/          # Admin-specific pages
│   ├── Login.tsx       # Authentication pages
│   └── ...
├── lib/                # Utility libraries
│   ├── auth.ts         # Authentication logic
│   └── storage.ts      # Data management
├── hooks/              # Custom React hooks
├── types/              # TypeScript type definitions
└── App.tsx             # Main application component
```
## .env
The .env has this schema
- VITE_SUPABASE_URL=https://YourUrl.supabase.co
- VITE_SUPABASE_ANON_KEY=YourAnonKey


## Build for Production

```bash
npm run build
```

The build artifacts will be stored in the `dist/` directory.

## Design System

The application uses a comprehensive design system with:
- Semantic color tokens
- Consistent spacing and typography
- Professional gradients and shadows
- Dark/light mode support (CSS variables)

## Database and backend
The application uses supabase as the backend and batabase
- It is a lightweight
- Supports both frontend and backend


## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

