import { NextRequest, NextResponse } from 'next/server';
import { validateAdminAuth } from '@/lib/admin-auth';
import { listCloudinaryFiles, MEDIA_FOLDERS } from '@/lib/cloudinary';

export async function GET(request: NextRequest) {
  // Validate admin authentication
  if (!validateAdminAuth(request)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const counts = await Promise.all(
      MEDIA_FOLDERS.map(folder =>
        listCloudinaryFiles(folder)
          .then(files => files.length)
          .catch(error => {
            // Folder might not exist yet, continue with others
            console.log(`Cloudinary folder ${folder} not accessible:`, error);
            return 0;
          })
      )
    );

    return NextResponse.json({
      count: counts.reduce((sum, count) => sum + count, 0),
      folders: MEDIA_FOLDERS,
    });

  } catch (error) {
    console.error('Media stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch media stats' },
      { status: 500 }
    );
  }
}
