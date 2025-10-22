import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { eventService } from '@/lib/events';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      companyName,
      companyEmail,
      companyWhatsapp,
      jobTitle,
      jobType,
      numberOfWorkers,
      jobDescription,
      jobRequirements,
      location,
      salary,
    } = body;

    // Validation
    if (!companyName || !companyEmail || !companyWhatsapp || !jobTitle || !jobType || !numberOfWorkers || !jobDescription) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(companyEmail)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      );
    }

    // WhatsApp number validation (basic validation for phone number format)
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
    if (!phoneRegex.test(companyWhatsapp)) {
      return NextResponse.json(
        { message: 'Invalid WhatsApp number format' },
        { status: 400 }
      );
    }

    // Number of workers validation
    const workersCount = parseInt(numberOfWorkers);
    if (isNaN(workersCount) || workersCount < 1) {
      return NextResponse.json(
        { message: 'Number of workers must be at least 1' },
        { status: 400 }
      );
    }

    // Create the employer job post
    const employerJobPost = await db.employerJobPost.create({
      data: {
        companyName: companyName.trim(),
        companyEmail: companyEmail.trim().toLowerCase(),
        companyWhatsapp: companyWhatsapp.trim(),
        jobTitle: jobTitle.trim(),
        jobType: jobType.trim(),
        numberOfWorkers: workersCount,
        jobDescription: jobDescription.trim(),
        jobRequirements: jobRequirements?.trim() || null,
        location: location?.trim() || null,
        salary: salary?.trim() || null,
        status: 'pending',
      },
    });

    // Emit WebSocket event for real-time update
    eventService.emit('new-employer-job', employerJobPost);

    return NextResponse.json(
      { 
        message: 'Job post submitted successfully',
        postId: employerJobPost.id
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error submitting employer job post:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // This endpoint could be used by admin to view all employer job posts
    const employerJobPosts = await db.employerJobPost.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(employerJobPosts);
  } catch (error) {
    console.error('Error fetching employer job posts:', error);
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}