import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getFeedbacks, saveFeedback } from '@/lib/storage';
import { Feedback } from '@/types';
import { Star, AlertCircle, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

export const EditFeedback = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { id } = useParams<{ id: string }>();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [formData, setFormData] = useState({
    rating: 0,
    message: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (id && user) {
      const allFeedbacks = getFeedbacks();
      const targetFeedback = allFeedbacks.find(f => f.id === id && f.studentId === user.id);
      
      if (targetFeedback) {
        setFeedback(targetFeedback);
        setFormData({
          rating: targetFeedback.rating,
          message: targetFeedback.message,
        });
      } else {
        navigate('/my-feedbacks');
      }
    }
  }, [id, user, navigate]);

  const handleRatingClick = (rating: number) => {
    setFormData({ ...formData, rating });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.rating === 0) {
      setError('Please provide a rating');
      return;
    }
    if (!formData.message.trim()) {
      setError('Please provide feedback message');
      return;
    }

    if (!feedback) return;

    setIsLoading(true);

    try {
      const updatedFeedback: Feedback = {
        ...feedback,
        rating: formData.rating,
        message: formData.message.trim(),
        updatedAt: new Date().toISOString(),
      };

      saveFeedback(updatedFeedback);
      
      toast({
        title: "Feedback Updated",
        description: "Your feedback has been successfully updated.",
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

  if (!feedback) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Feedback</h1>
          <p className="text-muted-foreground">Update your feedback for {feedback.courseName}</p>
        </div>

        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>Update Your Feedback</CardTitle>
            <CardDescription>
              Modify your rating and comments for this course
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
                <Label>Course</Label>
                <div className="p-3 bg-muted rounded-md">
                  <div className="font-medium">{feedback.courseName}</div>
                  <div className="text-sm text-muted-foreground">
                    Originally submitted on {new Date(feedback.createdAt).toLocaleDateString()}
                  </div>
                </div>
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
                  <Save className="mr-2 h-4 w-4" />
                  {isLoading ? 'Updating...' : 'Update Feedback'}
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
      </div>
    </Layout>
  );
};