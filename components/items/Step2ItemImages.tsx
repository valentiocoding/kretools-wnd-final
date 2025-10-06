'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Upload, X, Star, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import type { ItemFormData, ItemImage } from '@/lib/types/items';
import { validateImageFiles, createImagePreview } from '@/lib/utils/ImageUpload';

interface Step2ItemImagesProps {
  formData: ItemFormData;
  onChange: (data: Partial<ItemFormData>) => void;
}

export default function Step2ItemImages({ formData, onChange }: Step2ItemImagesProps) {
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Validate files
    const validation = validateImageFiles(files);
    if (!validation.valid) {
      validation.errors.forEach((error) => toast.error(error));
      return;
    }

    try {
      // Create preview URLs for all files
      const newImages: ItemImage[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const previewUrl = await createImagePreview(file);

        newImages.push({
          imageUrl: previewUrl, // Blob URL for preview
          altText: formData.name || 'Item image',
          displayOrder: formData.itemImages.length + i,
          isPrimary: formData.itemImages.length === 0 && i === 0, // First image is primary
          file: file, // Store original file for upload later
        });
      }

      onChange({
        itemImages: [...formData.itemImages, ...newImages],
      });

      toast.success(`${files.length} gambar berhasil ditambahkan (akan diupload saat submit)`);

      // Reset input
      e.target.value = '';
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memproses gambar';
      toast.error(message);
    }
  };

  const handleRemoveImage = (index: number): void => {
    const imageToRemove = formData.itemImages[index];

    // Revoke blob URL to free memory
    if (imageToRemove && imageToRemove.imageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(imageToRemove.imageUrl);
    }

    const newImages = formData.itemImages.filter((_, i) => i !== index);

    // If removed image was primary, set first image as primary
    if (imageToRemove?.isPrimary && newImages.length > 0) {
      newImages[0].isPrimary = true;
    }

    // Update display order
    newImages.forEach((img, i) => {
      img.displayOrder = i;
    });

    onChange({ itemImages: newImages });
    toast.success('Gambar berhasil dihapus');
  };

  const handleSetPrimary = (index: number): void => {
    const newImages = formData.itemImages.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));

    onChange({ itemImages: newImages });
    toast.success('Gambar utama berhasil diubah');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gambar Item</CardTitle>
        <CardDescription>
          Upload gambar produk. Minimal 1 gambar, maksimal 10 gambar. Gambar akan diupload saat
          item dibuat.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Upload Button */}
        <div className="flex items-center justify-center w-full">
          <Label
            htmlFor="item-images"
            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 border-gray-300"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <Upload className="w-10 h-10 mb-3 text-gray-400" />
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">Klik untuk pilih gambar</span> atau drag and drop
              </p>
              <p className="text-xs text-gray-500">PNG, JPG, WebP (Max 5MB per file)</p>
            </div>
            <Input
              id="item-images"
              type="file"
              className="hidden"
              accept="image/png,image/jpeg,image/jpg,image/webp"
              multiple
              onChange={handleFileSelect}
              disabled={formData.itemImages.length >= 10}
            />
          </Label>
        </div>

        {/* Image Count */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">{formData.itemImages.length} / 10 gambar</p>
          {formData.itemImages.length > 0 && (
            <Badge variant="outline">
              {formData.itemImages.filter((img) => img.isPrimary).length} gambar utama
            </Badge>
          )}
        </div>

        {/* Image Grid */}
        {formData.itemImages.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {formData.itemImages.map((image, index) => (
              <div
                key={index}
                className={`relative group rounded-lg overflow-hidden border-2 ${
                  image.isPrimary ? 'border-[--color-gold]' : 'border-gray-200'
                }`}
              >
                {/* Image */}
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={image.imageUrl}
                    alt={image.altText || `Image ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className=" absolute inset-0 flex items-center justify-center bg-gray-200">
                    <ImageIcon className="w-12 h-12 text-gray-400" />
                  </div>
                </div>

                {/* Primary Badge */}
                {image.isPrimary && (
                  <div className="absolute top-2 left-2">
                    <Badge className="bg-[--color-gold] text-gray-900">
                      <Star className="w-3 h-3 mr-1" />
                      Utama
                    </Badge>
                  </div>
                )}

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  {!image.isPrimary && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSetPrimary(index)}
                      title="Set sebagai gambar utama"
                    >
                      <Star className="w-4 h-4" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleRemoveImage(index)}
                    title="Hapus gambar"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>

                {/* Display Order */}
                <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                  #{index + 1}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {formData.itemImages.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <ImageIcon className="w-16 h-16 mx-auto mb-3 text-gray-300" />
            <p>Belum ada gambar yang dipilih</p>
            <p className="text-sm mt-1">Gambar akan diupload saat item dibuat</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}