'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import type { ItemFormData } from '@/lib/types/items';
import {
  validateBasicInfo,
  validateImages,
  validateVariants,
  validateSpecifications,
} from '@/lib/types/items';

interface Step5ReviewProps {
  formData: ItemFormData;
  categoryName?: string;
  subItemName?: string;
  itemCodePreview: string;
}

export default function Step5Review({
  formData,
  categoryName,
  subItemName,
  itemCodePreview,
}: Step5ReviewProps) {
  // Validate all steps
  const basicInfoErrors = validateBasicInfo(formData);
  const imageErrors = validateImages(formData.itemImages);
  const variantErrors = validateVariants(formData.variants);
  const specErrors = validateSpecifications(formData.specifications);

  const allErrors = [
    ...basicInfoErrors,
    ...imageErrors,
    ...variantErrors,
    ...specErrors,
  ];

  const isValid = allErrors.length === 0;

  return (
    <div className="space-y-6">
      {/* Validation Summary */}
      <Card className={isValid ? 'border-green-500' : 'border-yellow-500'}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isValid ? (
              <>
                <CheckCircle2 className="h-6 w-6 text-green-600" />
                Data Valid - Siap Disimpan
              </>
            ) : (
              <>
                <AlertCircle className="h-6 w-6 text-yellow-600" />
                Periksa Data Sebelum Menyimpan
              </>
            )}
          </CardTitle>
          {!isValid && (
            <CardDescription>
              Terdapat {allErrors.length} masalah yang harus diperbaiki
            </CardDescription>
          )}
        </CardHeader>
        {!isValid && (
          <CardContent>
            <ul className="space-y-1">
              {allErrors.map((error, index) => (
                <li key={index} className="text-sm text-red-600 flex items-start gap-2">
                  <span className="mt-1">•</span>
                  <span>{error}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        )}
      </Card>

      {/* Basic Info Review */}
      <Card>
        <CardHeader>
          <CardTitle>Informasi Dasar</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Kategori</p>
              <p className="font-medium">{categoryName || '-'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Sub Item</p>
              <p className="font-medium">{subItemName || '-'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-gray-500">Kode Item (Auto-generated)</p>
              <p className="font-mono font-bold text-lg text-[--color-gold]">
                {itemCodePreview}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-gray-500">Nama Item</p>
              <p className="font-medium">{formData.name || '-'}</p>
            </div>
            {formData.description && (
              <div className="col-span-2">
                <p className="text-sm text-gray-500">Deskripsi</p>
                <p className="text-sm">{formData.description}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500">Status</p>
              <Badge variant={formData.isActive ? 'default' : 'destructive'}>
                {formData.isActive ? 'Aktif' : 'Nonaktif'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Images Review */}
      <Card>
        <CardHeader>
          <CardTitle>Gambar Item ({formData.itemImages.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {formData.itemImages.length > 0 ? (
            <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
              {formData.itemImages.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={image.imageUrl}
                    alt={image.altText || `Image ${index + 1}`}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  {image.isPrimary && (
                    <Badge className="absolute top-1 left-1 text-xs bg-[--color-gold] text-gray-900">
                      Utama
                    </Badge>
                  )}
                  <span className="absolute bottom-1 right-1 bg-black bg-opacity-70 text-white text-xs px-1 rounded">
                    #{index + 1}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Belum ada gambar</p>
          )}
        </CardContent>
      </Card>

      {/* Variants Review */}
      <Card>
        <CardHeader>
          <CardTitle>Variant ({formData.variants.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {formData.variants.length > 0 ? (
            <div className="space-y-3">
              {formData.variants.map((variant, index) => (
                <div key={index} className="border rounded-lg p-3 flex items-center gap-4">
                  {variant.imageUrl && (
                    <img
                      src={variant.imageUrl}
                      alt={`${variant.color} ${variant.size}`}
                      className="w-16 h-16 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge
                        style={{
                          backgroundColor: variant.colorHex || '#000',
                          color: variant.colorHex === '#FFFFFF' ? '#000' : '#fff',
                        }}
                      >
                        {variant.color}
                      </Badge>
                      <Badge variant="secondary">{variant.size}</Badge>
                      <p className="text-sm font-mono text-gray-500">
                        SKU: {itemCodePreview}-{variant.colorCode}-{variant.sizeCode}
                      </p>
                    </div>
                    <div className="text-sm text-gray-600">
                      Harga 1: Rp {variant.price1.toLocaleString('id-ID')} | Stock: {variant.stock}{' '}
                      pcs
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">Belum ada variant</p>
          )}
        </CardContent>
      </Card>

      {/* Specifications Review */}
      {formData.specifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Spesifikasi ({formData.specifications.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {formData.specifications.map((spec, index) => (
                <div key={index} className="border rounded p-3">
                  <p className="text-sm font-medium text-gray-700">{spec.specName}</p>
                  <p className="text-sm text-gray-600">{spec.specValue}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}