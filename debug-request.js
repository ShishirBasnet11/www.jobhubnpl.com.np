// Debug test to check request format
async function debugRequestFormat() {
  console.log('=== DEBUGGING REQUEST FORMAT ===');
  
  const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';
  
  // First, create a test job
  console.log('\n1. Creating test job...');
  const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      companyName: 'Debug Company',
      companyEmail: 'debug@company.com',
      companyWhatsapp: '+1234567890',
      jobTitle: 'Debug Job',
      jobType: 'Full-time',
      numberOfWorkers: '1',
      jobDescription: 'Debug description',
      jobRequirements: 'Debug requirements',
      location: 'Debug Location',
      salary: 'Debug Salary'
    }),
  });
  
  if (createResponse.ok) {
    const newJob = await createResponse.json();
    console.log('✅ Test job created:', newJob.id);
    
    // Test the exact request format
    const requestBody = {
      postId: newJob.id,
      status: 'approved'
    };
    
    console.log('\n2. Sending approval request with body:', JSON.stringify(requestBody, null, 2));
    
    const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    
    console.log('Response status:', approveResponse.status);
    console.log('Response headers:', Object.fromEntries(approveResponse.headers.entries()));
    
    if (approveResponse.ok) {
      const result = await approveResponse.json();
      console.log('✅ Success:', result);
    } else {
      const error = await approveResponse.json();
      console.error('❌ Error:', error);
    }
  } else {
    console.error('❌ Failed to create test job');
  }
}

debugRequestFormat();