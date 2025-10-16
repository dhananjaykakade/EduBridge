export async function uploadToCloudinary(file: File): Promise<{ url: string; size: number; format: string }> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/auto/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  if (!response.ok) {
    throw new Error('Cloudinary upload failed')
  }

  const data = await response.json()
  return {
    url: data.secure_url,
    size: data.bytes,
    format: data.format
  }
}

export async function generatePdfThumbnail(file: File): Promise<string> {
  // This is a simplified example - in a real app, you might use a PDF.js library
  // or a server-side service to generate thumbnails from PDFs
  
  // For now, return a placeholder or use a service like PDF.co for thumbnail generation
  return '/pdf-placeholder.png'
}