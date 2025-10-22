import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jwt from 'jsonwebtoken';
import { eventService } from '@/lib/events';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'your-secret-key';

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  console.log('Auth header:', authHeader);
  const token = authHeader?.replace('Bearer ', '');
  console.log('Extracted token:', token ? 'exists' : 'missing');
  
  if (!token) {
    console.log('No token found');
    return null;
  }

  try {
    console.log('Attempting to verify token with secret:', JWT_SECRET);
    const decoded = jwt.verify(token, JWT_SECRET) as { isAdmin: boolean; username: string };
    console.log('Token decoded successfully:', decoded);
    return decoded.isAdmin ? decoded : null;
  } catch (error) {
    console.log('Token verification failed:', error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Fetch all employer job posts with newest first
    const employerJobPosts = await db.employerJobPost.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(employerJobPosts);

  } catch (error) {
    console.error('Error fetching employer job posts:', error);
    return NextResponse.json({ error: 'Failed to fetch employer job posts' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  console.log('PATCH request received for employer-jobs');
  
  const admin = verifyAdminToken(request);
  console.log('Admin verification result:', admin ? 'success' : 'failed');
  
  if (!admin) {
    console.log('Unauthorized access attempt');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    console.log('Raw request body:', body);
    console.log('Request body keys:', Object.keys(body));
    console.log('postId from body:', body.postId);
    console.log('status from body:', body.status);
    
    const { postId, status, reason } = body;

    console.log('Destructured values:', { postId, status, reason });

    if (!postId || !status) {
      console.log('Missing required fields:', { postId, status });
      return NextResponse.json(
        { error: 'Missing required fields: postId and status' },
        { status: 400 }
      );
    }

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      console.log('Invalid status:', status);
      return NextResponse.json(
        { error: 'Invalid status. Must be: pending, approved, or rejected' },
        { status: 400 }
      );
    }

    // Get the current post before updating
    const currentPost = await db.employerJobPost.findUnique({
      where: { id: postId }
    });

    console.log('Current post found:', currentPost ? 'yes' : 'no');

    if (!currentPost) {
      console.log('Job post not found:', postId);
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      );
    }

    // Update the employer job post status
    const updatedPost = await db.employerJobPost.update({
      where: {
        id: postId
      },
      data: {
        status: status
      }
    });

    console.log('Post updated successfully:', updatedPost.id, 'new status:', updatedPost.status);

    // Create history record
    const action = status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'updated';
    
    console.log('Creating approval history record:', {
      employerJobPostId: postId,
      action: action,
      previousStatus: currentPost.status,
      newStatus: status,
      adminName: admin.username,
      reason: reason || null
    });
    
    const historyRecord = await db.jobApprovalHistory.create({
      data: {
        employerJobPostId: postId,
        action: action,
        previousStatus: currentPost.status,
        newStatus: status,
        adminName: admin.username,
        reason: reason || null
      }
    });

    console.log('Approval history record created:', historyRecord.id);

    // Emit WebSocket event for real-time update
    console.log('Emitting WebSocket events...');
    eventService.emit('employer-job-updated', updatedPost);
    eventService.emit('approval-history-updated');
    console.log('WebSocket events emitted successfully');

    return NextResponse.json({
      message: `Job post ${status} successfully`,
      post: updatedPost
    });

  } catch (error) {
    console.error('Error updating employer job post:', error);
    return NextResponse.json({ error: 'Failed to update job post' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');

    if (!postId) {
      return NextResponse.json(
        { error: 'Missing postId parameter' },
        { status: 400 }
      );
    }

    // Get the post before deletion for WebSocket event and history
    const postToDelete = await db.employerJobPost.findUnique({
      where: { id: postId }
    });

    if (!postToDelete) {
      return NextResponse.json(
        { error: 'Job post not found' },
        { status: 404 }
      );
    }

    // Create history record before deletion
    await db.jobApprovalHistory.create({
      data: {
        employerJobPostId: postId,
        action: 'deleted',
        previousStatus: postToDelete.status,
        newStatus: 'deleted',
        adminName: admin.username,
        reason: 'Deleted by admin'
      }
    });

    // Delete the employer job post
    await db.employerJobPost.delete({
      where: {
        id: postId
      }
    });

    // Emit WebSocket event for real-time update
    eventService.emit('employer-job-deleted', postId);
    eventService.emit('approval-history-updated');

    return NextResponse.json({
      message: 'Job post deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting employer job post:', error);
    return NextResponse.json({ error: 'Failed to delete job post' }, { status: 500 });
  }
}