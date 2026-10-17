import { NextRequest, NextResponse } from 'next/server';
import { validateAdminAuth } from '@/lib/admin-auth';
import { isValidMediaFolder, uploadToCloudinary } from '@/lib/cloudinary';

export async function POST(request: NextRequest) {
  // Validate admin authentication
  if (!validateAdminAuth(request)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = formData.get('folder') as string;
    const fileName = formData.get('fileName') as string;
    // Replacing an existing file keeps its URL, so content JSON stays valid
    const replace = formData.get('replace') === 'true';

    if (!file || !folder || !fileName) {
      return NextResponse.json(
        { error: 'File, folder, and fileName are required' },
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

    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Only image files can be uploaded' },
        { status: 400 }
      );
    }

    const result = await uploadToCloudinary(folder, fileName, file, { overwrite: replace });

    if (result.existing) {
      return NextResponse.json(
        { error: `A file named "${result.publicId}" already exists. Use edit to replace it.`, url: result.url },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: replace ? 'File updated successfully' : 'File uploaded successfully',
      publicId: result.publicId,
      url: result.url,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to upload file' },
      { status: 500 }
    );
  }
}
