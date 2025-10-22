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

export async function GET(request: NextRequest) {
  const admin = verifyAdminToken(request);
  
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // Get all regular jobs
    const regularJobs = await db.job.findMany({
      orderBy: { createdAt: 'desc' },
    });

    // Get all employer job posts
    const employerJobs = await db.employerJobPost.findMany({
      orderBy: { createdAt: 'desc' },
    });

    // Transform regular jobs to unified format
    const unifiedRegularJobs = regularJobs.map(job => ({
      id: job.id,
      title: job.title,
      company: job.company,
      location: job.location,
      salary: job.salary,
      jobType: job.jobType,
      description: job.description,
      requirements: job.requirements,
      status: job.isActive ? 'active' : 'inactive',
      source: 'direct', // Indicates this was posted directly by admin/users
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      // Additional fields for compatibility
      companyName: job.company,
      companyEmail: null,
      companyWhatsapp: null,
      numberOfWorkers: 1,
      jobDescription: job.description,
      jobRequirements: job.requirements,
    }));

    // Transform employer jobs to unified format
    const unifiedEmployerJobs = employerJobs.map(job => ({
      id: job.id,
      title: job.jobTitle,
      company: job.companyName,
      location: job.location,
      salary: job.salary,
      jobType: job.jobType,
      description: job.jobDescription,
      requirements: job.jobRequirements || '',
      status: job.status,
      source: 'employer', // Indicates this was submitted by employer
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
      // Additional fields for compatibility
      companyName: job.companyName,
      companyEmail: job.companyEmail,
      companyWhatsapp: job.companyWhatsapp,
      numberOfWorkers: job.numberOfWorkers,
      jobDescription: job.jobDescription,
      jobRequirements: job.jobRequirements,
    }));

    // Combine all jobs and sort by creation date
    const allJobs = [...unifiedRegularJobs, ...unifiedEmployerJobs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      jobs: allJobs,
      summary: {
        total: allJobs.length,
        regularJobs: unifiedRegularJobs.length,
        employerJobs: unifiedEmployerJobs.length,
        active: allJobs.filter(job => job.status === 'active' || job.status === 'approved').length,
        pending: allJobs.filter(job => job.status === 'pending').length,
        rejected: allJobs.filter(job => job.status === 'rejected' || job.status === 'inactive').length,
      }
    });

  } catch (error) {
    console.error('Error fetching all jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch jobs' }, { status: 500 });
  }
}