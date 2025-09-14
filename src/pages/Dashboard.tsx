import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { BookOpen, MessageSquare, Star, TrendingUp, Users, BarChart3 } from 'lucide-react';
import { getFeedbacksByStudent, getDashboardStats, getCourses } from '@/lib/storage';
import { useEffect, useState } from 'react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    if (user?.role === 'student') {
      const feedbacks = getFeedbacksByStudent(user.id);
      const courses = getCourses();
      setStats({
        totalFeedbacks: feedbacks.length,
        totalCourses: courses.length,
        averageRating: feedbacks.length > 0 
          ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length 
          : 0,
      });
    } else if (user?.role === 'admin') {
      setStats(getDashboardStats());
    }
  }, [user]);

  if (!user || !stats) return null;

  if (user.role === 'admin') {
    return (
      <Layout>
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Overview of platform activity and statistics</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.1s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Feedbacks</CardTitle>
                <MessageSquare className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold gradient-text">{stats.totalFeedbacks}</div>
              </CardContent>
            </Card>

            <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.2s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Students</CardTitle>
                <Users className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold gradient-text">{stats.totalStudents}</div>
              </CardContent>
            </Card>

            <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.3s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                <Star className="h-4 w-4 text-accent fill-current" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold gradient-text">{stats.averageRating.toFixed(1)}</div>
              </CardContent>
            </Card>

            <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.4s'}}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Platform Health</CardTitle>
                <TrendingUp className="h-4 w-4 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-accent">Excellent</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common administrative tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to="/admin/students">
                  <Button className="w-full justify-start" variant="outline">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Students
                  </Button>
                </Link>
                <Link to="/admin/courses">
                  <Button className="w-full justify-start" variant="outline">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Manage Courses
                  </Button>
                </Link>
                <Link to="/admin/feedbacks">
                  <Button className="w-full justify-start" variant="outline">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    View All Feedbacks
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Course Ratings</CardTitle>
                <CardDescription>Average ratings by course</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getCourses().slice(0, 5).map(course => (
                    <div key={course.id} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{course.name}</span>
                      <div className="flex items-center space-x-2">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm">
                          {stats.courseRatings[course.id]?.toFixed(1) || 'N/A'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user.name}!</h1>
          <p className="text-muted-foreground">Track your feedback activity and course engagement</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.1s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">My Feedbacks</CardTitle>
              <MessageSquare className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold gradient-text">{stats.totalFeedbacks}</div>
              <p className="text-xs text-muted-foreground">Total submitted</p>
            </CardContent>
          </Card>

          <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.2s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Courses</CardTitle>
              <BookOpen className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold gradient-text">{stats.totalCourses}</div>
              <p className="text-xs text-muted-foreground">Ready for feedback</p>
            </CardContent>
          </Card>

          <Card className="hover-lift bg-gradient-card animate-fade-in" style={{animationDelay: '0.3s'}}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-accent fill-current" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold gradient-text">{stats.averageRating.toFixed(1)}</div>
              <p className="text-xs text-muted-foreground">Your ratings</p>
            </CardContent>
          </Card>
        </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="hover-lift bg-gradient-card animate-slide-up" style={{animationDelay: '0.4s'}}>
              <CardHeader>
                <CardTitle className="gradient-text">Quick Actions</CardTitle>
                <CardDescription>What would you like to do today?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to="/feedback">
                  <Button className="w-full justify-start hover-scale button-press">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Submit New Feedback
                  </Button>
                </Link>
                <Link to="/my-feedbacks">
                  <Button className="w-full justify-start hover-scale button-press" variant="outline">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    View My Feedbacks
                  </Button>
                </Link>
                <Link to="/profile">
                  <Button className="w-full justify-start hover-scale button-press" variant="outline">
                    <Users className="mr-2 h-4 w-4" />
                    Update Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover-lift bg-gradient-card animate-slide-up" style={{animationDelay: '0.5s'}}>
              <CardHeader>
                <CardTitle className="gradient-text">Platform Guidelines</CardTitle>
                <CardDescription>Tips for effective feedback</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm space-y-2">
                  <p>• Provide specific, constructive feedback</p>
                  <p>• Rate courses based on content quality and delivery</p>
                  <p>• Be respectful and professional in your comments</p>
                  <p>• Update your feedback if your experience changes</p>
                </div>
              </CardContent>
            </Card>
        </div>
      </div>
    </Layout>
  );
};