'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { toast } from 'sonner';
import type { ItemFormData, Specification } from '@/lib/types/items';

interface Step4SpecificationsProps {
  formData: ItemFormData;
  onChange: (data: Partial<ItemFormData>) => void;
}

export default function Step4Specifications({ formData, onChange }: Step4SpecificationsProps) {
  const [newSpec, setNewSpec] = useState<Specification>({
    specName: '',
    specValue: '',
    displayOrder: 0,
  });

  const handleAddSpec = (): void => {
    if (!newSpec.specName.trim()) {
      toast.error('Nama spesifikasi harus diisi');
      return;
    }
    if (!newSpec.specValue.trim()) {
      toast.error('Nilai spesifikasi harus diisi');
      return;
    }

    // Check duplicate
    const isDuplicate = formData.specifications.some(
      (spec) => spec.specName.toLowerCase() === newSpec.specName.toLowerCase()
    );

    if (isDuplicate) {
      toast.error('Nama spesifikasi sudah ada');
      return;
    }

    const newSpecs = [
      ...formData.specifications,
      {
        ...newSpec,
        displayOrder: formData.specifications.length,
      },
    ];

    onChange({ specifications: newSpecs });
    setNewSpec({ specName: '', specValue: '', displayOrder: 0 });
    toast.success('Spesifikasi berhasil ditambahkan');
  };

  const handleRemoveSpec = (index: number): void => {
    const newSpecs = formData.specifications.filter((_, i) => i !== index);
    
    // Update display order
    newSpecs.forEach((spec, i) => {
      spec.displayOrder = i;
    });

    onChange({ specifications: newSpecs });
    toast.success('Spesifikasi berhasil dihapus');
  };

  const handleUpdateSpec = (index: number, field: 'specName' | 'specValue', value: string): void => {
    const newSpecs = [...formData.specifications];
    newSpecs[index] = {
      ...newSpecs[index],
      [field]: value,
    };
    onChange({ specifications: newSpecs });
  };

  const handleMoveSpec = (index: number, direction: 'up' | 'down'): void => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= formData.specifications.length) return;

    const newSpecs = [...formData.specifications];
    [newSpecs[index], newSpecs[newIndex]] = [newSpecs[newIndex], newSpecs[index]];

    // Update display order
    newSpecs.forEach((spec, i) => {
      spec.displayOrder = i;
    });

    onChange({ specifications: newSpecs });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spesifikasi Item</CardTitle>
        <CardDescription>
          Tambahkan spesifikasi detail produk seperti material, dimensi, berat, dll (opsional)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add New Specification */}
        <div className="border rounded-lg p-4 bg-gray-50">
          <h3 className="font-semibold mb-4">Tambah Spesifikasi Baru</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="newSpecName">Nama Spesifikasi</Label>
              <Input
                id="newSpecName"
                value={newSpec.specName}
                onChange={(e) => setNewSpec({ ...newSpec, specName: e.target.value })}
                placeholder="Contoh: Material"
                maxLength={100}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newSpecValue">Nilai</Label>
              <Input
                id="newSpecValue"
                value={newSpec.specValue}
                onChange={(e) => setNewSpec({ ...newSpec, specValue: e.target.value })}
                placeholder="Contoh: Kulit Asli"
              />
            </div>
          </div>
          <Button
            onClick={handleAddSpec}
            className="mt-4 bg-[--color-gold] hover:bg-[--color-gold]/90 text-gray-900"
          >
            <Plus className="mr-2 h-4 w-4" />
            Tambah Spesifikasi
          </Button>
        </div>

        {/* Specifications List */}
        {formData.specifications.length > 0 ? (
          <div className="space-y-2">
            <h3 className="font-semibold mb-2">Daftar Spesifikasi ({formData.specifications.length})</h3>
            {formData.specifications.map((spec, index) => (
              <div
                key={index}
                className="border rounded-lg p-4 flex items-center gap-4 bg-white hover:bg-gray-50 transition"
              >
                {/* Drag Handle */}
                <div className="cursor-move text-gray-400">
                  <GripVertical className="h-5 w-5" />
                </div>

                {/* Order Number */}
                <div className="text-sm font-mono text-gray-500 w-8">
                  #{index + 1}
                </div>

                {/* Spec Name */}
                <div className="flex-1">
                  <Input
                    value={spec.specName}
                    onChange={(e) => handleUpdateSpec(index, 'specName', e.target.value)}
                    placeholder="Nama spesifikasi"
                    maxLength={100}
                  />
                </div>

                {/* Spec Value */}
                <div className="flex-1">
                  <Input
                    value={spec.specValue}
                    onChange={(e) => handleUpdateSpec(index, 'specValue', e.target.value)}
                    placeholder="Nilai spesifikasi"
                  />
                </div>

                {/* Move Buttons */}
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveSpec(index, 'up')}
                    disabled={index === 0}
                  >
                    ↑
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveSpec(index, 'down')}
                    disabled={index === formData.specifications.length - 1}
                  >
                    ↓
                  </Button>
                </div>

                {/* Delete Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveSpec(index)}
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500 border rounded-lg bg-gray-50">
            <p className="mb-2">Belum ada spesifikasi yang ditambahkan</p>
            <p className="text-sm">Spesifikasi bersifat opsional, Anda dapat melewati step ini</p>
          </div>
        )}

        {/* Common Specifications Suggestions */}
        {formData.specifications.length === 0 && (
          <div className="border rounded-lg p-4 bg-blue-50 border-blue-200">
            <h4 className="font-medium text-blue-900 mb-2">Saran Spesifikasi Umum:</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {[
                'Material',
                'Dimensi',
                'Berat',
                'Warna Tersedia',
                'Ukuran',
                'Garansi',
                'Brand',
                'Asal Negara',
              ].map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setNewSpec({ ...newSpec, specName: suggestion })
                  }
                  className="justify-start"
                >
                  + {suggestion}
                </Button>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}