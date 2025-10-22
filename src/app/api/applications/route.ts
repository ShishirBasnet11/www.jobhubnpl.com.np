import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { eventService } from '@/lib/events';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, email, whatsapp, message, jobId, userId } = body;
    
    const application = await db.jobApplication.create({
      data: {
        fullName,
        email,
        whatsapp,
        message,
        jobId,
        userId,
      },
      include: {
        job: {
          select: {
            title: true,
            company: true,
          },
        },
      },
    });
    
    // Emit WebSocket event for real-time update
    eventService.emit('new-application', application);
    
    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error('Error creating application:', error);
    return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const applications = await db.jobApplication.findMany({
      include: {
        job: {
          select: {
            title: true,
            company: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json(applications);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
  }
}