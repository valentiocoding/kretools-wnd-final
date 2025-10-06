import { NextRequest, NextResponse } from 'next/server';

const API_URL = 'https://images.kretools.id/api';
const API_TOKEN = process.env.IMAGE_API_TOKEN || 'your_super_secret_token_change_this_12345';

interface ApiErrorResponse {
  error: string;
}

interface UploadSuccessResponse {
  success?: boolean;
  url?: string;
  urls?: string[];
  filename?: string;
  filenames?: string[];
  // VPS API format
  message?: string;
  count?: number;
  files?: Array<{
    filename: string;
    url: string;
  }>;
}

interface FileListResponse {
  files: Array<{
    name: string;
    size: number;
    url: string;
  }>;
}

// Helper to log errors
function logError(context: string, error: unknown, response?: Response): void {
  console.error(`[API Images] ${context}:`, {
    error: error instanceof Error ? error.message : error,
    status: response?.status,
    statusText: response?.statusText,
    apiUrl: API_URL,
    hasToken: !!API_TOKEN,
  });
}

/**
 * GET - List files or health check
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const endpoint = searchParams.get('endpoint') || 'files';

  console.log('[API Images] GET request:', { endpoint, hasToken: !!API_TOKEN });

  try {
    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      logError('GET failed', errorText, response);
      return NextResponse.json<ApiErrorResponse>(
        { error: `API Error: ${response.status} ${errorText}` },
        { status: response.status }
      );
    }

    const data = (await response.json()) as FileListResponse;
    return NextResponse.json(data);
  } catch (error) {
    logError('GET exception', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch from API';
    return NextResponse.json<ApiErrorResponse>({ error: message }, { status: 500 });
  }
}

/**
 * POST - Upload file(s)
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  console.log('[API Images] POST request received');

  try {
    const formData = await request.formData();
    
    // Get optional prefix for renaming
    const prefix = formData.get('prefix') as string | null;
    
    // Log what we received
    const files = formData.getAll('files');
    const singleFile = formData.get('file');
    console.log('[API Images] Files received:', {
      filesCount: files.length,
      hasSingleFile: !!singleFile,
      prefix,
    });

    // Check if multiple files
    const isMultiple =
      files.length > 1 || (files.length === 1 && files[0] instanceof File && !singleFile);

    // Choose endpoint based on single or multiple upload
    const endpoint = isMultiple ? 'upload-multiple' : 'upload';
    
    // Create new FormData for VPS with renamed files
    const vpsFormData = new FormData();
    
    if (isMultiple) {
      files.forEach((file, index) => {
        if (file instanceof File) {
          // Rename file if prefix provided
          const renamedFile = prefix 
            ? new File([file], `${prefix}-${Date.now()}-${index}${getFileExtension(file.name)}`, { type: file.type })
            : file;
          vpsFormData.append('files', renamedFile);
        }
      });
    } else if (singleFile instanceof File) {
      // Rename single file if prefix provided
      const renamedFile = prefix 
        ? new File([singleFile], `${prefix}-${Date.now()}${getFileExtension(singleFile.name)}`, { type: singleFile.type })
        : singleFile;
      vpsFormData.append('file', renamedFile);
    }
    
    console.log('[API Images] Uploading to:', `${API_URL}/${endpoint}`);

    const response = await fetch(`${API_URL}/${endpoint}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
      },
      body: vpsFormData,
    });

    console.log('[API Images] Upload response:', {
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logError('POST failed', errorText, response);
      
      // Try to parse as JSON
      try {
        const errorData: ApiErrorResponse = JSON.parse(errorText);
        return NextResponse.json(errorData, { status: response.status });
      } catch {
        return NextResponse.json<ApiErrorResponse>(
          { error: `Upload failed: ${response.status} - ${errorText.substring(0, 200)}` },
          { status: response.status }
        );
      }
    }

    const responseText = await response.text();
    console.log('[API Images] Response text:', responseText.substring(0, 200));

    // Parse response
    let data: UploadSuccessResponse;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      logError('Failed to parse response', parseError);
      return NextResponse.json<ApiErrorResponse>(
        { error: 'Invalid JSON response from image server' },
        { status: 500 }
      );
    }

    // Normalize response format
    // VPS API returns: { files: [{ filename, url }] }
    // We need: { success: true, urls: [...] } or { success: true, url: '...' }
    if (data.files && Array.isArray(data.files)) {
      const normalized: UploadSuccessResponse = {
        success: true,
        urls: data.files.map((f) => f.url),
        filenames: data.files.map((f) => f.filename),
        count: data.count,
        message: data.message,
      };
      
      // If single file, also set url property
      if (data.files.length === 1) {
        normalized.url = data.files[0].url;
        normalized.filename = data.files[0].filename;
      }
      
      console.log('[API Images] Normalized response:', normalized);
      return NextResponse.json(normalized);
    }

    // Return as-is if already in correct format
    return NextResponse.json(data);
  } catch (error) {
    logError('POST exception', error);
    const message = error instanceof Error ? error.message : 'Upload failed';
    return NextResponse.json<ApiErrorResponse>({ error: message }, { status: 500 });
  }
}

// Helper function to get file extension
function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  return lastDot !== -1 ? filename.substring(lastDot) : '';
}

/**
 * DELETE - Delete file
 */
export async function DELETE(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('filename');

  console.log('[API Images] DELETE request:', { filename });

  if (!filename) {
    return NextResponse.json<ApiErrorResponse>(
      { error: 'Filename is required' },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`${API_URL}/delete/${encodeURIComponent(filename)}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      logError('DELETE failed', errorText, response);
      
      try {
        const errorData: ApiErrorResponse = JSON.parse(errorText);
        return NextResponse.json(errorData, { status: response.status });
      } catch {
        return NextResponse.json<ApiErrorResponse>(
          { error: `Delete failed: ${response.status}` },
          { status: response.status }
        );
      }
    }

    const data = (await response.json()) as { success: boolean; message: string };
    return NextResponse.json(data);
  } catch (error) {
    logError('DELETE exception', error);
    const message = error instanceof Error ? error.message : 'Delete failed';
    return NextResponse.json<ApiErrorResponse>({ error: message }, { status: 500 });
  }
}