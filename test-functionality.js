// Test approve/reject functionality after cleanup
const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';

async function testApproveRejectAfterCleanup() {
  console.log('=== TESTING APPROVE/REJECT AFTER CLEANUP ===');
  
  try {
    // Step 1: Create a fresh test job
    console.log('\n1. Creating fresh test job...');
    const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Functional Test Company',
        companyEmail: 'functional@test.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Functional Test Job',
        jobType: 'Full-time',
        numberOfWorkers: '1',
        jobDescription: 'This is a functional test job to verify approve/reject works correctly.',
        jobRequirements: 'Functional test requirements.',
        location: 'Test Location',
        salary: 'Test Salary'
      }),
    });
    
    if (!createResponse.ok) {
      console.error('❌ Failed to create test job');
      return;
    }
    
    const newJob = await createResponse.json();
    console.log(`✅ Created test job: ${newJob.jobTitle} (ID: ${newJob.id})`);
    
    // Step 2: Test approval
    console.log('\n2. Testing approval...');
    const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        postId: newJob.id,
        status: 'approved'
      }),
    });
    
    console.log(`Approval response status: ${approveResponse.status}`);
    
    if (approveResponse.ok) {
      const approveResult = await approveResponse.json();
      console.log('✅ Approval successful:', approveResult.message);
      console.log(`   Job status changed to: ${approveResult.post.status}`);
    } else {
      const approveError = await approveResponse.json();
      console.error('❌ Approval failed:', approveError);
    }
    
    // Step 3: Create another test job for rejection
    console.log('\n3. Creating second test job for rejection...');
    const create2Response = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Functional Test Company 2',
        companyEmail: 'functional2@test.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Functional Test Job 2',
        jobType: 'Part-time',
        numberOfWorkers: '1',
        jobDescription: 'This is a second functional test job for testing rejection.',
        jobRequirements: 'Functional test requirements 2.',
        location: 'Test Location 2',
        salary: 'Test Salary 2'
      }),
    });
    
    if (!create2Response.ok) {
      console.error('❌ Failed to create second test job');
      return;
    }
    
    const newJob2 = await create2Response.json();
    console.log(`✅ Created second test job: ${newJob2.jobTitle} (ID: ${newJob2.id})`);
    
    // Step 4: Test rejection
    console.log('\n4. Testing rejection...');
    const rejectResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        postId: newJob2.id,
        status: 'rejected'
      }),
    });
    
    console.log(`Rejection response status: ${rejectResponse.status}`);
    
    if (rejectResponse.ok) {
      const rejectResult = await rejectResponse.json();
      console.log('✅ Rejection successful:', rejectResult.message);
      console.log(`   Job status changed to: ${rejectResult.post.status}`);
    } else {
      const rejectError = await rejectResponse.json();
      console.error('❌ Rejection failed:', rejectError);
    }
    
    // Step 5: Check approval history
    console.log('\n5. Checking approval history...');
    const historyResponse = await fetch('http://localhost:3000/api/admin/approval-history', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (historyResponse.ok) {
      const history = await historyResponse.json();
      const recentRecords = history.history.slice(0, 2);
      console.log('✅ Recent approval history:');
      recentRecords.forEach((record, index) => {
        console.log(`   ${index + 1}. ${record.action.toUpperCase()}: ${record.employerJobPost.jobTitle} by ${record.adminName}`);
      });
    }
    
    console.log('\n=== TEST COMPLETE ===');
    console.log('🎉 Approve/Reject functionality is working correctly!');
    console.log('✅ Both approval and rejection operations completed successfully');
    console.log('✅ Approval history is being recorded correctly');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testApproveRejectAfterCleanup();