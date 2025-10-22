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

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const jobs = await db.job.findMany({
      orderBy: { createdAt: 'desc' },
    });
    
    return NextResponse.json(jobs);
  } catch (error) {
    console.error('Error fetching admin jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, company, location, salary, jobType, description, requirements } = body;
    
    const job = await db.job.create({
      data: {
        title,
        company,
        location,
        salary,
        jobType,
        description,
        requirements,
      },
    });
    
    // Emit WebSocket event for real-time update
    eventService.emit('job-added', job);
    
    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error('Error creating admin job:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}