'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Briefcase, Plus, Edit, Trash2, Users, LogOut, Shield, Eye, UserPlus, Key, Copy, CheckCircle, RefreshCw, Clock } from 'lucide-react';
import { toast } from 'sonner';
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
  isActive: boolean;
  createdAt: string;
}

interface Application {
  id: string;
  fullName: string;
  email: string;
  whatsapp: string;
  message?: string;
  createdAt: string;
  job: {
    title: string;
    company: string;
  };
}

interface EmployerJobPost {
  id: string;
  companyName: string;
  companyEmail: string;
  companyWhatsapp: string;
  jobTitle: string;
  jobType: string;
  numberOfWorkers: number;
  jobDescription: string;
  jobRequirements?: string;
  location?: string;
  salary?: string;
  status: string;
  createdAt: string;
}

interface UnifiedJob {
  id: string;
  title: string;
  company: string;
  location?: string;
  salary?: string;
  jobType: string;
  description: string;
  requirements: string;
  status: string;
  source: 'direct' | 'employer';
  createdAt: string;
  updatedAt: string;
  // Additional fields for compatibility
  companyName: string;
  companyEmail: string | null;
  companyWhatsapp: string | null;
  numberOfWorkers: number;
  jobDescription: string;
  jobRequirements: string;
}

interface UserInfo {
  id: string;
  email: string;
  name: string | null;
  password: string;
  whatsapp: string | null;
  createdAt: string;
  _count: {
    applications: number;
  };
}

interface UserForm {
  email: string;
  name: string;
  password: string;
  whatsapp: string;
}

interface JobForm {
  title: string;
  company: string;
  location: string;
  salary: string;
  jobType: string;
  description: string;
  requirements: string;
}

export default function AdminDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [employerJobPosts, setEmployerJobPosts] = useState<EmployerJobPost[]>([]);
  const [allJobs, setAllJobs] = useState<UnifiedJob[]>([]);
  const [jobsSummary, setJobsSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showJobDialog, setShowJobDialog] = useState(false);
  const [showAllJobsDialog, setShowAllJobsDialog] = useState(false);
  const [showUnifiedJobsDialog, setShowUnifiedJobsDialog] = useState(false);
  const [showEmployerJobsDialog, setShowEmployerJobsDialog] = useState(false);
  const [showAllApplicationsDialog, setShowAllApplicationsDialog] = useState(false);
  const [showUsersDialog, setShowUsersDialog] = useState(false);
  const [showCreateUserDialog, setShowCreateUserDialog] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [copiedPassword, setCopiedPassword] = useState<string | null>(null);
  const [expandedDescriptions, setExpandedDescriptions] = useState<Set<string>>(new Set());
  const [jobForm, setJobForm] = useState<JobForm>({
    title: '',
    company: '',
    location: '',
    salary: '',
    jobType: '',
    description: '',
    requirements: '',
  });
  const [userForm, setUserForm] = useState<UserForm>({
    email: '',
    name: '',
    password: '',
    whatsapp: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  
  const { socket, isConnected } = useSocket();

  // Show connection status
  useEffect(() => {
    if (isConnected) {
      console.log('Real-time updates connected');
    } else {
      console.log('Real-time updates disconnected');
    }
  }, [isConnected]);

  useEffect(() => {
    checkAdminAuth();
    // Initial fetch only - WebSocket will handle subsequent updates
    fetchJobs();
    fetchApplications();
    fetchUsers();
    fetchEmployerJobPosts();
    fetchAllJobs();
  }, []);

  // Show connection status
  useEffect(() => {
    if (socket) {
      console.log('Admin real-time updates connected');
      toast.success('Admin real-time updates enabled');
    }
  }, [socket]);

  useEffect(() => {
    if (!socket) return;

    // Join admin updates room
    socket.emit('join-admin-room');

    // Listen for new applications
    socket.on('application-added', (newApplication: Application) => {
      setApplications(prevApps => [newApplication, ...prevApps]);
      toast.success('New application received!');
    });

    // Listen for new employer job posts
    socket.on('employer-job-added', (newJobPost: EmployerJobPost) => {
      setEmployerJobPosts(prevPosts => [newJobPost, ...prevPosts]);
      fetchAllJobs(); // Refresh unified jobs
      toast.success('New job post submitted for review!');
    });

    // Listen for employer job post updates
    socket.on('employer-job-updated', (updatedJobPost: EmployerJobPost) => {
      console.log('WebSocket: employer-job-updated received:', updatedJobPost);
      setEmployerJobPosts(prevPosts => {
        console.log('Previous employer posts:', prevPosts);
        const updatedPosts = prevPosts.map(post => 
          post.id === updatedJobPost.id ? updatedJobPost : post
        );
        console.log('Updated employer posts:', updatedPosts);
        return updatedPosts;
      });
      fetchAllJobs(); // Refresh unified jobs
      toast.info(`Job post ${updatedJobPost.status}!`);
    });

    // Listen for employer job post deletions
    socket.on('employer-job-deleted', (deletedPostId: string) => {
      setEmployerJobPosts(prevPosts => 
        prevPosts.filter(post => post.id !== deletedPostId)
      );
      fetchAllJobs(); // Refresh unified jobs
      toast.info('Job post deleted!');
      // Refresh data to include the deletion record
      fetchAllJobs();
    });

    // Listen for job updates (for admin dashboard)
    socket.on('job-added', (newJob: Job) => {
      setJobs(prevJobs => [newJob, ...prevJobs]);
      fetchAllJobs(); // Refresh unified jobs
      toast.success('New job posted!');
    });

    socket.on('job-updated', (updatedJob: Job) => {
      setJobs(prevJobs => 
        prevJobs.map(job => 
          job.id === updatedJob.id ? updatedJob : job
        )
      );
      fetchAllJobs(); // Refresh unified jobs
      toast.info('Job updated!');
    });

    socket.on('job-deleted', (jobId: string) => {
      setJobs(prevJobs => prevJobs.filter(job => job.id !== jobId));
      fetchAllJobs(); // Refresh unified jobs
      toast.info('Job deleted!');
    });

    return () => {
      socket.off('application-added');
      socket.off('employer-job-added');
      socket.off('employer-job-updated');
      socket.off('employer-job-deleted');
      socket.off('approval-history-updated');
      socket.off('job-added');
      socket.off('job-updated');
      socket.off('job-deleted');
    };
  }, [socket]);

  const checkAdminAuth = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin');
    }
  };

  const fetchJobs = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/jobs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setJobs(data);
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/applications', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setApplications(data);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to fetch applications');
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    }
  };

  const fetchEmployerJobPosts = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/employer-jobs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched employer job posts:', data);
        const pendingPosts = data.filter(post => post.status === 'pending');
        console.log('Pending posts:', pendingPosts);
        setEmployerJobPosts(data);
      }
    } catch (error) {
      console.error('Error fetching employer job posts:', error);
      toast.error('Failed to fetch employer job posts');
    }
  };

  const fetchAllJobs = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/all-jobs', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setAllJobs(data.jobs);
        setJobsSummary(data.summary);
        
        // Debug: Log the jobs data to see what we have
        console.log('All jobs loaded:', data.jobs);
        console.log('Pending employer jobs:', data.jobs.filter(job => job.source === 'employer' && job.status === 'pending'));
      }
    } catch (error) {
      console.error('Error fetching all jobs:', error);
      toast.error('Failed to fetch all jobs');
    }
  };

  const handleApproveJobPost = async (postId: string) => {
    console.log('Approve button clicked for post:', postId);
    console.log('postId type:', typeof postId);
    console.log('postId value:', JSON.stringify(postId));
    
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Admin token:', token ? 'exists' : 'missing');
      
      if (!token) {
        toast.error('Admin authentication required');
        return;
      }
      
      const requestBody = {
        postId: postId,
        status: 'approved'
      };
      console.log('Request body (before stringify):', requestBody);
      console.log('Request body (stringified):', JSON.stringify(requestBody));
      
      const response = await fetch('/api/admin/employer-jobs', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      console.log('Approve response status:', response.status);
      console.log('Approve response ok:', response.ok);
      
      // Parse response safely
      let result;
      try {
        result = await response.json();
        console.log('Approve response parsed:', result);
      } catch (parseError) {
        console.error('Failed to parse response JSON:', parseError);
        result = null;
      }
      
      if (response.ok) {
        console.log('Approval successful - showing success toast');
        toast.success(result?.message || 'Job post approved successfully!');
        // Refresh data to ensure UI updates
        fetchAllJobs(); // Refresh unified jobs
        fetchEmployerJobPosts(); // Refresh employer jobs list
        
        // Fallback: Force refresh after a short delay to ensure UI updates
        setTimeout(() => {
          console.log('Fallback refresh triggered');
          fetchEmployerJobPosts();
        }, 1000);
      } else {
        console.error('Approval failed - showing error toast');
        toast.error(result?.error || result?.message || 'Failed to approve job post');
      }
    } catch (error) {
      console.error('Network error approving job post:', error);
      toast.error('Network error approving job post');
    }
  };

  const handleRejectJobPost = async (postId: string) => {
    console.log('Reject button clicked for post:', postId);
    console.log('postId type:', typeof postId);
    console.log('postId value:', JSON.stringify(postId));
    
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Admin token:', token ? 'exists' : 'missing');
      
      if (!token) {
        toast.error('Admin authentication required');
        return;
      }
      
      const requestBody = {
        postId: postId,
        status: 'rejected'
      };
      console.log('Request body (before stringify):', requestBody);
      console.log('Request body (stringified):', JSON.stringify(requestBody));
      
      const response = await fetch('/api/admin/employer-jobs', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      console.log('Reject response status:', response.status);
      console.log('Reject response ok:', response.ok);
      
      // Parse response safely
      let result;
      try {
        result = await response.json();
        console.log('Reject response parsed:', result);
      } catch (parseError) {
        console.error('Failed to parse response JSON:', parseError);
        result = null;
      }
      
      if (response.ok) {
        console.log('Rejection successful - showing success toast');
        toast.success(result?.message || 'Job post rejected successfully!');
        // Refresh data to ensure UI updates
        fetchAllJobs(); // Refresh unified jobs
        fetchEmployerJobPosts(); // Refresh employer jobs list
        
        // Fallback: Force refresh after a short delay to ensure UI updates
        setTimeout(() => {
          console.log('Fallback refresh triggered');
          fetchEmployerJobPosts();
        }, 1000);
      } else {
        console.error('Rejection failed - showing error toast');
        toast.error(result?.error || result?.message || 'Failed to reject job post');
      }
    } catch (error) {
      console.error('Network error rejecting job post:', error);
      toast.error('Network error rejecting job post');
    }
  };

  const handleDeleteJobPost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this job post? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admin/employer-jobs?postId=${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success('Job post deleted successfully!');
        // Remove from local state immediately
        setEmployerJobPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
        // Refresh data to show updated state
        fetchAllJobs();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete job post');
      }
    } catch (error) {
      console.error('Error deleting job post:', error);
      toast.error('Error deleting job post');
    }
  };

  const handleRecoverJobPost = async (historyId: string) => {
    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        toast.error('Admin authentication required');
        return;
      }
      
      const response = await fetch('/api/admin/recover-job', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          historyId: historyId
        }),
      });
      
      if (response.ok) {
        const result = await response.json();
        toast.success('Job post recovered successfully!');
        // Refresh data to show the recovered post
        fetchEmployerJobPosts();
        fetchAllJobs();
      } else {
        const error = await response.json();
        console.error('Recover error response:', error);
        toast.error(error.error || 'Failed to recover job post');
      }
    } catch (error) {
      console.error('Error recovering job post:', error);
      toast.error('Error recovering job post');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admin');
  };

  const toggleDescriptionExpansion = (postId: string) => {
    setExpandedDescriptions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(jobForm),
      });

      if (response.ok) {
        const newJob = await response.json();
        toast.success('Job created successfully!');
        
        setJobForm({
          title: '',
          company: '',
          location: '',
          salary: '',
          jobType: '',
          description: '',
          requirements: '',
        });
        setShowJobDialog(false);
        // No need to fetchJobs() - WebSocket will handle the update
      } else {
        toast.error('Failed to create job');
      }
    } catch (error) {
      console.error('Error creating job:', error);
      toast.error('Failed to create job');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditJob = (job: Job) => {
    setEditingJob(job);
    setJobForm({
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary || '',
      jobType: job.jobType,
      description: job.description,
      requirements: job.requirements,
    });
    setShowJobDialog(true);
  };

  const handleUpdateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;

    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admin/jobs/${editingJob.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(jobForm),
      });

      if (response.ok) {
        const updatedJob = await response.json();
        toast.success('Job updated successfully!');
        
        // Emit WebSocket event for real-time update
        if (socket) {
          socket.emit('job-updated', updatedJob);
        }
        
        setEditingJob(null);
        setJobForm({
          title: '',
          company: '',
          location: '',
          salary: '',
          jobType: '',
          description: '',
          requirements: '',
        });
        setShowJobDialog(false);
        // No need to fetchJobs() - WebSocket will handle the update
      } else {
        toast.error('Failed to update job');
      }
    } catch (error) {
      console.error('Error updating job:', error);
      toast.error('Failed to update job');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job?')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admin/jobs/${jobId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success('Job deleted successfully!');
        // No need to fetchJobs() - WebSocket will handle the update
      } else {
        toast.error('Failed to delete job');
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      toast.error('Failed to delete job');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(userForm),
      });

      if (response.ok) {
        const newUser = await response.json();
        toast.success('User created successfully!');
        
        setUserForm({
          email: '',
          name: '',
          password: '',
          whatsapp: '',
        });
        setShowCreateUserDialog(false);
        fetchUsers(); // Refresh users list
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error('Failed to create user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their applications.')) return;

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`/api/admin/users?id=${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        toast.success('User deleted successfully!');
        fetchUsers(); // Refresh users list
      } else {
        toast.error('Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Failed to delete user');
    }
  };

  const copyToClipboard = async (text: string, type: 'password' | 'email') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPassword(text);
      toast.success(`${type === 'password' ? 'Password' : 'Email'} copied to clipboard!`);
      setTimeout(() => setCopiedPassword(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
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

  const testAdminAuth = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      console.log('Checking admin auth...');
      console.log('Token exists:', !!token);
      console.log('Token value:', token);
      
      if (!token) {
        toast.error('No admin token found');
        return;
      }
      
      const response = await fetch('/api/admin/employer-jobs', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      console.log('Auth check response status:', response.status);
      console.log('Auth check response ok:', response.ok);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Auth check successful, data:', data);
        toast.success('Admin authentication working!');
      } else {
        const error = await response.json();
        console.error('Auth check failed:', error);
        toast.error('Admin authentication failed: ' + (error.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Auth check error:', error);
      toast.error('Auth check error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-sm text-muted-foreground">Manage jobs, applications, and users</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUsersDialog(true)}
              >
                <Users className="h-4 w-4 mr-2" />
                Manage Users
              </Button>
              <Link href="/">
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-2" />
                  View Site
                </Button>
              </Link>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Status Bar */}
      <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
        <div className="container mx-auto">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {isConnected ? '● Connected' : '● Disconnected'}
              </span>
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                {employerJobPosts.filter(post => post.status === 'pending').length} Pending Reviews
              </span>
              <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                {allJobs.length} Total Jobs
              </span>
              <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
                {applications.length} Applications
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-3 md:grid-cols-2">
          {/* Jobs Management */}
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground flex items-center">
                  <Briefcase className="h-5 w-5 mr-2" />
                  All Jobs ({jobsSummary?.total || 0})
                </CardTitle>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowUnifiedJobsDialog(true)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View All
                  </Button>
                  <Dialog open={showJobDialog} onOpenChange={setShowJobDialog}>
                    <DialogTrigger asChild>
                      <Button 
                        onClick={() => {
                          setEditingJob(null);
                          setJobForm({
                            title: '',
                            company: '',
                            location: '',
                            salary: '',
                            jobType: '',
                            description: '',
                            requirements: '',
                          });
                        }}
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Job
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-foreground">
                          {editingJob ? 'Edit Job' : 'Create New Job'}
                        </DialogTitle>
                      </DialogHeader>
                      <form onSubmit={editingJob ? handleUpdateJob : handleCreateJob} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="title" className="text-foreground">Job Title *</Label>
                            <Input
                              id="title"
                              value={jobForm.title}
                              onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                              required
                              className="bg-background border-border text-foreground"
                            />
                          </div>
                          <div>
                            <Label htmlFor="company" className="text-foreground">Company *</Label>
                            <Input
                              id="company"
                              value={jobForm.company}
                              onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                              required
                              className="bg-background border-border text-foreground"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="location" className="text-foreground">Location *</Label>
                            <Input
                              id="location"
                              value={jobForm.location}
                              onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                              required
                              className="bg-background border-border text-foreground"
                            />
                          </div>
                          <div>
                            <Label htmlFor="salary" className="text-foreground">Salary (NPR)</Label>
                            <Input
                              id="salary"
                              type="text"
                              value={jobForm.salary}
                              onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                              placeholder="e.g., NPR 30,000 or NPR 25,000 - 35,000"
                              className="bg-background border-border text-foreground"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              Enter salary in Nepalese Rupees (NPR)
                            </p>
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="jobType" className="text-foreground">Job Type *</Label>
                          <Select value={jobForm.jobType} onValueChange={(value) => setJobForm({ ...jobForm, jobType: value })}>
                            <SelectTrigger className="bg-background border-border text-foreground">
                              <SelectValue placeholder="Select job type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Full-time">Full-time</SelectItem>
                              <SelectItem value="Part-time">Part-time</SelectItem>
                              <SelectItem value="Contract">Contract</SelectItem>
                              <SelectItem value="Freelance">Freelance</SelectItem>
                              <SelectItem value="Internship">Internship</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="description" className="text-foreground">Description *</Label>
                          <Textarea
                            id="description"
                            value={jobForm.description}
                            onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                            required
                            rows={4}
                            className="bg-background border-border text-foreground"
                          />
                        </div>
                        <div>
                          <Label htmlFor="requirements" className="text-foreground">Requirements *</Label>
                          <Textarea
                            id="requirements"
                            value={jobForm.requirements}
                            onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                            required
                            rows={4}
                            className="bg-background border-border text-foreground"
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowJobDialog(false)}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            {isSubmitting ? 'Saving...' : (editingJob ? 'Update Job' : 'Create Job')}
                          </Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {jobsSummary && (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{jobsSummary.active}</div>
                    <div className="text-sm text-muted-foreground">Active</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-yellow-600">{jobsSummary.pending}</div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-red-600">{jobsSummary.rejected}</div>
                    <div className="text-sm text-muted-foreground">Rejected</div>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{jobsSummary.employerJobs}</div>
                    <div className="text-sm text-muted-foreground">Employer Posts</div>
                  </div>
                </div>
              )}
              <div className="space-y-3 max-h-64 overflow-y-auto">
                <p className="text-sm text-muted-foreground text-center">
                  Recent jobs ({jobs.length})
                </p>
                {jobs.length === 0 ? (
                  <div className="text-center py-8">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">No jobs posted yet</p>
                    <p className="text-sm text-muted-foreground">Click "Add Job" to create your first job posting</p>
                  </div>
                ) : (
                  jobs.slice(0, 3).map((job) => (
                    <div key={job.id} className="border border-border rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{job.title}</h3>
                          <p className="text-primary text-sm">{job.company}</p>
                          <p className="text-muted-foreground text-sm">{job.location}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant={job.isActive ? 'default' : 'secondary'}>
                              {job.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                            <Badge variant="outline">{job.jobType}</Badge>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditJob(job)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteJob(job.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Applications */}
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Recent Applications ({applications.length})
                </CardTitle>
                {applications.length > 10 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAllApplicationsDialog(true)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View All
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {applications.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">No applications yet</p>
                    <p className="text-sm text-muted-foreground">Applications will appear here when candidates apply for jobs</p>
                  </div>
                ) : (
                  applications.slice(0, 10).map((application) => (
                    <div key={application.id} className="border border-border rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{application.fullName}</h3>
                          <p className="text-primary text-sm">{application.job.title}</p>
                          <p className="text-muted-foreground text-sm">{application.job.company}</p>
                          <p className="text-muted-foreground text-xs mt-1">
                            Applied on {formatDate(application.createdAt)}
                          </p>
                        </div>
                      </div>
                      <Separator className="my-2" />
                      <div className="text-sm">
                        <p className="text-muted-foreground">
                          Email:{' '}
                          <a 
                            href={`mailto:${application.email}`}
                            className="text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {application.email}
                          </a>
                        </p>
                        <p className="text-muted-foreground">
                          WhatsApp: {' '}
                          <a 
                            href={`https://wa.me/${application.whatsapp.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {application.whatsapp}
                          </a>
                        </p>
                        {application.message && (
                          <p className="text-muted-foreground mt-1">Message: {application.message}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Job Post Reviews */}
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground flex items-center">
                  <Briefcase className="h-5 w-5 mr-2" />
                  Pending Reviews ({employerJobPosts.filter(post => post.status === 'pending').length})
                </CardTitle>
                {employerJobPosts.length > 5 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEmployerJobsDialog(true)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View All
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {/* Job Statistics */}
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                <h3 className="text-sm font-semibold text-blue-900 mb-3 flex items-center">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Job Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded border border-blue-100">
                    <div className="text-2xl font-bold text-blue-600">{employerJobPosts.length}</div>
                    <div className="text-xs text-blue-700 font-medium">Total employer jobs</div>
                  </div>
                  <div className="bg-white p-3 rounded border border-yellow-100">
                    <div className="text-2xl font-bold text-yellow-600">{employerJobPosts.filter(post => post.status === 'pending').length}</div>
                    <div className="text-xs text-yellow-700 font-medium">Pending jobs</div>
                  </div>
                  <div className="bg-white p-3 rounded border border-green-100">
                    <div className="text-2xl font-bold text-green-600">{employerJobPosts.filter(post => post.status === 'approved').length}</div>
                    <div className="text-xs text-green-700 font-medium">Approved jobs</div>
                  </div>
                  <div className="bg-white p-3 rounded border border-red-100">
                    <div className="text-2xl font-bold text-red-600">{employerJobPosts.filter(post => post.status === 'rejected').length}</div>
                    <div className="text-xs text-red-700 font-medium">Rejected jobs</div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {employerJobPosts.filter(post => post.status === 'pending').length === 0 ? (
                  <div className="text-center py-8">
                    <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-2">No pending reviews</p>
                    <p className="text-sm text-muted-foreground">Job posts submitted by employers will appear here for approval</p>
                  </div>
                ) : (
                  employerJobPosts
                    .filter(post => post.status === 'pending')
                    .slice(0, 5)
                    .map((post) => (
                      <div key={post.id} className="border border-border rounded-lg p-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-foreground">{post.jobTitle}</h3>
                            <p className="text-primary text-sm">{post.companyName}</p>
                            <p className="text-muted-foreground text-sm">
                              Workers Needed: {post.numberOfWorkers} | {post.jobType}
                            </p>
                            <p className="text-muted-foreground text-xs mt-1">
                              Submitted on {formatDate(post.createdAt)}
                            </p>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {post.status}
                          </Badge>
                        </div>
                        <Separator className="my-2" />
                        <div className="text-sm">
                          <p className="text-muted-foreground">
                            Email:{' '}
                            <a 
                              href={`mailto:${post.companyEmail}`}
                              className="text-primary hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {post.companyEmail}
                            </a>
                          </p>
                          <p className="text-muted-foreground">
                            WhatsApp: {' '}
                            <a 
                              href={`https://wa.me/${post.companyWhatsapp.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {post.companyWhatsapp}
                            </a>
                          </p>
                          {post.location && (
                            <p className="text-muted-foreground">Location: {post.location}</p>
                          )}
                          {post.salary && (
                            <p className="text-muted-foreground">Salary: {post.salary}</p>
                          )}
                        </div>
                        <div className="flex space-x-2 mt-3">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => handleApproveJobPost(post.id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleRejectJobPost(post.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* View All Jobs Dialog */}
      <Dialog open={showAllJobsDialog} onOpenChange={setShowAllJobsDialog}>
        <DialogContent className="bg-card border-border max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground">All Posted Jobs ({jobs.length})</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {jobs.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No jobs posted yet</p>
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{job.title}</h3>
                      <p className="text-primary text-sm">{job.company}</p>
                      <p className="text-muted-foreground text-sm">{job.location}</p>
                      {job.salary && (
                        <p className="text-muted-foreground text-sm">Salary: {job.salary}</p>
                      )}
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge variant={job.isActive ? 'default' : 'secondary'}>
                          {job.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        <Badge variant="outline">{job.jobType}</Badge>
                      </div>
                      <p className="text-muted-foreground text-xs mt-2">
                        Posted on {formatDate(job.createdAt)}
                      </p>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditJob(job)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteJob(job.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* View All Unified Jobs Dialog */}
      <Dialog open={showUnifiedJobsDialog} onOpenChange={setShowUnifiedJobsDialog}>
        <DialogContent className="bg-card border-border max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-foreground flex items-center">
              <Briefcase className="h-5 w-5 mr-2" />
              All Jobs ({allJobs.length})
            </DialogTitle>
            {jobsSummary && (
              <>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Badge variant="default" className="bg-green-100 text-green-800">
                    {jobsSummary.active} Active
                  </Badge>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                    {jobsSummary.pending} Pending
                  </Badge>
                  <Badge variant="destructive" className="bg-red-100 text-red-800">
                    {jobsSummary.rejected} Rejected
                  </Badge>
                  <Badge variant="outline" className="bg-blue-100 text-blue-800">
                    {jobsSummary.employerJobs} Employer Posts
                  </Badge>
                  <Badge variant="outline" className="bg-purple-100 text-purple-800">
                    {jobsSummary.regularJobs} Direct Jobs
                  </Badge>
                </div>
              </>
            )}
          </DialogHeader>
          <div className="space-y-4">
            {allJobs.length === 0 ? (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No jobs found</p>
              </div>
            ) : (
              allJobs.map((job) => (
                <div key={job.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground text-lg">{job.title}</h3>
                        <Badge variant={job.source === 'employer' ? 'default' : 'secondary'}>
                          {job.source === 'employer' ? 'Employer Post' : 'Direct Job'}
                        </Badge>
                        <Badge variant={
                          job.status === 'active' || job.status === 'approved' ? 'default' :
                          job.status === 'pending' ? 'secondary' : 'destructive'
                        }>
                          {job.status}
                        </Badge>
                      </div>
                      <p className="text-primary text-md font-medium">{job.company}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                        {job.location && <span>📍 {job.location}</span>}
                        {job.salary && <span>💰 {job.salary}</span>}
                        <span>📋 {job.jobType}</span>
                        {job.source === 'employer' && job.numberOfWorkers > 1 && (
                          <span>👥 {job.numberOfWorkers} workers</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        Posted on {formatDate(job.createdAt)}
                      </p>
                      {job.source === 'employer' && (
                        <div className="mt-2 space-y-1">
                          <p className="text-xs text-muted-foreground">
                            <strong>Email:</strong>{' '}
                            <a 
                              href={`mailto:${job.companyEmail}`}
                              className="text-primary hover:underline"
                            >
                              {job.companyEmail}
                            </a>
                          </p>
                          {job.companyWhatsapp && (
                            <p className="text-xs text-muted-foreground">
                              <strong>WhatsApp:</strong>{' '}
                              <a 
                                href={`https://wa.me/${job.companyWhatsapp.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                              >
                                {job.companyWhatsapp}
                              </a>
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <Separator className="my-3" />

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-foreground mb-2">Description</h4>
                      <div className="text-sm text-muted-foreground">
                        {job.description && job.description.length > 200 ? (
                          <div>
                            {expandedDescriptions.has(job.id) ? (
                              <div className="whitespace-pre-wrap">{job.description}</div>
                            ) : (
                              <div className="whitespace-pre-wrap">{job.description.substring(0, 200)}...</div>
                            )}
                            <Button
                              variant="link"
                              size="sm"
                              onClick={() => toggleDescriptionExpansion(job.id)}
                              className="p-0 h-auto text-primary"
                            >
                              {expandedDescriptions.has(job.id) ? 'Show less' : 'Show more'}
                            </Button>
                          </div>
                        ) : (
                          <div className="whitespace-pre-wrap">{job.description}</div>
                        )}
                      </div>
                    </div>

                    {job.requirements && (
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Requirements</h4>
                        <div className="text-sm text-muted-foreground">
                          {job.requirements.length > 200 ? (
                            <div>
                              {expandedDescriptions.has(job.id + '-req') ? (
                                <div className="whitespace-pre-wrap">{job.requirements}</div>
                              ) : (
                                <div className="whitespace-pre-wrap">{job.requirements.substring(0, 200)}...</div>
                              )}
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => toggleDescriptionExpansion(job.id + '-req')}
                                className="p-0 h-auto text-primary"
                              >
                                {expandedDescriptions.has(job.id + '-req') ? 'Show less' : 'Show more'}
                              </Button>
                            </div>
                          ) : (
                            <div className="whitespace-pre-wrap">{job.requirements}</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {job.source === 'employer' && job.status === 'pending' && (
                    <>
                      {console.log('Rendering approve/reject buttons for job:', job.id, job.title)}
                      <div className="flex space-x-2 mt-4 pt-4 border-t border-border">
                        <Button
                          onClick={() => handleApproveJobPost(job.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleRejectJobPost(job.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
