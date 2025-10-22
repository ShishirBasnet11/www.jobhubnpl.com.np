'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Briefcase, Building2, Users, Mail, Phone, MapPin, DollarSign, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface EmployerJobForm {
  companyName: string;
  companyEmail: string;
  companyWhatsapp: string;
  jobTitle: string;
  jobType: string;
  numberOfWorkers: string;
  jobDescription: string;
  jobRequirements: string;
  location: string;
  salary: string;
}

export default function PostJobPage() {
  const [formData, setFormData] = useState<EmployerJobForm>({
    companyName: '',
    companyEmail: '',
    companyWhatsapp: '',
    jobTitle: '',
    jobType: '',
    numberOfWorkers: '',
    jobDescription: '',
    jobRequirements: '',
    location: '',
    salary: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);

  const handleInputChange = (field: keyof EmployerJobForm, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.companyName || !formData.companyEmail || !formData.companyWhatsapp || 
        !formData.jobTitle || !formData.jobType || !formData.numberOfWorkers || 
        !formData.jobDescription) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/employer-jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowSuccessDialog(true);
        setFormData({
          companyName: '',
          companyEmail: '',
          companyWhatsapp: '',
          jobTitle: '',
          jobType: '',
          numberOfWorkers: '',
          jobDescription: '',
          jobRequirements: '',
          location: '',
          salary: '',
        });
      } else {
        const error = await response.json();
        toast.error(error.message || 'Failed to submit job post');
      }
    } catch (error) {
      toast.error('An error occurred while submitting your job post');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Building2 className="h-12 w-12 text-primary mr-3" />
            <h1 className="text-4xl font-bold text-foreground">Post a Job</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Find the perfect candidates for your company
          </p>
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Job Details</CardTitle>
            <CardDescription>
              Please provide complete information about your job opening
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Company Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center">
                  <Building2 className="h-5 w-5 mr-2" />
                  Company Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="companyName" className="text-foreground">Company Name *</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      placeholder="Enter your company name"
                      className="bg-background border-border text-foreground"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="companyEmail" className="text-foreground">Company Email *</Label>
                    <Input
                      id="companyEmail"
                      type="email"
                      value={formData.companyEmail}
                      onChange={(e) => handleInputChange('companyEmail', e.target.value)}
                      placeholder="company@example.com"
                      className="bg-background border-border text-foreground"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="companyWhatsapp" className="text-foreground">WhatsApp Number *</Label>
                  <Input
                    id="companyWhatsapp"
                    value={formData.companyWhatsapp}
                    onChange={(e) => handleInputChange('companyWhatsapp', e.target.value)}
                    placeholder="+977 98XXXXXXXX"
                    className="bg-background border-border text-foreground"
                    required
                  />
                </div>
              </div>

              {/* Job Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground flex items-center">
                  <Briefcase className="h-5 w-5 mr-2" />
                  Job Information
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="jobTitle" className="text-foreground">Job Title *</Label>
                    <Input
                      id="jobTitle"
                      value={formData.jobTitle}
                      onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                      placeholder="e.g., Software Developer"
                      className="bg-background border-border text-foreground"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="jobType" className="text-foreground">Job Type *</Label>
                    <Select value={formData.jobType} onValueChange={(value) => handleInputChange('jobType', value)}>
                      <SelectTrigger className="bg-background border-border text-foreground">
                        <SelectValue placeholder="Select job type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="temporary">Temporary</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="numberOfWorkers" className="text-foreground">Number of Workers *</Label>
                    <Input
                      id="numberOfWorkers"
                      type="number"
                      min="1"
                      value={formData.numberOfWorkers}
                      onChange={(e) => handleInputChange('numberOfWorkers', e.target.value)}
                      placeholder="e.g., 5"
                      className="bg-background border-border text-foreground"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="location" className="text-foreground">Location</Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="e.g., Kathmandu, Nepal"
                      className="bg-background border-border text-foreground"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="salary" className="text-foreground">Salary (NPR)</Label>
                    <Input
                      id="salary"
                      value={formData.salary}
                      onChange={(e) => handleInputChange('salary', e.target.value)}
                      placeholder="e.g., NPR 30,000 - 50,000"
                      className="bg-background border-border text-foreground"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="jobDescription" className="text-foreground">Job Description *</Label>
                  <Textarea
                    id="jobDescription"
                    value={formData.jobDescription}
                    onChange={(e) => handleInputChange('jobDescription', e.target.value)}
                    placeholder="Describe the role, responsibilities, and what the candidate will be doing..."
                    className="bg-background border-border text-foreground min-h-[120px]"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="jobRequirements" className="text-foreground">Requirements (Optional)</Label>
                  <Textarea
                    id="jobRequirements"
                    value={formData.jobRequirements}
                    onChange={(e) => handleInputChange('jobRequirements', e.target.value)}
                    placeholder="List the required skills, experience, and qualifications..."
                    className="bg-background border-border text-foreground min-h-[100px]"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Job Post'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <DialogTitle className="text-center text-foreground text-xl">
              ✅ Job Post Received Successfully!
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="text-center text-muted-foreground space-y-3">
            <p>Thank you for submitting your job details.</p>
            <p>Our team has received your post and will review it shortly.</p>
            <p>We may contact you soon for additional information to ensure your listing meets our standards.</p>
            <p>Once verified, your job will be published on our website.</p>
          </DialogDescription>
          <div className="flex justify-center mt-6">
            <Button 
              onClick={() => setShowSuccessDialog(false)}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}