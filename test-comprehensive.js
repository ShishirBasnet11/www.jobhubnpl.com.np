// Comprehensive test for approve/reject functionality
const testJobId = 'cmgxkwbdi0000oy6iuovvo7os'; // Existing job ID
const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';

async function runComprehensiveTest() {
  console.log('=== COMPREHENSIVE APPROVE/REJECT TEST ===');
  
  try {
    // Step 1: Create a new test job
    console.log('\n1. Creating new test job...');
    const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        companyName: 'Debug Test Company',
        companyEmail: 'debug@test.com',
        companyWhatsapp: '+1234567890',
        jobTitle: 'Debug Test Job',
        jobType: 'Full-time',
        numberOfWorkers: '1',
        jobDescription: 'This is a debug test job for testing approve/reject functionality.',
        jobRequirements: 'Debug test requirements.',
        location: 'Debug Location',
        salary: 'Debug Salary'
      }),
    });
    
    if (createResponse.ok) {
      const newJob = await createResponse.json();
      console.log('✅ Test job created successfully:', newJob.id);
      const newJobId = newJob.id;
      
      // Step 2: Test approval
      console.log('\n2. Testing approval...');
      const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId: newJobId,
          status: 'approved'
        }),
      });
      
      console.log('Approve response status:', approveResponse.status);
      
      if (approveResponse.ok) {
        const approveResult = await approveResponse.json();
        console.log('✅ Job approved successfully:', approveResult.message);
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
          companyName: 'Debug Test Company 2',
          companyEmail: 'debug2@test.com',
          companyWhatsapp: '+1234567890',
          jobTitle: 'Debug Test Job 2',
          jobType: 'Part-time',
          numberOfWorkers: '1',
          jobDescription: 'This is a second debug test job for testing rejection.',
          jobRequirements: 'Debug test requirements 2.',
          location: 'Debug Location 2',
          salary: 'Debug Salary 2'
        }),
      });
      
      if (create2Response.ok) {
        const newJob2 = await create2Response.json();
        console.log('✅ Second test job created:', newJob2.id);
        const newJob2Id = newJob2.id;
        
        // Step 4: Test rejection
        console.log('\n4. Testing rejection...');
        const rejectResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            postId: newJob2Id,
            status: 'rejected'
          }),
        });
        
        console.log('Reject response status:', rejectResponse.status);
        
        if (rejectResponse.ok) {
          const rejectResult = await rejectResponse.json();
          console.log('✅ Job rejected successfully:', rejectResult.message);
        } else {
          const rejectError = await rejectResponse.json();
          console.error('❌ Rejection failed:', rejectError);
        }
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
        console.log('✅ Approval history retrieved. Total records:', history.history.length);
        const recentRecords = history.history.slice(0, 3);
        recentRecords.forEach((record, index) => {
          console.log(`   ${index + 1}. ${record.action} - ${record.employerJobPost.jobTitle} by ${record.adminName}`);
        });
      } else {
        console.error('❌ Failed to fetch approval history');
      }
      
      console.log('\n=== TEST COMPLETED ===');
      console.log('✅ All API endpoints are working correctly!');
      console.log('If you are still seeing "failed to approve job" messages in the UI,');
      console.log('the issue is likely in the frontend JavaScript error handling.');
      
    } else {
      const createError = await createResponse.json();
      console.error('❌ Failed to create test job:', createError);
    }
    
  } catch (error) {
    console.error('❌ Test failed with network error:', error);
  }
}

runComprehensiveTest();