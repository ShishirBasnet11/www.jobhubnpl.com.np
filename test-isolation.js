// Test to isolate the issue
async function testRequestBodyIsolation() {
  console.log('=== TESTING REQUEST BODY ISOLATION ===');
  
  const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';
  
  // Test 1: Create a job first
  console.log('\n1. Creating test job...');
  const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      companyName: 'Isolation Test Company',
      companyEmail: 'isolation@test.com',
      companyWhatsapp: '+1234567890',
      jobTitle: 'Isolation Test Job',
      jobType: 'Full-time',
      numberOfWorkers: '1',
      jobDescription: 'Isolation test description.',
      jobRequirements: 'Isolation test requirements.',
      location: 'Test Location',
      salary: 'Test Salary'
    }),
  });
  
  if (!createResponse.ok) {
    console.error('❌ Failed to create test job');
    return;
  }
  
  const newJob = await createResponse.json();
  console.log(`✅ Created job: ${newJob.id}`);
  
  // Test 2: Try different request body formats
  const testCases = [
    {
      name: 'Standard format',
      body: {
        postId: newJob.id,
        status: 'approved'
      }
    },
    {
      name: 'Stringified ID',
      body: {
        postId: String(newJob.id),
        status: 'approved'
      }
    },
    {
      name: 'Different field name',
      body: {
        id: newJob.id,
        status: 'approved'
      }
    },
    {
      name: 'With additional fields',
      body: {
        postId: newJob.id,
        status: 'approved',
        extra: 'field'
      }
    }
  ];
  
  for (const testCase of testCases) {
    console.log(`\n2.${testCases.indexOf(testCase) + 1} Testing: ${testCase.name}`);
    console.log('Request body:', JSON.stringify(testCase.body, null, 2));
    
    try {
      const response = await fetch('http://localhost:3000/api/admin/employer-jobs', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testCase.body),
      });
      
      console.log(`Response status: ${response.status}`);
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Success:', result.message);
        break; // Stop testing after first success
      } else {
        const error = await response.json();
        console.log('❌ Failed:', error.error);
      }
    } catch (error) {
      console.log('❌ Network error:', error.message);
    }
  }
}

testRequestBodyIsolation();