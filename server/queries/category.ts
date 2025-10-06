'use server';

import { prisma } from '@/server/db/client';
import { revalidatePath } from 'next/cache';

interface CategoryInput {
  name: string;
  prefix: string;
  isActive: boolean;
}

interface Category {
  id: string;
  name: string;
  prefix: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CategoryWithCount extends Category {
  _count: {
    sub_items: number;
  };
  sub_items?: Array<{
    id: string;
    name: string;
    prefix: string;
    categoryId: string;
    isActive: boolean;
  }>;
}

interface CategoryWithSubItems extends Category {
  sub_items: unknown[];
}

/**
 * Get all categories
 */
export async function getCategories(): Promise<CategoryWithCount[]> {
  try {
    const categories = await prisma.categories.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            sub_items: true,
          },
        },
        sub_items: {
          where: {
            isActive: true,
          },
          select: {
            id: true,
            name: true,
            prefix: true,
            categoryId: true,
            isActive: true,
          },
        },
      },
    });
    return categories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw new Error('Gagal mengambil data kategori');
  }
}

/**
 * Get a single category by ID
 */
export async function getCategoryById(id: string): Promise<CategoryWithSubItems | null> {
  try {
    const category = await prisma.categories.findUnique({
      where: { id },
      include: {
        sub_items: true,
      },
    });
    return category;
  } catch (error) {
    console.error('Error fetching category:', error);
    throw new Error('Gagal mengambil data kategori');
  }
}

/**
 * Create a new category
 */
export async function createCategory(data: CategoryInput): Promise<Category> {
  try {
    // Validasi: cek apakah nama atau prefix sudah ada
    const existingName = await prisma.categories.findUnique({
      where: { name: data.name },
    });

    if (existingName) {
      throw new Error('Nama kategori sudah digunakan');
    }

    const existingPrefix = await prisma.categories.findUnique({
      where: { prefix: data.prefix },
    });

    if (existingPrefix) {
      throw new Error('Prefix sudah digunakan');
    }

    const category = await prisma.categories.create({
      data: {
        name: data.name,
        prefix: data.prefix,
        isActive: data.isActive,
      },
    });

    revalidatePath('/admin/category');
    return category;
  } catch (error) {
    console.error('Error creating category:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal membuat kategori');
  }
}

/**
 * Update an existing category
 */
export async function updateCategory(id: string, data: CategoryInput): Promise<Category> {
  try {
    // Validasi: cek apakah nama atau prefix sudah digunakan oleh kategori lain
    const existingName = await prisma.categories.findFirst({
      where: {
        name: data.name,
        NOT: { id },
      },
    });

    if (existingName) {
      throw new Error('Nama kategori sudah digunakan');
    }

    const existingPrefix = await prisma.categories.findFirst({
      where: {
        prefix: data.prefix,
        NOT: { id },
      },
    });

    if (existingPrefix) {
      throw new Error('Prefix sudah digunakan');
    }

    const category = await prisma.categories.update({
      where: { id },
      data: {
        name: data.name,
        prefix: data.prefix,
        isActive: data.isActive,
      },
    });

    revalidatePath('/admin/category');
    return category;
  } catch (error) {
    console.error('Error updating category:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal mengupdate kategori');
  }
}

/**
 * Delete a category
 */
export async function deleteCategory(id: string): Promise<{ success: boolean }> {
  try {
    // Cek apakah kategori memiliki sub_items
    const category = await prisma.categories.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            sub_items: true,
          },
        },
      },
    });

    if (!category) {
      throw new Error('Kategori tidak ditemukan');
    }

    if (category._count.sub_items > 0) {
      throw new Error(
        `Tidak dapat menghapus kategori karena masih memiliki ${category._count.sub_items} sub items`
      );
    }

    await prisma.categories.delete({
      where: { id },
    });

    revalidatePath('/admin/category');
    return { success: true };
  } catch (error) {
    console.error('Error deleting category:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal menghapus kategori');
  }
}

/**
 * Toggle category active status
 */
export async function toggleCategoryStatus(id: string): Promise<Category> {
  try {
    const category = await prisma.categories.findUnique({
      where: { id },
    });

    if (!category) {
      throw new Error('Kategori tidak ditemukan');
    }

    const updated = await prisma.categories.update({
      where: { id },
      data: {
        isActive: !category.isActive,
      },
    });

    revalidatePath('/admin/category');
    return updated;
  } catch (error) {
    console.error('Error toggling category status:', error);
    throw new Error('Gagal mengubah status kategori');
  }
}