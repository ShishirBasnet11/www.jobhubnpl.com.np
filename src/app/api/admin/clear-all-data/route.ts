import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'your-secret-key';

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  console.log('Clear all data - Auth header:', authHeader ? 'exists' : 'missing');
  const token = authHeader?.replace('Bearer ', '');
  console.log('Clear all data - Extracted token:', token ? 'exists' : 'missing');
  
  if (!token) {
    console.log('Clear all data - No token found');
    return null;
  }

  try {
    console.log('Clear all data - Attempting to verify token');
    const decoded = jwt.verify(token, JWT_SECRET) as { isAdmin: boolean; username: string };
    console.log('Clear all data - Token decoded successfully:', decoded);
    return decoded.isAdmin ? decoded : null;
  } catch (error) {
    console.log('Clear all data - Token verification failed:', error);
    return null;
  }
}

export async function DELETE(request: NextRequest) {
  console.log('=== CLEAR ALL DATA REQUEST ===');
  
  const admin = verifyAdminToken(request);
  console.log('Clear all data - Admin verification result:', admin ? 'success' : 'failed');
  
  if (!admin) {
    console.log('Clear all data - Unauthorized access attempt');
    return NextResponse.json({ error: 'Unauthorized - Admin access required' }, { status: 401 });
  }

  try {
    console.log('Clear all data - Starting complete database cleanup by admin:', admin.username);

    // Get counts before deletion for audit
    const userCount = await db.user.count();
    const jobCount = await db.job.count();
    const jobApplicationCount = await db.jobApplication.count();
    const employerJobPostCount = await db.employerJobPost.count();
    const approvalHistoryCount = await db.jobApprovalHistory.count();

    console.log('Clear all data - Data to be deleted:', {
      users: userCount,
      jobs: jobCount,
      jobApplications: jobApplicationCount,
      employerJobPosts: employerJobPostCount,
      approvalHistory: approvalHistoryCount
    });

    // Delete all data in correct order (respecting foreign key constraints)
    // Start with dependent records
    await db.jobApprovalHistory.deleteMany({});
    console.log('Clear all data - Deleted all approval history records');

    await db.jobApplication.deleteMany({});
    console.log('Clear all data - Deleted all job applications');

    await db.employerJobPost.deleteMany({});
    console.log('Clear all data - Deleted all employer job posts');

    await db.job.deleteMany({});
    console.log('Clear all data - Deleted all direct jobs');

    // Finally delete all users except we can't identify the current admin since we use username not email
    // So we'll keep all admin users (those with specific pattern) and delete regular users
    await db.user.deleteMany({
      where: {
        NOT: {
          email: {
            contains: 'admin'
          }
        }
      }
    });
    console.log('Clear all data - Deleted all non-admin users');

    // Verify deletion
    const remainingUsers = await db.user.count();
    const remainingJobs = await db.job.count();
    const remainingJobApplications = await db.jobApplication.count();
    const remainingEmployerJobPosts = await db.employerJobPost.count();
    const remainingApprovalHistory = await db.jobApprovalHistory.count();

    console.log('Clear all data - Remaining data after cleanup:', {
      users: remainingUsers,
      jobs: remainingJobs,
      jobApplications: remainingJobApplications,
      employerJobPosts: remainingEmployerJobPosts,
      approvalHistory: remainingApprovalHistory
    });

    return NextResponse.json({
      success: true,
      message: 'All database data has been successfully cleared',
      deletedCounts: {
        users: userCount - remainingUsers,
        jobs: jobCount,
        jobApplications: jobApplicationCount,
        employerJobPosts: employerJobPostCount,
        approvalHistory: approvalHistoryCount
      },
      remainingCounts: {
        users: remainingUsers,
        jobs: remainingJobs,
        jobApplications: remainingJobApplications,
        employerJobPosts: remainingEmployerJobPosts,
        approvalHistory: remainingApprovalHistory
      },
      clearedBy: admin.username,
      clearedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Clear all data - Error clearing database data:', error);
    return NextResponse.json(
      { 
        error: 'Failed to clear database data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}