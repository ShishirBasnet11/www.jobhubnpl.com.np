// Quick cleanup script for debug jobs
const adminToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc0FkbWluIjp0cnVlLCJ1c2VybmFtZSI6IllvdUJUZWNoIiwiaWF0IjoxNzYwODcwNjEwLCJleHAiOjE3NjA5NTcwMTB9.4dnkMfLgNuGGBpzB5rXY_lq_P5g3Jl_zYujjX3fAeuE';

async function quickCleanup() {
  console.log('=== QUICK DEBUG JOBS CLEANUP ===');
  
  try {
    // Step 1: Get all employer jobs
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
    
    const allJobs = await response.json();
    console.log(`✅ Found ${allJobs.length} total jobs`);
    
    // Step 2: Identify debug jobs
    const debugKeywords = ['debug', 'test'];
    const debugJobs = allJobs.filter(job => 
      job.status === 'pending' && debugKeywords.some(keyword =>
        job.companyName.toLowerCase().includes(keyword) ||
        job.companyEmail.toLowerCase().includes(keyword) ||
        job.jobTitle.toLowerCase().includes(keyword)
      )
    );
    
    console.log(`\n2. Found ${debugJobs.length} debug jobs to delete:`);
    debugJobs.forEach((job, index) => {
      console.log(`   ${index + 1}. ${job.jobTitle} - ${job.companyName} (${job.id})`);
    });
    
    if (debugJobs.length === 0) {
      console.log('✅ No debug jobs found to clean up!');
      return;
    }
    
    // Step 3: Delete each debug job
    console.log('\n3. Deleting debug jobs...');
    let deletedCount = 0;
    let errorCount = 0;
    
    for (const job of debugJobs) {
      try {
        const deleteResponse = await fetch(`http://localhost:3000/api/admin/employer-jobs?postId=${job.id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
          },
        });
        
        if (deleteResponse.ok) {
          deletedCount++;
          console.log(`   ✅ Deleted: ${job.jobTitle}`);
        } else {
          errorCount++;
          console.log(`   ❌ Failed to delete: ${job.jobTitle}`);
        }
      } catch (error) {
        errorCount++;
        console.log(`   ❌ Error deleting ${job.jobTitle}:`, error.message);
      }
    }
    
    console.log(`\n=== CLEANUP COMPLETE ===`);
    console.log(`✅ Successfully deleted: ${deletedCount} jobs`);
    if (errorCount > 0) {
      console.log(`❌ Failed to delete: ${errorCount} jobs`);
    }
    
    // Step 4: Verify cleanup
    console.log('\n4. Verifying cleanup...');
    const verifyResponse = await fetch('http://localhost:3000/api/admin/employer-jobs', {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });
    
    if (verifyResponse.ok) {
      const remainingJobs = await verifyResponse.json();
      const remainingDebugJobs = remainingJobs.filter(job => 
        job.status === 'pending' && debugKeywords.some(keyword =>
          job.companyName.toLowerCase().includes(keyword) ||
          job.companyEmail.toLowerCase().includes(keyword) ||
          job.jobTitle.toLowerCase().includes(keyword)
        )
      );
      
      console.log(`✅ Remaining debug jobs: ${remainingDebugJobs.length}`);
      
      if (remainingDebugJobs.length === 0) {
        console.log('🎉 All debug jobs have been successfully cleaned up!');
      } else {
        console.log('⚠️ Some debug jobs still remain:');
        remainingDebugJobs.forEach(job => {
          console.log(`   - ${job.jobTitle} - ${job.companyName}`);
        });
      }
    }
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
  }
}

quickCleanup();