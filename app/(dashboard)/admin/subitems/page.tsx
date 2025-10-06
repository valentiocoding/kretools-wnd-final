'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react';
import {
  getSubItems,
  createSubItem,
  updateSubItem,
  deleteSubItem,
} from '@/server/queries/subitem';
import { getCategories } from '@/server/queries/category';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';

interface Category {
  id: string;
  name: string;
  prefix: string;
}

interface SubItem {
  id: string;
  name: string;
  prefix: string;
  categoryId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  categories: Category;
  _count: {
    item_masters: number;
  };
}

interface FormData {
  name: string;
  prefix: string;
  categoryId: string;
  isActive: boolean;
}

export default function SubItemPage() {
  const [subItems, setSubItems] = useState<SubItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingSubItem, setEditingSubItem] = useState<SubItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [total, setTotal] = useState<number>(0);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    prefix: '',
    categoryId: '',
    isActive: true,
  });

  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void loadCategories();
  }, []);

  useEffect(() => {
    setSubItems([]);
    setPage(1);
    setHasMore(true);
    void loadData(1, true);
  }, [searchTerm, filterCategory]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loadingMore && !loading) {
          void loadMore();
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, loadingMore, loading]);

  const loadCategories = async (): Promise<void> => {
    try {
      const categoriesData = await getCategories();
      setCategories(categoriesData.filter((cat) => cat.isActive));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memuat kategori';
      toast.error(message);
    }
  };

  const loadData = async (pageNum: number, reset: boolean = false): Promise<void> => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const result = await getSubItems(pageNum, 20, searchTerm, filterCategory);

      if (reset) {
        setSubItems(result.data);
      } else {
        setSubItems((prev) => [...prev, ...result.data]);
      }

      setHasMore(result.hasMore);
      setTotal(result.total);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal memuat data';
      toast.error(message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMore = useCallback(async (): Promise<void> => {
    const nextPage = page + 1;
    setPage(nextPage);
    await loadData(nextPage, false);
  }, [page]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (editingSubItem) {
        await updateSubItem(editingSubItem.id, formData);
        toast.success('Sub item berhasil diupdate');
      } else {
        await createSubItem(formData);
        toast.success('Sub item berhasil dibuat');
      }
      setSubItems([]);
      setPage(1);
      setHasMore(true);
      await loadData(1, true);
      closeModal();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyimpan sub item';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!deleteId) return;

    try {
      await deleteSubItem(deleteId);
      toast.success('Sub item berhasil dihapus');
      setSubItems([]);
      setPage(1);
      setHasMore(true);
      await loadData(1, true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menghapus sub item';
      toast.error(message);
    } finally {
      setDeleteId(null);
    }
  };

  const openModal = (subItem?: SubItem): void => {
    if (subItem) {
      setEditingSubItem(subItem);
      setFormData({
        name: subItem.name,
        prefix: subItem.prefix,
        categoryId: subItem.categoryId,
        isActive: subItem.isActive,
      });
    } else {
      setEditingSubItem(null);
      setFormData({
        name: '',
        prefix: '',
        categoryId: categories[0]?.id || '',
        isActive: true,
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = (): void => {
    setIsModalOpen(false);
    setEditingSubItem(null);
    setFormData({
      name: '',
      prefix: '',
      categoryId: '',
      isActive: true,
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Sub Item</h1>
          {total > 0 && (
            <p className="text-sm text-gray-500 mt-1">
              Menampilkan {subItems.length} dari {total} data
            </p>
          )}
        </div>
        <Button
          onClick={() => openModal()}
          className="bg-[--color-gold] hover:bg-[--color-gold]/90 text-gray-900"
          disabled={categories.length === 0}
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Sub Item
        </Button>
      </div>

      <div className="flex gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <Input
            type="text"
            placeholder="Cari sub item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-[250px]">
            <SelectValue placeholder="Filter Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-[--color-gold]" />
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
          <p className="text-yellow-800">
            Belum ada kategori aktif. Silakan buat kategori terlebih dahulu.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg border shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Nama Sub Item</TableHead>
                  <TableHead>Prefix</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Item Masters</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {subItems.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                      Tidak ada sub item ditemukan
                    </TableCell>
                  </TableRow>
                ) : (
                  subItems.map((subItem) => (
                    <TableRow key={subItem.id}>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{subItem.categories.name}</span>
                          <span className="text-xs text-gray-500">
                            {subItem.categories.prefix}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{subItem.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono">
                          {subItem.prefix}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={subItem.isActive ? 'default' : 'destructive'}
                          className={subItem.isActive ? 'bg-green-600 hover:bg-green-700' : ''}
                        >
                          {subItem.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{subItem._count.item_masters}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openModal(subItem)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(subItem.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Infinite Scroll Observer */}
          <div ref={observerTarget} className="py-4">
            {loadingMore && (
              <div className="flex justify-center items-center">
                <Loader2 className="h-6 w-6 animate-spin text-[--color-gold]" />
                <span className="ml-2 text-sm text-gray-500">Memuat lebih banyak...</span>
              </div>
            )}
            {!hasMore && subItems.length > 0 && (
              <p className="text-center text-sm text-gray-500">
                Semua data telah dimuat
              </p>
            )}
          </div>
        </>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingSubItem ? 'Edit Sub Item' : 'Tambah Sub Item'}
            </DialogTitle>
            <DialogDescription>
              {editingSubItem
                ? 'Update informasi sub item di bawah ini.'
                : 'Isi form di bawah untuk menambah sub item baru.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="categoryId">Kategori</Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, categoryId: value })
                  }
                  disabled={submitting}
                  required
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
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Nama Sub Item</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="prefix">Prefix (Max 10 karakter)</Label>
                <Input
                  id="prefix"
                  value={formData.prefix}
                  onChange={(e) =>
                    setFormData({ ...formData, prefix: e.target.value.slice(0, 10) })
                  }
                  maxLength={10}
                  required
                  disabled={submitting}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isActive: checked === true })
                  }
                  disabled={submitting}
                />
                <Label htmlFor="isActive" className="cursor-pointer">
                  Aktif
                </Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeModal} disabled={submitting}>
                Batal
              </Button>
              <Button
                type="submit"
                className="bg-[--color-gold] hover:bg-[--color-gold]/90 text-gray-900"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  'Simpan'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Sub item akan dihapus secara permanen dari database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}