import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getCourses, saveFeedback } from '@/lib/storage';
import { Course, Feedback } from '@/types';
import { Star, AlertCircle, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export const SubmitFeedback = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [formData, setFormData] = useState({
    courseId: '',
    rating: 0,
    message: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setCourses(getCourses());
  }, []);

  const handleRatingClick = (rating: number) => {
    setFormData({ ...formData, rating });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.courseId) {
      setError('Please select a course');
      return;
    }
    if (formData.rating === 0) {
      setError('Please provide a rating');
      return;
    }
    if (!formData.message.trim()) {
      setError('Please provide feedback message');
      return;
    }

    if (!user) return;

    setIsLoading(true);

    try {
      const selectedCourse = courses.find(c => c.id === formData.courseId);
      const feedback: Feedback = {
        id: `feedback_${Date.now()}`,
        studentId: user.id,
        studentName: user.name,
        courseId: formData.courseId,
        courseName: selectedCourse?.name || '',
        rating: formData.rating,
        message: formData.message.trim(),
        createdAt: new Date().toISOString(),
      };

      saveFeedback(feedback);
      
      toast({
        title: "Feedback Submitted",
        description: "Your feedback has been successfully submitted.",
      });

      navigate('/my-feedbacks');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const getRatingText = (rating: number) => {
    const texts = {
      1: 'Poor',
      2: 'Fair',
      3: 'Good',
      4: 'Very Good',
      5: 'Excellent'
    };
    return texts[rating as keyof typeof texts] || '';
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Submit Course Feedback</h1>
          <p className="text-muted-foreground">Share your experience and help improve our courses</p>
        </div>

        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Course Feedback Form</CardTitle>
            <CardDescription>
              Your feedback is valuable and helps us maintain high teaching standards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="course">Select Course</Label>
                <Select value={formData.courseId} onValueChange={(value) => setFormData({ ...formData, courseId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a course to provide feedback for" />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id}>
                        <div>
                          <div className="font-medium">{course.name}</div>
                          <div className="text-sm text-muted-foreground">{course.code}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Overall Rating</Label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => handleRatingClick(star)}
                      className={`p-1 rounded transition-colors ${
                        star <= formData.rating
                          ? 'text-yellow-500 hover:text-yellow-600'
                          : 'text-muted-foreground hover:text-yellow-400'
                      }`}
                    >
                      <Star
                        className={`h-8 w-8 ${
                          star <= formData.rating ? 'fill-current' : ''
                        }`}
                      />
                    </button>
                  ))}
                  {formData.rating > 0 && (
                    <span className="ml-4 text-sm font-medium text-foreground">
                      {formData.rating}/5 - {getRatingText(formData.rating)}
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Feedback Message</Label>
                <Textarea
                  id="message"
                  placeholder="Share your thoughts about the course content, teaching quality, assignments, and overall experience..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={6}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">
                  Minimum 10 characters. Be specific and constructive in your feedback.
                </p>
              </div>

              <div className="flex space-x-4">
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? 'Submitting...' : 'Submit Feedback'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/my-feedbacks')}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle className="text-lg">Feedback Guidelines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>• <strong>Be Honest:</strong> Share your genuine experience with the course</p>
            <p>• <strong>Be Specific:</strong> Mention particular aspects that worked well or need improvement</p>
            <p>• <strong>Be Constructive:</strong> Suggest improvements rather than just pointing out problems</p>
            <p>• <strong>Be Respectful:</strong> Maintain a professional tone throughout your feedback</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};