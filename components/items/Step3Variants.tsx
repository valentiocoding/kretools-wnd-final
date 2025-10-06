'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Pencil, Trash2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import type { ItemFormData, ItemVariant } from '@/lib/types/items';
import { DEFAULT_COLORS, DEFAULT_SIZES } from '@/lib/types/items';
import { validateImageFile, createImagePreview } from '@/lib/utils/ImageUpload';

interface Step3VariantsProps {
  formData: ItemFormData;
  onChange: (data: Partial<ItemFormData>) => void;
}

export default function Step3Variants({ formData, onChange }: Step3VariantsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [currentVariant, setCurrentVariant] = useState<ItemVariant>({
    color: '',
    colorCode: '',
    colorHex: '',
    size: '',
    sizeCode: '',
    stock: 0,
    minStock: 0,
    costPrice: 0,
    price1: 0,
    price2: 0,
    price3: 0,
    imageUrl: '',
    isActive: true,
  });

  const openDialog = (index?: number): void => {
    if (index !== undefined && index !== null) {
      setEditingIndex(index);
      setCurrentVariant({ ...formData.variants[index] });
    } else {
      setEditingIndex(null);
      setCurrentVariant({
        color: '',
        colorCode: '',
        colorHex: '',
        size: '',
        sizeCode: '',
        stock: 0,
        minStock: 0,
        costPrice: 0,
        price1: 0,
        price2: 0,
        price3: 0,
        imageUrl: '',
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = (): void => {
    setIsDialogOpen(false);
    setEditingIndex(null);
  };

  const handleSaveVariant = (): void => {
    // Validation
    if (!currentVariant.color || !currentVariant.colorCode) {
      toast.error('Warna harus diisi');
      return;
    }
    if (!currentVariant.size || !currentVariant.sizeCode) {
      toast.error('Ukuran harus diisi');
      return;
    }
    if (currentVariant.price1 <= 0) {
      toast.error('Harga 1 harus lebih dari 0');
      return;
    }

    // Check duplicate (skip current editing index)
    const isDuplicate = formData.variants.some((v, i) => {
      if (i === editingIndex) return false;
      return v.colorCode === currentVariant.colorCode && v.sizeCode === currentVariant.sizeCode;
    });

    if (isDuplicate) {
      toast.error('Kombinasi warna dan ukuran sudah ada');
      return;
    }

    const newVariants = [...formData.variants];
    if (editingIndex !== null) {
      newVariants[editingIndex] = currentVariant;
      toast.success('Variant berhasil diupdate');
    } else {
      newVariants.push(currentVariant);
      toast.success('Variant berhasil ditambahkan');
    }

    onChange({ variants: newVariants });
    closeDialog();
  };

  const handleRemoveVariant = (index: number): void => {
    const variantToRemove = formData.variants[index];

    // Revoke blob URL if exists
    if (variantToRemove?.imageUrl && variantToRemove.imageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(variantToRemove.imageUrl);
    }

    const newVariants = formData.variants.filter((_, i) => i !== index);
    onChange({ variants: newVariants });
    toast.success('Variant berhasil dihapus');
  };

  const handleColorSelect = (colorCode: string): void => {
    const color = DEFAULT_COLORS.find((c) => c.code === colorCode);
    if (color) {
      setCurrentVariant((prev) => ({
        ...prev,
        color: color.name,
        colorCode: color.code,
        colorHex: color.hex,
      }));
    }
  };

  const handleSizeSelect = (sizeCode: string): void => {
    const size = DEFAULT_SIZES.find((s) => s.code === sizeCode);
    if (size) {
      setCurrentVariant((prev) => ({
        ...prev,
        size: size.label,
        sizeCode: size.code,
      }));
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast.error(validation.error || 'File tidak valid');
      return;
    }

    try {
      // Create preview URL
      const previewUrl = await createImagePreview(file);

      // Revoke old blob URL if exists
      if (currentVariant.imageUrl && currentVariant.imageUrl.startsWith('blob:')) {
        URL.revokeObjectURL(currentVariant.imageUrl);
      }

      setCurrentVariant((prev) => ({
        ...prev,
        imageUrl: previewUrl,
        file: file,
      }));

      toast.success('Gambar variant berhasil dipilih');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memproses gambar';
      toast.error(message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Variant Item</CardTitle>
            <CardDescription>
              Buat variant berdasarkan warna dan ukuran. Setiap variant memiliki SKU dan harga
              tersendiri.
            </CardDescription>
          </div>
          <Button
            onClick={() => openDialog()}
            className="bg-[--color-gold] hover:bg-[--color-gold]/90 text-gray-900"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Variant
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {formData.variants.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="mb-4">Belum ada variant yang dibuat</p>
            <Button variant="outline" onClick={() => openDialog()}>
              <Plus className="mr-2 h-4 w-4" />
              Tambah Variant Pertama
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {formData.variants.map((variant, index) => (
              <div
                key={index}
                className="border rounded-lg p-4 flex items-start gap-4 hover:bg-gray-50 transition"
              >
                {/* Variant Image */}
                <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  {variant.imageUrl ? (
                    <img
                      src={variant.imageUrl}
                      alt={`${variant.color} ${variant.size}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Upload className="w-8 h-8" />
                    </div>
                  )}
                </div>

                {/* Variant Info */}
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge
                      variant="outline"
                      style={{
                        backgroundColor: variant.colorHex || '#000',
                        color: variant.colorHex === '#FFFFFF' ? '#000' : '#fff',
                        borderColor: variant.colorHex === '#FFFFFF' ? '#ccc' : 'transparent',
                      }}
                    >
                      {variant.color} ({variant.colorCode})
                    </Badge>
                    <Badge variant="secondary">
                      {variant.size} ({variant.sizeCode})
                    </Badge>
                    <Badge variant={variant.isActive ? 'default' : 'destructive'}>
                      {variant.isActive ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Harga 1:</span>
                      <p className="font-semibold">Rp {variant.price1.toLocaleString('id-ID')}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Harga 2:</span>
                      <p className="font-semibold">
                        {variant.price2 ? `Rp ${variant.price2.toLocaleString('id-ID')}` : '-'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Stock:</span>
                      <p className="font-semibold">{variant.stock} pcs</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Min Stock:</span>
                      <p className="font-semibold">{variant.minStock} pcs</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button variant="ghost" size="icon" onClick={() => openDialog(index)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveVariant(index)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Variant Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingIndex !== null ? 'Edit Variant' : 'Tambah Variant'}
              </DialogTitle>
              <DialogDescription>Isi informasi variant produk</DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              {/* Color Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="colorCode">
                    Warna <span className="text-red-500">*</span>
                  </Label>
                  <Select value={currentVariant.colorCode} onValueChange={handleColorSelect}>
                    <SelectTrigger id="colorCode">
                      <SelectValue placeholder="Pilih warna" />
                    </SelectTrigger>
                    <SelectContent>
                      {DEFAULT_COLORS.map((color) => (
                        <SelectItem key={color.code} value={color.code}>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-4 h-4 rounded border"
                              style={{ backgroundColor: color.hex }}
                            />
                            {color.name} ({color.code})
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="colorHex">Kode Hex (Opsional)</Label>
                  <Input
                    id="colorHex"
                    type="text"
                    value={currentVariant.colorHex || ''}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({ ...prev, colorHex: e.target.value }))
                    }
                    placeholder="#000000"
                    maxLength={7}
                  />
                </div>
              </div>

              {/* Size Selection */}
              <div className="space-y-2">
                <Label htmlFor="sizeCode">
                  Ukuran <span className="text-red-500">*</span>
                </Label>
                <Select value={currentVariant.sizeCode} onValueChange={handleSizeSelect}>
                  <SelectTrigger id="sizeCode">
                    <SelectValue placeholder="Pilih ukuran" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEFAULT_SIZES.map((size) => (
                      <SelectItem key={size.code} value={size.code}>
                        {size.label} ({size.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Prices */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price1">
                    Harga 1 <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="price1"
                    type="number"
                    value={currentVariant.price1}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        price1: parseFloat(e.target.value) || 0,
                      }))
                    }
                    min={0}
                    step={1000}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price2">Harga 2</Label>
                  <Input
                    id="price2"
                    type="number"
                    value={currentVariant.price2 || 0}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        price2: parseFloat(e.target.value) || undefined,
                      }))
                    }
                    min={0}
                    step={1000}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="price3">Harga 3</Label>
                  <Input
                    id="price3"
                    type="number"
                    value={currentVariant.price3 || 0}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        price3: parseFloat(e.target.value) || undefined,
                      }))
                    }
                    min={0}
                    step={1000}
                  />
                </div>
              </div>

              {/* Stock */}
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stock">Stock</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={currentVariant.stock}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        stock: parseInt(e.target.value) || 0,
                      }))
                    }
                    min={0}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="minStock">Min Stock</Label>
                  <Input
                    id="minStock"
                    type="number"
                    value={currentVariant.minStock}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        minStock: parseInt(e.target.value) || 0,
                      }))
                    }
                    min={0}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="costPrice">Harga Modal</Label>
                  <Input
                    id="costPrice"
                    type="number"
                    value={currentVariant.costPrice || 0}
                    onChange={(e) =>
                      setCurrentVariant((prev) => ({
                        ...prev,
                        costPrice: parseFloat(e.target.value) || undefined,
                      }))
                    }
                    min={0}
                    step={1000}
                  />
                </div>
              </div>

              {/* Active Status */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="variantActive"
                  checked={currentVariant.isActive}
                  onCheckedChange={(checked) =>
                    setCurrentVariant((prev) => ({ ...prev, isActive: checked === true }))
                  }
                />
                <Label htmlFor="variantActive" className="cursor-pointer font-normal">
                  Variant aktif
                </Label>
              </div>

              {/* Variant Image Upload */}
              <div className="space-y-2">
                <Label>Gambar Variant (Opsional)</Label>
                <div className="flex items-center gap-4">
                  {currentVariant.imageUrl ? (
                    <div className="relative">
                      <img
                        src={currentVariant.imageUrl}
                        alt="Variant preview"
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-6 w-6"
                        onClick={() => {
                          if (currentVariant.imageUrl?.startsWith('blob:')) {
                            URL.revokeObjectURL(currentVariant.imageUrl);
                          }
                          setCurrentVariant((prev) => ({ ...prev, imageUrl: '', file: undefined }));
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <Label
                      htmlFor="variant-image"
                      className="flex items-center justify-center w-24 h-24 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50"
                    >
                      <Upload className="w-8 h-8 text-gray-400" />
                    </Label>
                  )}
                  <Input
                    id="variant-image"
                    type="file"
                    className="hidden"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleImageSelect}
                  />
                  <div className="text-sm text-gray-500">
                    <p>Upload gambar khusus untuk variant ini</p>
                    <p className="text-xs">PNG, JPG, WebP (Max 5MB)</p>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Batal
              </Button>
              <Button
                onClick={handleSaveVariant}
                className="bg-[--color-gold] hover:bg-[--color-gold]/90 text-gray-900"
              >
                {editingIndex !== null ? 'Update' : 'Tambah'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}