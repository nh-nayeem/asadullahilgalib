import { NextRequest, NextResponse } from 'next/server';
import { validateAdminAuth } from '@/lib/admin-auth';
import { isValidMediaFolder, renameOnCloudinary } from '@/lib/cloudinary';

export async function POST(request: NextRequest) {
  // Validate admin authentication
  if (!validateAdminAuth(request)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { folder, oldFileName, newFileName } = await request.json();

    if (!folder || !oldFileName || !newFileName) {
      return NextResponse.json(
        { error: 'Folder, oldFileName, and newFileName are required' },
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

    // Validate file names (prevent moving outside the folder)
    for (const name of [oldFileName, newFileName]) {
      if (name.includes('..') || name.includes('/') || name.includes('\\')) {
        return NextResponse.json(
          { error: 'Invalid file name' },
          { status: 400 }
        );
      }
    }

    if (oldFileName === newFileName) {
      return NextResponse.json({
        success: true,
        message: 'File name unchanged',
      });
    }

    const result = await renameOnCloudinary(folder, oldFileName, newFileName);

    return NextResponse.json({
      success: true,
      message: 'File renamed successfully',
      publicId: result.publicId,
      url: result.url,
    });

  } catch (error) {
    console.error('File rename error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to rename file' },
      { status: 500 }
    );
  }
}
