'use client';

import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCategories } from '@/server/queries/category';
import { getSubItemsByCategory } from '@/server/queries/subitem';
import { Loader2 } from 'lucide-react';
import type { Category, SubItem, ItemFormData } from '@/lib/types/items';

interface Step1BasicInfoProps {
  formData: ItemFormData;
  onChange: (data: Partial<ItemFormData>) => void;
}

export default function Step1BasicInfo({ formData, onChange }: Step1BasicInfoProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subItems, setSubItems] = useState<SubItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingSubItems, setLoadingSubItems] = useState(false);

  useEffect(() => {
    void loadCategories();
  }, []);

  useEffect(() => {
    if (formData.categoryId) {
      void loadSubItems(formData.categoryId);
    } else {
      setSubItems([]);
    }
  }, [formData.categoryId]);

  const loadCategories = async (): Promise<void> => {
    try {
      setLoadingCategories(true);
      const data = await getCategories();
      const activeCategories = data.filter((cat) => cat.isActive);
      setCategories(activeCategories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const loadSubItems = async (categoryId: string): Promise<void> => {
    try {
      setLoadingSubItems(true);
      const data = await getSubItemsByCategory(categoryId);
      const activeSubItems = data.filter((item) => item.isActive);
      
      // Map to SubItem type
      const mappedSubItems: SubItem[] = activeSubItems.map((item) => ({
        id: item.id,
        name: item.name,
        prefix: item.prefix,
        categoryId: item.categoryId,
        isActive: item.isActive,
        categories: item.categories,
      }));
      
      setSubItems(mappedSubItems);
      
      // Reset subItemId if current selection is not in new list
      if (formData.subItemId) {
        const exists = mappedSubItems.some((item) => item.id === formData.subItemId);
        if (!exists) {
          onChange({ subItemId: '' });
        }
      }
    } catch (error) {
      console.error('Failed to load sub items:', error);
      setSubItems([]);
    } finally {
      setLoadingSubItems(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Informasi Dasar Item</CardTitle>
        <CardDescription>
          Pilih kategori dan sub item, lalu isi informasi dasar produk
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Category Selection */}
        <div className="space-y-2">
          <Label htmlFor="categoryId">
            Kategori <span className="text-red-500">*</span>
          </Label>
          {loadingCategories ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-[--color-gold]" />
            </div>
          ) : (
            <Select
              value={formData.categoryId}
              onValueChange={(value) => onChange({ categoryId: value, subItemId: '' })}
            >
              <SelectTrigger id="categoryId">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name} ({category.prefix})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* SubItem Selection */}
        <div className="space-y-2">
          <Label htmlFor="subItemId">
            Sub Item <span className="text-red-500">*</span>
          </Label>
          {loadingSubItems ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-[--color-gold]" />
            </div>
          ) : (
            <Select
              value={formData.subItemId}
              onValueChange={(value) => onChange({ subItemId: value })}
              disabled={!formData.categoryId || subItems.length === 0}
            >
              <SelectTrigger id="subItemId">
                <SelectValue placeholder="Pilih sub item" />
              </SelectTrigger>
              <SelectContent>
                {subItems.map((subItem) => (
                  <SelectItem key={subItem.id} value={subItem.id}>
                    {subItem.name} ({subItem.prefix})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {formData.categoryId && subItems.length === 0 && !loadingSubItems && (
            <p className="text-sm text-yellow-600">
              Belum ada sub item aktif untuk kategori ini
            </p>
          )}
        </div>

        {/* Item Code Preview */}
        {formData.categoryId && formData.subItemId && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-medium text-blue-900 mb-1">Preview Kode Item:</p>
            <p className="text-lg font-mono font-bold text-blue-700">
              {categories.find((c) => c.id === formData.categoryId)?.prefix}-
              {subItems.find((s) => s.id === formData.subItemId)?.prefix}-XXX
            </p>
            <p className="text-xs text-blue-600 mt-1">
              *Nomor urut akan di-generate otomatis
            </p>
          </div>
        )}

        {/* Item Name */}
        <div className="space-y-2">
          <Label htmlFor="name">
            Nama Item <span className="text-red-500">*</span>
          </Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Contoh: Ikat Pinggang Kulit Premium"
            maxLength={200}
          />
          <p className="text-xs text-gray-500">{formData.name.length}/200 karakter</p>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Deskripsi</Label>
          <Textarea
            id="description"
            value={formData.description || ''}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Masukkan deskripsi produk (opsional)"
            rows={5}
            maxLength={1000}
          />
          <p className="text-xs text-gray-500">
            {(formData.description || '').length}/1000 karakter
          </p>
        </div>

        {/* Active Status */}
        <div className="flex items-center space-x-2">
          <Checkbox
            id="isActive"
            checked={formData.isActive}
            onCheckedChange={(checked) => onChange({ isActive: checked === true })}
          />
          <Label htmlFor="isActive" className="cursor-pointer font-normal">
            Item aktif (dapat ditampilkan/dijual)
          </Label>
        </div>
      </CardContent>
    </Card>
  );
}