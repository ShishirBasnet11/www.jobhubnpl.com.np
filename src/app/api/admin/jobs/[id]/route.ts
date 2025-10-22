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

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, company, location, salary, jobType, description, requirements } = body;
    
    const job = await db.job.update({
      where: { id: params.id },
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
    eventService.emit('job-updated', job);
    
    return NextResponse.json(job);
  } catch (error) {
    console.error('Error updating admin job:', error);
    return NextResponse.json({ error: 'Failed to update job' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await db.job.delete({
      where: { id: params.id },
    });
    
    // Emit WebSocket event for real-time update
    eventService.emit('job-deleted', params.id);
    
    return NextResponse.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting admin job:', error);
    return NextResponse.json({ error: 'Failed to delete job' }, { status: 500 });
  }
}