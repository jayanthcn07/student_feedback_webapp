import { useState, useEffect } from 'react';
import { Layout } from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getUsers, saveUser } from '@/lib/auth';
import { User } from '@/types';
import { Search, UserCheck, UserX, Trash2, Mail, Calendar, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export const AdminStudents = () => {
  const { toast } = useToast();
  const [students, setStudents] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 10;

  useEffect(() => {
    const allUsers = getUsers();
    const studentUsers = allUsers.filter(user => user.role === 'student');
    setStudents(studentUsers);
  }, []);

  const handleToggleBlock = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const updatedStudent = { ...student, isBlocked: !student.isBlocked };
    saveUser(updatedStudent);
    
    setStudents(students.map(s => s.id === studentId ? updatedStudent : s));
    
    toast({
      title: updatedStudent.isBlocked ? "Student Blocked" : "Student Unblocked",
      description: `${student.name} has been ${updatedStudent.isBlocked ? 'blocked' : 'unblocked'}.`,
    });
  };

  const handleDeleteUser = (studentId: string) => {
    const allUsers = getUsers();
    const updatedUsers = allUsers.filter(user => user.id !== studentId);
    localStorage.setItem('edu_platform_users', JSON.stringify(updatedUsers));
    
    setStudents(students.filter(s => s.id !== studentId));
    
    toast({
      title: "Student Deleted",
      description: "The student account has been permanently deleted.",
      variant: "destructive",
    });
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);
  const startIndex = (currentPage - 1) * studentsPerPage;
  const currentStudents = filteredStudents.slice(startIndex, startIndex + studentsPerPage);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Student Management</h1>
          <p className="text-muted-foreground">Manage student accounts and access permissions</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Search Students</CardTitle>
            <CardDescription>Find students by name or email address</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Students ({filteredStudents.length})</CardTitle>
            <CardDescription>
              {filteredStudents.length === 0 && searchTerm 
                ? 'No students found matching your search'
                : 'All registered student accounts'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentStudents.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No students found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {currentStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-medium text-foreground">{student.name}</h3>
                        <Badge variant={student.isBlocked ? "destructive" : "secondary"}>
                          {student.isBlocked ? 'Blocked' : 'Active'}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                        <div className="flex items-center space-x-1">
                          <Mail className="h-4 w-4" />
                          <span>{student.email}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>Joined {formatDate(student.createdAt)}</span>
                        </div>
                      </div>
                      {student.phone && (
                        <p className="text-sm text-muted-foreground">Phone: {student.phone}</p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant={student.isBlocked ? "default" : "outline"}
                        onClick={() => handleToggleBlock(student.id)}
                      >
                        {student.isBlocked ? (
                          <>
                            <UserCheck className="h-4 w-4 mr-1" />
                            Unblock
                          </>
                        ) : (
                          <>
                            <UserX className="h-4 w-4 mr-1" />
                            Block
                          </>
                        )}
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="outline">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Student Account</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to permanently delete {student.name}'s account? 
                              This action cannot be undone and will remove all associated data.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteUser(student.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete Account
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-4 mt-6">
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