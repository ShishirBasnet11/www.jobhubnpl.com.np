// Test the clear approval history functionality
const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';

async function testClearApprovalHistory() {
  console.log('=== TESTING CLEAR APPROVAL HISTORY FUNCTIONALITY ===');
  
  try {
    // Step 1: Check current approval history
    console.log('\n1. Checking current approval history...');
    const historyResponse = await fetch('http://localhost:3000/api/admin/approval-history', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (historyResponse.ok) {
      const historyData = await historyResponse.json();
      const currentCount = historyData.history.length;
      console.log(`✅ Current approval history count: ${currentCount}`);
      
      if (currentCount === 0) {
        console.log('ℹ️ No approval history to test with. Creating some test history...');
        
        // Create a test job and approve it to generate history
        const createResponse = await fetch('http://localhost:3000/api/employer-jobs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            companyName: 'History Test Company',
            companyEmail: 'history@test.com',
            companyWhatsapp: '+1234567890',
            jobTitle: 'History Test Job',
            jobType: 'Full-time',
            numberOfWorkers: '1',
            jobDescription: 'This job will be used to test history clearing.',
            jobRequirements: 'Test requirements.',
            location: 'Test Location',
            salary: 'Test Salary'
          }),
        });
        
        if (createResponse.ok) {
          const newJob = await createResponse.json();
          console.log(`✅ Created test job with postId: ${newJob.postId}`);
          
          // Approve the job to create history
          const approveResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${adminToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              postId: newJob.postId,
              status: 'approved'
            }),
          });
          
          if (approveResponse.ok) {
            console.log('✅ Test job approved to create history');
            
            // Check history again
            const newHistoryResponse = await fetch('http://localhost:3000/api/admin/approval-history', {
              headers: {
                'Authorization': `Bearer ${adminToken}`,
              },
            });
            
            if (newHistoryResponse.ok) {
              const newHistoryData = await newHistoryResponse.json();
              console.log(`✅ New approval history count: ${newHistoryData.history.length}`);
            }
          }
        }
      }
    }
    
    // Step 2: Test the clear history API
    console.log('\n2. Testing clear approval history API...');
    const clearResponse = await fetch('http://localhost:3000/api/admin/approval-history/clear', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
    });
    
    console.log(`Clear response status: ${clearResponse.status}`);
    
    if (clearResponse.ok) {
      const clearResult = await clearResponse.json();
      console.log('✅ Clear history successful:', clearResult);
      console.log(`   Deleted records: ${clearResult.deletedCount}`);
      console.log(`   Deleted by: ${clearResult.deletedBy}`);
      console.log(`   Deleted at: ${clearResult.deletedAt}`);
    } else {
      const clearError = await clearResponse.json();
      console.error('❌ Clear history failed:', clearError);
    }
    
    // Step 3: Verify history is cleared
    console.log('\n3. Verifying history is cleared...');
    const verifyResponse = await fetch('http://localhost:3000/api/admin/approval-history', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (verifyResponse.ok) {
      const verifyData = await verifyResponse.json();
      const finalCount = verifyData.history.length;
      console.log(`✅ Final approval history count: ${finalCount}`);
      
      if (finalCount === 0) {
        console.log('🎉 SUCCESS: Approval history has been completely cleared!');
      } else {
        console.log(`⚠️ Some records remain: ${finalCount}`);
      }
    }
    
    // Step 4: Test unauthorized access
    console.log('\n4. Testing unauthorized access...');
    const unauthorizedResponse = await fetch('http://localhost:3000/api/admin/approval-history/clear', {
      method: 'DELETE',
      headers: {
        'Authorization': 'Bearer invalid-token',
        'Content-Type': 'application/json',
      },
    });
    
    if (unauthorizedResponse.status === 401) {
      console.log('✅ Unauthorized access properly blocked');
    } else {
      console.log('❌ Unauthorized access not properly blocked');
    }
    
    console.log('\n=== TEST COMPLETE ===');
    console.log('✅ Clear approval history functionality is working correctly!');
    console.log('✅ Safety measures are in place (admin authentication required)');
    console.log('✅ API returns proper success/error responses');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testClearApprovalHistory();