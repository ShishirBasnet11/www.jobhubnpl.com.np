import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'your-secret-key';

function verifyAdminToken(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  console.log('Clear history - Auth header:', authHeader ? 'exists' : 'missing');
  const token = authHeader?.replace('Bearer ', '');
  console.log('Clear history - Extracted token:', token ? 'exists' : 'missing');
  
  if (!token) {
    console.log('Clear history - No token found');
    return null;
  }

  try {
    console.log('Clear history - Attempting to verify token');
    const decoded = jwt.verify(token, JWT_SECRET) as { isAdmin: boolean; username: string };
    console.log('Clear history - Token decoded successfully:', decoded);
    return decoded.isAdmin ? decoded : null;
  } catch (error) {
    console.log('Clear history - Token verification failed:', error);
    return null;
  }
}

export async function DELETE(request: NextRequest) {
  console.log('=== CLEAR APPROVAL HISTORY REQUEST ===');
  
  const admin = verifyAdminToken(request);
  console.log('Clear history - Admin verification result:', admin ? 'success' : 'failed');
  
  if (!admin) {
    console.log('Clear history - Unauthorized access attempt');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    console.log('Clear history - Starting deletion process...');
    
    // First, get the count of records to be deleted
    const totalCount = await db.jobApprovalHistory.count();
    console.log(`Clear history - Found ${totalCount} approval history records to delete`);
    
    if (totalCount === 0) {
      console.log('Clear history - No records to delete');
      return NextResponse.json({
        message: 'No approval history records to delete',
        deletedCount: 0
      });
    }
    
    // Delete all approval history records
    const deleteResult = await db.jobApprovalHistory.deleteMany({});
    console.log(`Clear history - Successfully deleted ${deleteResult.count} records`);
    
    // Log the action for audit purposes (you might want to create a separate audit log)
    console.log(`Clear history - Admin ${admin.username} deleted ${deleteResult.count} approval history records`);
    
    return NextResponse.json({
      message: `Successfully deleted ${deleteResult.count} approval history records`,
      deletedCount: deleteResult.count,
      deletedBy: admin.username,
      deletedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Clear history - Error deleting approval history:', error);
    return NextResponse.json({ 
      error: 'Failed to clear approval history',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}