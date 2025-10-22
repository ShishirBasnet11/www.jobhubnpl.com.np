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
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = (page - 1) * limit;

    let whereClause = {};
    if (postId) {
      whereClause = { employerJobPostId: postId };
    }

    // Fetch approval history with related job post info
    const history = await db.jobApprovalHistory.findMany({
      where: whereClause,
      include: {
        employerJobPost: {
          select: {
            id: true,
            jobTitle: true,
            companyName: true,
            companyEmail: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip,
      take: limit
    });

    // Get total count for pagination
    const totalCount = await db.jobApprovalHistory.count({
      where: whereClause
    });

    return NextResponse.json({
      history,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching approval history:', error);
    return NextResponse.json({ error: 'Failed to fetch approval history' }, { status: 500 });
  }
}