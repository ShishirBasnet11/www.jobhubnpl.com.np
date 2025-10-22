import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jwt from 'jsonwebtoken';
import { eventService } from '@/lib/events';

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
    const body = await request.json();
    const { historyId } = body;

    if (!historyId) {
      return NextResponse.json(
        { error: 'Missing required field: historyId' },
        { status: 400 }
      );
    }

    // Get the history record
    const historyRecord = await db.jobApprovalHistory.findUnique({
      where: { id: historyId },
      include: {
        employerJobPost: true
      }
    });

    if (!historyRecord) {
      return NextResponse.json(
        { error: 'History record not found' },
        { status: 404 }
      );
    }

    if (historyRecord.action !== 'rejected') {
      return NextResponse.json(
        { error: 'Only rejected posts can be recovered' },
        { status: 400 }
      );
    }

    if (historyRecord.isRecovered) {
      return NextResponse.json(
        { error: 'Post has already been recovered' },
        { status: 400 }
      );
    }

    // Update the employer job post status back to pending
    const updatedPost = await db.employerJobPost.update({
      where: {
        id: historyRecord.employerJobPostId
      },
      data: {
        status: 'pending'
      }
    });

    // Update the history record to mark as recovered
    const updatedHistory = await db.jobApprovalHistory.update({
      where: {
        id: historyId
      },
      data: {
        isRecovered: true,
        recoveredBy: admin.username,
        recoveredAt: new Date()
      }
    });

    // Create a new history record for the recovery action
    await db.jobApprovalHistory.create({
      data: {
        employerJobPostId: historyRecord.employerJobPostId,
        action: 'recovered',
        previousStatus: 'rejected',
        newStatus: 'pending',
        adminName: admin.username,
        reason: `Recovered by ${admin.username}`,
        isRecovered: true,
        recoveredBy: admin.username,
        recoveredAt: new Date()
      }
    });

    // Emit WebSocket events for real-time updates
    eventService.emit('employer-job-updated', updatedPost);
    eventService.emit('approval-history-updated');

    return NextResponse.json({
      message: 'Job post recovered successfully',
      post: updatedPost,
      history: updatedHistory
    });

  } catch (error) {
    console.error('Error recovering job post:', error);
    return NextResponse.json({ error: 'Failed to recover job post' }, { status: 500 });
  }
}