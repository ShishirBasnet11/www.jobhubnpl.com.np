import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { eventService } from '@/lib/events';

export async function GET() {
  try {
    // Get all active regular jobs
    const regularJobs = await db.job.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    // Get all approved employer job posts
    const approvedEmployerJobs = await db.employerJobPost.findMany({
      where: { status: 'approved' },
      orderBy: { createdAt: 'desc' },
    });

    // Transform employer jobs to match the regular job format
    const unifiedEmployerJobs = approvedEmployerJobs.map(job => ({
      id: job.id,
      title: job.jobTitle,
      company: job.companyName,
      location: job.location,
      salary: job.salary,
      jobType: job.jobType,
      description: job.jobDescription,
      requirements: job.jobRequirements || '',
      isActive: true, // Approved employer jobs are considered active
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      source: 'employer', // Add source to distinguish
    }));

    // Combine both types of jobs
    const allJobs = [...regularJobs, ...unifiedEmployerJobs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return NextResponse.json(allJobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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
    console.error('Error creating job:', error);
    return NextResponse.json({ error: 'Failed to create job' }, { status: 500 });
  }
}