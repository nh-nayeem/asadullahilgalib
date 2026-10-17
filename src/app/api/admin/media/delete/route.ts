import { NextRequest, NextResponse } from 'next/server';
import { validateAdminAuth } from '@/lib/admin-auth';
import { deleteFromCloudinary, isValidMediaFolder } from '@/lib/cloudinary';

export async function DELETE(request: NextRequest) {
  // Validate admin authentication
  if (!validateAdminAuth(request)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { folder, fileName } = await request.json();

    if (!folder || !fileName) {
      return NextResponse.json(
        { error: 'Folder and fileName are required' },
        { status: 400 }
      );
    }

    // Validate folder name
    if (!isValidMediaFolder(folder)) {
      return NextResponse.json(
        { error: 'Invalid folder' },
        { status: 400 }
      );
    }

    // Validate file name (prevent deleting outside the folder)
    if (fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
      return NextResponse.json(
        { error: 'Invalid file name' },
        { status: 400 }
      );
    }

    const deleted = await deleteFromCloudinary(folder, fileName);
    if (!deleted) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
      fileName,
      folder,
    });

  } catch (error) {
    console.error('File deletion error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete file' },
      { status: 500 }
    );
  }
}
