// Test script to check approve/reject functionality
const testJobId = 'cmgxkwbdi0000oy6iuovvo7os'; // Use existing job ID from logs

async function testApproveReject() {
  console.log('=== Testing Approve/Reject Functionality ===');
  
  // Get admin token (you'll need to log in first)
  const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';
  
  try {
    // Test 1: Check current job status
    console.log('\n1. Checking current job status...');
    const getResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (getResponse.ok) {
      const jobs = await getResponse.json();
      const testJob = jobs.find(job => job.id === testJobId);
      console.log('Current job status:', testJob?.status);
    } else {
      console.error('Failed to fetch jobs:', getResponse.status);
    }

    // Test 2: Try to approve the job
    console.log('\n2. Testing approve endpoint...');
    const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        postId: testJobId,
        status: 'approved'
      }),
    });
    
    console.log('Approve response status:', approveResponse.status);
    console.log('Approve response ok:', approveResponse.ok);
    
    if (approveResponse.ok) {
      const result = await approveResponse.json();
      console.log('Approve response body:', result);
    } else {
      const error = await approveResponse.json();
      console.error('Approve error response:', error);
    }

    // Test 3: Check job status after approval
    console.log('\n3. Checking job status after approval...');
    const afterResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    if (afterResponse.ok) {
      const jobs = await afterResponse.json();
      const testJob = jobs.find(job => job.id === testJobId);
      console.log('Job status after approval:', testJob?.status);
    }

  } catch (error) {
    console.error('Test failed:', error);
  }
}

testApproveReject();