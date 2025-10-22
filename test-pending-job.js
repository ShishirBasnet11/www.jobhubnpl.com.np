// Find and test with a pending job
async function testWithPendingJob() {
  console.log('=== TESTING WITH PENDING JOB ===');
  
  const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';
  
  try {
    // Step 1: Get all jobs
    console.log('\n1. Fetching all employer jobs...');
    const response = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (!response.ok) {
      console.error('❌ Failed to fetch jobs');
      return;
    }
    
    const jobs = await response.json();
    const pendingJobs = jobs.filter(job => job.status === 'pending');
    
    console.log(`✅ Found ${pendingJobs.length} pending jobs out of ${jobs.length} total`);
    
    if (pendingJobs.length === 0) {
      console.log('Creating a new pending job for testing...');
      
      // Create a new job
      const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          companyName: 'Pending Test Company',
          companyEmail: 'pending@test.com',
          companyWhatsapp: '+1234567890',
          jobTitle: 'Pending Test Job',
          jobType: 'Full-time',
          numberOfWorkers: '1',
          jobDescription: 'Pending test description.',
          jobRequirements: 'Pending test requirements.',
          location: 'Test Location',
          salary: 'Test Salary'
        }),
      });
      
      if (createResponse.ok) {
        const newJob = await createResponse.json();
        console.log(`✅ Created new job with postId: ${newJob.postId}`);
        
        // Now test approval with the new job
        const testJobId = newJob.postId;
        console.log('\n2. Testing approval with newly created job...');
        
        const requestBody = {
          postId: testJobId,
          status: 'approved'
        };
        
        console.log('Request body:', JSON.stringify(requestBody, null, 2));
        
        const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });
        
        console.log(`Approval response status: ${approveResponse.status}`);
        
        if (approveResponse.ok) {
          const result = await approveResponse.json();
          console.log('✅ Approval successful:', result.message);
          console.log('🎉 The API works correctly when the right postId is provided!');
        } else {
          const error = await approveResponse.json();
          console.error('❌ Approval failed:', error);
        }
      }
      
    } else {
      // Test with existing pending job
      const pendingJob = pendingJobs[0];
      console.log(`\n2. Testing with existing pending job: ${pendingJob.jobTitle}`);
      console.log(`Job ID: ${pendingJob.id}`);
      
      const requestBody = {
        postId: pendingJob.id,
        status: 'approved'
      };
      
      console.log('Request body:', JSON.stringify(requestBody, null, 2));
      
      const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      
      console.log(`Approval response status: ${approveResponse.status}`);
      
      if (approveResponse.ok) {
        const result = await approveResponse.json();
        console.log('✅ Approval successful:', result.message);
        console.log('🎉 The API works correctly with existing pending jobs!');
      } else {
        const error = await approveResponse.json();
        console.error('❌ Approval failed:', error);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

testWithPendingJob();