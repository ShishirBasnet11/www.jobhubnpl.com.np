import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'your-secret-key';

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');
  
  if (!token) {
    return null;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { isAdmin: boolean; username: string };
    return decoded.isAdmin ? decoded : null;
  } catch (error) {
    return null;
  }
}

export async function POST(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const now = new Date();
    
    // Find all rejected posts that are older than 30 days and not recovered
    const oldRejectedPosts = await db.jobApprovalHistory.findMany({
      where: {
        action: 'rejected',
        isRecovered: false,
        autoDeleteAt: {
          lt: now
        }
      },
      include: {
        employerJobPost: true
      }
    });

    let deletedCount = 0;
    const deletedPosts = [];

    for (const history of oldRejectedPosts) {
      try {
        // Delete the employer job post
        await db.employerJobPost.delete({
          where: {
            id: history.employerJobPostId
          }
        });

        // Update the history record to mark as auto-deleted
        await db.jobApprovalHistory.update({
          where: {
            id: history.id
          },
          data: {
            newStatus: 'auto_deleted',
            reason: `Auto-deleted after 30 days (was rejected by ${history.adminName})`
          }
        });

        deletedCount++;
        deletedPosts.push({
          id: history.employerJobPostId,
          title: history.employerJobPost.jobTitle,
          company: history.employerJobPost.companyName,
          rejectedDate: history.createdAt,
          autoDeleteDate: history.autoDeleteAt
        });
      } catch (error) {
        console.error(`Error deleting post ${history.employerJobPostId}:`, error);
      }
    }

    return NextResponse.json({
      message: `Auto-cleanup completed`,
      deletedCount,
      deletedPosts,
      cleanupDate: now.toISOString()
    });

  } catch (error) {
    console.error('Error during auto-cleanup:', error);
    return NextResponse.json({ error: 'Failed to perform auto-cleanup' }, { status: 500 });
  }
}

// This endpoint can be called by a cron job or scheduler
export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const now = new Date();
    
    // Count posts that will be auto-deleted
    const postsToDelete = await db.jobApprovalHistory.count({
      where: {
        action: 'rejected',
        isRecovered: false,
        autoDeleteAt: {
          lt: now
        }
      }
    });

    // Get details of posts that will be deleted
    const postsDetails = await db.jobApprovalHistory.findMany({
      where: {
        action: 'rejected',
        isRecovered: false,
        autoDeleteAt: {
          lt: now
        }
      },
      include: {
        employerJobPost: {
          select: {
            id: true,
            jobTitle: true,
            companyName: true
          }
        }
      },
      take: 10 // Limit to 10 for preview
    });

    return NextResponse.json({
      message: 'Auto-cleanup status',
      postsToDelete,
      nextCleanupDate: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
      samplePostsToDelete: postsDetails
    });

  } catch (error) {
    console.error('Error checking cleanup status:', error);
    return NextResponse.json({ error: 'Failed to check cleanup status' }, { status: 500 });
  }
}