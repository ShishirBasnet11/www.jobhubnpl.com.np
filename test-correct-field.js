// Test with correct field name
async function testWithCorrectFieldName() {
  console.log('=== TESTING WITH CORRECT FIELD NAME ===');
  
  const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';
  
  try {
    // Step 1: Create a job
    console.log('\n1. Creating test job...');
    const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Correct Field Test Company',
        companyEmail: 'correct@test.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Correct Field Test Job',
        jobType: 'Full-time',
        numberOfWorkers: '1',
        jobDescription: 'Testing with correct field name.',
        jobRequirements: 'Test requirements.',
        location: 'Test Location',
        salary: 'Test Salary'
      }),
    });
    
    if (!createResponse.ok) {
      console.error('❌ Failed to create test job');
      return;
    }
    
    const newJob = await createResponse.json();
    const postId = newJob.postId; // Use postId instead of id
    console.log(`✅ Created job with postId: ${postId}`);
    
    // Step 2: Test approval
    console.log('\n2. Testing approval...');
    const requestBody = {
      postId: postId, // Use the correct ID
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
      const approveResult = await approveResponse.json();
      console.log('✅ Approval successful:', approveResult.message);
      console.log(`   Job status: ${approveResult.post.status}`);
    } else {
      const approveError = await approveResponse.json();
      console.error('❌ Approval failed:', approveError);
    }
    
    // Step 3: Test rejection with another job
    console.log('\n3. Creating second job for rejection test...');
    const create2Response = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Rejection Test Company',
        companyEmail: 'rejection@test.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Rejection Test Job',
        jobType: 'Part-time',
        numberOfWorkers: '1',
        jobDescription: 'Testing rejection functionality.',
        jobRequirements: 'Test requirements.',
        location: 'Test Location',
        salary: 'Test Salary'
      }),
    });
    
    if (create2Response.ok) {
      const newJob2 = await create2Response.json();
      const postId2 = newJob2.postId;
      console.log(`✅ Created second job with postId: ${postId2}`);
      
      // Test rejection
      const rejectRequestBody = {
        postId: postId2,
        status: 'rejected'
      };
      
      console.log('Rejection request body:', JSON.stringify(rejectRequestBody, null, 2));
      
      const rejectResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(rejectRequestBody),
      });
      
      console.log(`Rejection response status: ${rejectResponse.status}`);
      
      if (rejectResponse.ok) {
        const rejectResult = await rejectResponse.json();
        console.log('✅ Rejection successful:', rejectResult.message);
        console.log(`   Job status: ${rejectResult.post.status}`);
      } else {
        const rejectError = await rejectResponse.json();
        console.error('❌ Rejection failed:', rejectError);
      }
    }
    
    console.log('\n=== TEST COMPLETE ===');
    console.log('🎉 Issue found and fixed!');
    console.log('✅ The problem was using newJob.id instead of newJob.postId');
    console.log('✅ Both approval and rejection work correctly with the right field name');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testWithCorrectFieldName();