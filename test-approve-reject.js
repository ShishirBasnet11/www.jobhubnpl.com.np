// Test script to verify approve/reject functionality
const testApproveReject = async () => {
  try {
    // Step 1: Login as admin
    const loginResponse = await fetch('http://localhost:3000/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: 'YouBTech',
        password: 'admin123'
      })
    });
    
    if (!loginResponse.ok) {
      console.error('Login failed');
      return;
    }
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    console.log('Admin login successful, token:', token.substring(0, 20) + '...');
    
    // Step 2: Create a test employer job
    const createJobResponse = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Test Company API',
        companyEmail: 'test@api.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Test Job API',
        jobType: 'Full-time',
        numberOfWorkers: '2',
        jobDescription: 'Test job description via API',
        jobRequirements: 'Test requirements via API',
        location: 'Test Location',
        salary: 'Test Salary',
      })
    });
    
    if (!createJobResponse.ok) {
      console.error('Job creation failed');
      return;
    }
    
    const createJobData = await createJobResponse.json();
    const postId = createJobData.postId;
    console.log('Test job created with ID:', postId);
    
    // Step 3: Fetch employer jobs to verify it's pending
    const fetchJobsResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    
    if (fetchJobsResponse.ok) {
      const jobsData = await fetchJobsResponse.json();
      const pendingJobs = jobsData.filter(job => job.status === 'pending');
      console.log('Current pending jobs:', pendingJobs.length);
      const testJob = jobsData.find(job => job.id === postId);
      console.log('Test job status:', testJob?.status);
    }
    
    // Step 4: Approve the job
    const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        postId: postId,
        status: 'approved'
      })
    });
    
    if (!approveResponse.ok) {
      console.error('Approval failed');
      const errorData = await approveResponse.json();
      console.error('Approval error:', errorData);
      return;
    }
    
    const approveData = await approveResponse.json();
    console.log('Job approved successfully:', approveData);
    
    // Step 5: Fetch jobs again to verify it's no longer pending
    const fetchJobsAfterResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    
    if (fetchJobsAfterResponse.ok) {
      const jobsAfterData = await fetchJobsAfterResponse.json();
      const pendingJobsAfter = jobsAfterData.filter(job => job.status === 'pending');
      console.log('Pending jobs after approval:', pendingJobsAfter.length);
      const testJobAfter = jobsAfterData.find(job => job.id === postId);
      console.log('Test job status after approval:', testJobAfter?.status);
    }
    
    // Step 6: Check approval history
    const historyResponse = await fetch('http://localhost:3000/api/admin/approval-history', {
      headers: {
        'Authorization': `Bearer ${token}`,
      }
    });
    
    if (historyResponse.ok) {
      const historyData = await historyResponse.json();
      console.log('Approval history entries:', historyData.history.length);
      const latestEntry = historyData.history[0];
      console.log('Latest history entry:', latestEntry);
    }
    
    console.log('Test completed successfully!');
    
  } catch (error) {
    console.error('Test failed:', error);
  }
};

// Uncomment to run the test
// testApproveReject();