import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getFeedbacks, getCourses, exportFeedbacksToCSV } from '@/lib/storage';
import { getUsers } from '@/lib/auth';
import { Feedback, Course, User, FeedbackFilter } from '@/types';
import { Search, Download, Star, Calendar, Filter, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const AdminFeedbacks = () => {
  const { toast } = useToast();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FeedbackFilter>({});
  const [currentPage, setCurrentPage] = useState(1);
  const feedbacksPerPage = 10;

  useEffect(() => {
    setFeedbacks(getFeedbacks().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setCourses(getCourses());
    const allUsers = getUsers();
    setStudents(allUsers.filter(user => user.role === 'student'));
  }, []);

  const handleExportCSV = () => {
    try {
      const csvContent = exportFeedbacksToCSV();
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `feedbacks_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Export Successful",
        description: "Feedback data has been exported to CSV file.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Unable to export feedback data.",
        variant: "destructive",
      });
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    const matchesSearch = 
      feedback.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feedback.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feedback.message.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCourse = !filters.course || feedback.courseId === filters.course;
    const matchesRating = !filters.rating || feedback.rating === filters.rating;
    const matchesStudent = !filters.student || feedback.studentId === filters.student;
    
    return matchesSearch && matchesCourse && matchesRating && matchesStudent;
  });

  const totalPages = Math.ceil(filteredFeedbacks.length / feedbacksPerPage);
  const startIndex = (currentPage - 1) * feedbacksPerPage;
  const currentFeedbacks = filteredFeedbacks.slice(startIndex, startIndex + feedbacksPerPage);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'bg-accent text-accent-foreground';
    if (rating >= 3) return 'bg-primary text-primary-foreground';
    if (rating >= 2) return 'bg-warning text-warning-foreground';
    return 'bg-destructive text-destructive-foreground';
  };

  const clearFilters = () => {
    setFilters({});
    setSearchTerm('');
    setCurrentPage(1);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Feedback Management</h1>
            <p className="text-muted-foreground">View and analyze all student feedback submissions</p>
          </div>
          <Button onClick={handleExportCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Search & Filter</span>
            </CardTitle>
            <CardDescription>Find specific feedback by student, course, or content</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by student name, course, or feedback content..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select 
                value={filters.course || ''} 
                onValueChange={(value) => setFilters({ ...filters, course: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Courses</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.code} - {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select 
                value={filters.rating?.toString() || ''} 
                onValueChange={(value) => setFilters({ ...filters, rating: value ? parseInt(value) : undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Ratings</SelectItem>
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <SelectItem key={rating} value={rating.toString()}>
                      {rating} Star{rating !== 1 ? 's' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select 
                value={filters.student || ''} 
                onValueChange={(value) => setFilters({ ...filters, student: value || undefined })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Filter by student" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Students</SelectItem>
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Feedback List */}
        <Card>
          <CardHeader>
            <CardTitle>Feedback Submissions ({filteredFeedbacks.length})</CardTitle>
            <CardDescription>
              {filteredFeedbacks.length === 0 && (searchTerm || Object.keys(filters).length > 0)
                ? 'No feedback found matching your criteria'
                : 'All feedback submissions from students'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentFeedbacks.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {filteredFeedbacks.length === 0 && (searchTerm || Object.keys(filters).length > 0)
                    ? 'No feedback matches your search criteria.'
                    : 'No feedback submissions yet.'
                  }
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {currentFeedbacks.map((feedback) => (
                  <div
                    key={feedback.id}
                    className="border border-border rounded-lg p-6 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold text-lg text-foreground">{feedback.courseName}</h3>
                          <Badge className={getRatingColor(feedback.rating)}>
                            {feedback.rating}/5
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <span className="font-medium">{feedback.studentName}</span>
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(feedback.createdAt)}</span>
                          </div>
                          {feedback.updatedAt && (
                            <span className="text-xs">
                              (Updated: {formatDate(feedback.updatedAt)})
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < feedback.rating
                                ? 'text-yellow-500 fill-current'
                                : 'text-muted-foreground'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <div className="prose prose-sm max-w-none">
                      <p className="text-foreground leading-relaxed">{feedback.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-4 mt-8">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};