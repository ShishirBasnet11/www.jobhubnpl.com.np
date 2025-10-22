'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Briefcase, MapPin, Clock, User, Search, Home, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';
import { useSocket } from '@/hooks/use-socket';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  jobType: string;
  description: string;
  requirements: string;
  createdAt: string;
}

interface ApplicationForm {
  fullName: string;
  email: string;
  whatsapp: string;
  message: string;
}

interface UserProfile {
  id: string;
  email: string;
  name?: string;
  whatsapp?: string;
  createdAt: string;
}

export default function JobExplorePage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applicationForm, setApplicationForm] = useState<ApplicationForm>({
    fullName: '',
    email: '',
    whatsapp: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showApplicationDialog, setShowApplicationDialog] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  
  const { socket, isConnected } = useSocket();

  useEffect(() => {
    fetchJobs();
    checkAuthStatus();
  }, []);

  // Show connection status
  useEffect(() => {
    if (isConnected) {
      console.log('Real-time updates connected');
      toast.success('Real-time updates enabled');
    }
  }, [isConnected]);

  useEffect(() => {
    if (!socket) return;

    // Listen for real-time job updates
    socket.on('job-added', (newJob: Job) => {
      setJobs(prevJobs => [newJob, ...prevJobs]);
      toast.success('New job posted!');
    });

    socket.on('job-updated', (updatedJob: Job) => {
      setJobs(prevJobs => 
        prevJobs.map(job => 
          job.id === updatedJob.id ? updatedJob : job
        )
      );
      toast.info('Job updated!');
    });

    socket.on('job-deleted', (jobId: string) => {
      setJobs(prevJobs => prevJobs.filter(job => job.id !== jobId));
      toast.info('Job removed!');
    });

    return () => {
      socket.off('job-added');
      socket.off('job-updated');
      socket.off('job-deleted');
    };
  }, [socket]);

  const fetchJobs = async () => {
    try {
      const response = await fetch('/api/jobs');
      if (response.ok) {
        const data = await response.json();
        setJobs(data);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const checkAuthStatus = async () => {
    try {
      // First check if we have user data in localStorage
      const localUser = localStorage.getItem('user');
      if (localUser) {
        try {
          const userData = JSON.parse(localUser);
          setUser(userData);
          // Pre-fill application form with user data
          setApplicationForm({
            fullName: userData.name || '',
            email: userData.email,
            whatsapp: userData.whatsapp || '',
            message: '',
          });
        } catch (e) {
          // Invalid data in localStorage, clear it
          localStorage.removeItem('user');
          localStorage.removeItem('token');
        }
      }

      // Then verify with server
      const response = await fetch('/api/auth/profile');
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        // Update localStorage with fresh data
        localStorage.setItem('user', JSON.stringify(userData));
        // Pre-fill application form with user data
        setApplicationForm({
          fullName: userData.name || '',
          email: userData.email,
          whatsapp: userData.whatsapp || '',
          message: '',
        });
      } else {
        // Server says not authenticated, clear local storage
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
      }
    } catch (error) {
      // User is not logged in or network error, that's okay
      console.log('User not authenticated or network error');
      // Don't clear localStorage on network error, only on auth errors
    } finally {
      setCheckingAuth(false);
    }
  };

  const handleApply = (job: Job) => {
    setSelectedJob(job);
    setShowApplicationDialog(true);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...applicationForm,
          jobId: selectedJob.id,
        }),
      });

      if (response.ok) {
        toast.success('Application submitted successfully!');
        setApplicationForm({ fullName: '', email: '', whatsapp: '', message: '' });
        setShowApplicationDialog(false);
        setSelectedJob(null);
      } else {
        toast.error('Failed to submit application');
      }
    } catch (error) {
      console.error('Error submitting application:', error);
      toast.error('Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setApplicationForm({ fullName: '', email: '', whatsapp: '', message: '' });
      // Clear localStorage
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      toast.success('Logged out successfully!');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Failed to logout');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (loading || checkingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Briefcase className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">JobHub</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Link href="/post-job">
                <Button variant="default" size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Post a Job
                </Button>
              </Link>
              {user ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">
                    Welcome, {user.name || user.email}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    <User className="h-4 w-4 mr-2" />
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-foreground mb-2">Explore Jobs</h2>
          <p className="text-muted-foreground">Discover your next career opportunity</p>
        </div>

        {/* Employer CTA Section */}
        <div className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-6">
          <div className="text-center">
            <h3 className="text-2xl font-bold text-foreground mb-3">Looking for Workers?</h3>
            <p className="text-muted-foreground mb-4 max-w-2xl mx-auto">
              Post your job openings and find the perfect candidates for your company. 
              Reach thousands of job seekers looking for opportunities in Nepal.
            </p>
            <Link href="/post-job">
              <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Briefcase className="h-5 w-5 mr-2" />
                Post Your Job Now
              </Button>
            </Link>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="text-center py-12">
            <Briefcase className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No jobs available</h3>
            <p className="text-muted-foreground">Check back later for new opportunities</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <Card key={job.id} className="bg-card border-border hover:border-primary/50 transition-colors">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg text-foreground line-clamp-2">{job.title}</CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {job.jobType}
                    </Badge>
                  </div>
                  <p className="text-primary font-medium">{job.company}</p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-1" />
                    {job.location}
                  </div>
                  {job.salary && (
                    <div className="flex items-center text-sm text-muted-foreground">
                      <span className="h-4 w-4 mr-1 flex items-center justify-center text-xs font-bold">₹</span>
                      {job.salary}
                    </div>
                  )}
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-4 w-4 mr-1" />
                    Posted {formatDate(job.createdAt)}
                  </div>
                  <Separator />
                  <div className="flex space-x-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="flex-1" onClick={() => setSelectedJob(job)}>
                          View Details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle className="text-foreground">{job.title}</DialogTitle>
                          <p className="text-primary font-medium">{job.company}</p>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-sm text-muted-foreground">Location</Label>
                              <p className="flex items-center text-foreground">
                                <MapPin className="h-4 w-4 mr-1" />
                                {job.location}
                              </p>
                            </div>
                            {job.salary && (
                              <div>
                                <Label className="text-sm text-muted-foreground">Salary</Label>
                                <p className="flex items-center text-foreground">
                                  <span className="h-4 w-4 mr-1 flex items-center justify-center text-xs font-bold">₹</span>
                                  {job.salary}
                                </p>
                              </div>
                            )}
                          </div>
                          <div>
                            <Label className="text-sm text-muted-foreground">Job Type</Label>
                            <Badge variant="secondary" className="mt-1">{job.jobType}</Badge>
                          </div>
                          <div>
                            <Label className="text-sm text-muted-foreground">Description</Label>
                            <p className="text-foreground mt-1 whitespace-pre-wrap">{job.description}</p>
                          </div>
                          <div>
                            <Label className="text-sm text-muted-foreground">Requirements</Label>
                            <p className="text-foreground mt-1 whitespace-pre-wrap">{job.requirements}</p>
                          </div>
                          <Button 
                            onClick={() => handleApply(job)} 
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            Apply Now
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button 
                      onClick={() => handleApply(job)} 
                      className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Apply Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Application Dialog */}
      <Dialog open={showApplicationDialog} onOpenChange={setShowApplicationDialog}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-foreground">
              Apply for {selectedJob?.title}
            </DialogTitle>
            <p className="text-primary">{selectedJob?.company}</p>
          </DialogHeader>
          <form onSubmit={handleSubmitApplication} className="space-y-4">
            <div>
              <Label htmlFor="fullName" className="text-foreground">Full Name *</Label>
              <Input
                id="fullName"
                value={applicationForm.fullName}
                onChange={(e) => setApplicationForm({ ...applicationForm, fullName: e.target.value })}
                required
                className="bg-background border-border text-foreground"
                readOnly={!!user}
                placeholder={user ? "" : "Enter your full name"}
              />
              {user && (
                <p className="text-xs text-muted-foreground mt-1">
                  Filled from your profile
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="email" className="text-foreground">Email *</Label>
              <Input
                id="email"
                type="email"
                value={applicationForm.email}
                onChange={(e) => setApplicationForm({ ...applicationForm, email: e.target.value })}
                required
                className="bg-background border-border text-foreground"
                readOnly={!!user}
                placeholder={user ? "" : "Enter your email"}
              />
              {user && (
                <p className="text-xs text-muted-foreground mt-1">
                  Filled from your profile
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="whatsapp" className="text-foreground">WhatsApp Number *</Label>
              <Input
                id="whatsapp"
                value={applicationForm.whatsapp}
                onChange={(e) => setApplicationForm({ ...applicationForm, whatsapp: e.target.value })}
                required
                className="bg-background border-border text-foreground"
                readOnly={!!user}
                placeholder={user ? "" : "Enter your WhatsApp number"}
              />
              {user && (
                <p className="text-xs text-muted-foreground mt-1">
                  Filled from your profile
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="message" className="text-foreground">Message (Optional)</Label>
              <Textarea
                id="message"
                value={applicationForm.message}
                onChange={(e) => setApplicationForm({ ...applicationForm, message: e.target.value })}
                rows={3}
                className="bg-background border-border text-foreground"
              />
            </div>
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowApplicationDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around py-2">
            <div className="flex flex-col items-center p-2 text-primary">
              <Search className="h-6 w-6" />
              <span className="text-xs mt-1">Explore</span>
            </div>
            <Link href="/profile" className="flex flex-col items-center p-2 text-muted-foreground hover:text-primary">
              <User className="h-6 w-6" />
              <span className="text-xs mt-1">Profile</span>
            </Link>
          </div>
        </div>
      </nav>
    </div>
  );
}