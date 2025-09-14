import { ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { logout } from '@/lib/auth';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { User, LogOut, BookOpen, BarChart3, Users, MessageSquare, UserCircle } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    refreshUser();
    navigate('/login');
  };

  if (!user) return <>{children}</>;

  const navigation = user.role === 'admin' ? [
    { name: 'Dashboard', href: '/admin', icon: BarChart3 },
    { name: 'Students', href: '/admin/students', icon: Users },
    { name: 'Courses', href: '/admin/courses', icon: BookOpen },
    { name: 'Feedbacks', href: '/admin/feedbacks', icon: MessageSquare },
  ] : [
    { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
    { name: 'Submit Feedback', href: '/feedback', icon: MessageSquare },
    { name: 'My Feedbacks', href: '/my-feedbacks', icon: MessageSquare },
    { name: 'Profile', href: '/profile', icon: UserCircle },
  ];

  return (
    <div className="min-h-screen bg-gradient-secondary">
      <nav className="bg-card/80 backdrop-blur-sm border-b border-border shadow-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold gradient-text">StudentFeedback</span>
              </Link>
              
              <div className="hidden md:block ml-10">
                <div className="flex space-x-8">
                  {navigation.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover-scale button-press ${
                          isActive
                            ? 'bg-gradient-primary text-primary-foreground shadow-glow'
                            : 'text-muted-foreground hover:text-foreground hover:bg-gradient-card hover:shadow-soft'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">{user.name}</span>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  {user.role}
                </span>
              </div>
              <Button
                onClick={handleLogout}
                variant="outline"
                size="sm"
                className="flex items-center space-x-2 hover-scale button-press border-primary/20 hover:bg-primary hover:text-primary-foreground hover:border-primary"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        {children}
      </main>
    </div>
  );
};