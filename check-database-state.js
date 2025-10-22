const fetch = require('node-fetch');

async function checkDatabaseState() {
  console.log('📊 Checking current database state...\n');

  try {
    // Login as admin
    const loginResponse = await fetch('http://localhost:3000/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      }),
    });

    if (!loginResponse.ok) {
      console.error('❌ Admin login failed');
      return;
    }

    const loginResult = await loginResponse.json();
    const token = loginResult.token;

    // Check various data counts
    const endpoints = [
      { name: 'Users', url: '/api/admin/users' },
      { name: 'Jobs', url: '/api/admin/jobs' },
      { name: 'Applications', url: '/api/admin/applications' },
      { name: 'Employer Jobs', url: '/api/admin/employer-jobs' },
      { name: 'Approval History', url: '/api/admin/approval-history' },
      { name: 'All Jobs', url: '/api/admin/all-jobs' }
    ];

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`http://localhost:3000${endpoint.url}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          let count = 0;
          
          if (Array.isArray(data)) {
            count = data.length;
          } else if (data.jobs && Array.isArray(data.jobs)) {
            count = data.jobs.length;
          } else if (data.history && Array.isArray(data.history)) {
            count = data.history.length;
          } else if (data.users && Array.isArray(data.users)) {
            count = data.users.length;
          }
          
          console.log(`📄 ${endpoint}: ${count} records`);
        } else {
          console.log(`❌ ${endpoint}: Failed to fetch`);
        }
      } catch (error) {
        console.log(`❌ ${endpoint}: Error - ${error.message}`);
      }
    }

    console.log('\n✅ Database state check completed');

  } catch (error) {
    console.error('❌ Check failed:', error.message);
  }
}

// Run the check
checkDatabaseState();