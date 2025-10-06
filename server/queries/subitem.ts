'use server';

import { prisma } from '@/server/db/client';
import { revalidatePath } from 'next/cache';

interface SubItemInput {
  name: string;
  prefix: string;
  categoryId: string;
  isActive: boolean;
}

interface SubItem {
  id: string;
  name: string;
  prefix: string;
  categoryId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface SubItemWithRelations extends SubItem {
  categories: {
    id: string;
    name: string;
    prefix: string;
  };
  _count: {
    item_masters: number;
  };
}

interface PaginatedSubItems {
  data: SubItemWithRelations[];
  hasMore: boolean;
  total: number;
}

/**
 * Get sub items with pagination
 */
export async function getSubItems(
  page: number = 1,
  limit: number = 20,
  searchTerm: string = '',
  categoryId: string = 'all'
): Promise<PaginatedSubItems> {
  try {
    const skip = (page - 1) * limit;

    // Build where clause
    const where = {
      AND: [
        searchTerm
          ? {
              OR: [
                { name: { contains: searchTerm, mode: 'insensitive' as const } },
                { prefix: { contains: searchTerm, mode: 'insensitive' as const } },
                {
                  categories: {
                    name: { contains: searchTerm, mode: 'insensitive' as const },
                  },
                },
              ],
            }
          : {},
        categoryId !== 'all' ? { categoryId } : {},
      ],
    };

    const [subItems, total] = await Promise.all([
      prisma.sub_items.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          categories: {
            select: {
              id: true,
              name: true,
              prefix: true,
            },
          },
          _count: {
            select: {
              item_masters: true,
            },
          },
        },
      }),
      prisma.sub_items.count({ where }),
    ]);

    return {
      data: subItems,
      hasMore: skip + subItems.length < total,
      total,
    };
  } catch (error) {
    console.error('Error fetching sub items:', error);
    throw new Error('Gagal mengambil data sub item');
  }
}

/**
 * Get sub items by category ID
 */
export async function getSubItemsByCategory(categoryId: string): Promise<SubItemWithRelations[]> {
  try {
    const subItems = await prisma.sub_items.findMany({
      where: {
        categoryId,
      },
      orderBy: {
        name: 'asc',
      },
      include: {
        categories: {
          select: {
            id: true,
            name: true,
            prefix: true,
          },
        },
        _count: {
          select: {
            item_masters: true,
          },
        },
      },
    });
    return subItems;
  } catch (error) {
    console.error('Error fetching sub items by category:', error);
    throw new Error('Gagal mengambil data sub item');
  }
}

/**
 * Get a single sub item by ID
 */
export async function getSubItemById(id: string): Promise<SubItemWithRelations | null> {
  try {
    const subItem = await prisma.sub_items.findUnique({
      where: { id },
      include: {
        categories: {
          select: {
            id: true,
            name: true,
            prefix: true,
          },
        },
        _count: {
          select: {
            item_masters: true,
          },
        },
      },
    });
    return subItem;
  } catch (error) {
    console.error('Error fetching sub item:', error);
    throw new Error('Gagal mengambil data sub item');
  }
}

/**
 * Create a new sub item
 */
export async function createSubItem(data: SubItemInput): Promise<SubItem> {
  try {
    // Validasi: cek apakah category exists
    const category = await prisma.categories.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new Error('Kategori tidak ditemukan');
    }

    // Validasi: cek apakah nama sudah digunakan dalam category yang sama
    const existingName = await prisma.sub_items.findUnique({
      where: {
        categoryId_name: {
          categoryId: data.categoryId,
          name: data.name,
        },
      },
    });

    if (existingName) {
      throw new Error('Nama sub item sudah digunakan dalam kategori ini');
    }

    // Validasi: cek apakah prefix sudah digunakan dalam category yang sama
    const existingPrefix = await prisma.sub_items.findUnique({
      where: {
        categoryId_prefix: {
          categoryId: data.categoryId,
          prefix: data.prefix,
        },
      },
    });

    if (existingPrefix) {
      throw new Error('Prefix sudah digunakan dalam kategori ini');
    }

    const subItem = await prisma.sub_items.create({
      data: {
        name: data.name,
        prefix: data.prefix,
        categoryId: data.categoryId,
        isActive: data.isActive,
      },
    });

    revalidatePath('/admin/subitem');
    return subItem;
  } catch (error) {
    console.error('Error creating sub item:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal membuat sub item');
  }
}

/**
 * Update an existing sub item
 */
export async function updateSubItem(id: string, data: SubItemInput): Promise<SubItem> {
  try {
    // Validasi: cek apakah category exists
    const category = await prisma.categories.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new Error('Kategori tidak ditemukan');
    }

    // Validasi: cek apakah nama sudah digunakan oleh sub item lain dalam category yang sama
    const existingName = await prisma.sub_items.findFirst({
      where: {
        categoryId: data.categoryId,
        name: data.name,
        NOT: { id },
      },
    });

    if (existingName) {
      throw new Error('Nama sub item sudah digunakan dalam kategori ini');
    }

    // Validasi: cek apakah prefix sudah digunakan oleh sub item lain dalam category yang sama
    const existingPrefix = await prisma.sub_items.findFirst({
      where: {
        categoryId: data.categoryId,
        prefix: data.prefix,
        NOT: { id },
      },
    });

    if (existingPrefix) {
      throw new Error('Prefix sudah digunakan dalam kategori ini');
    }

    const subItem = await prisma.sub_items.update({
      where: { id },
      data: {
        name: data.name,
        prefix: data.prefix,
        categoryId: data.categoryId,
        isActive: data.isActive,
      },
    });

    revalidatePath('/admin/subitem');
    return subItem;
  } catch (error) {
    console.error('Error updating sub item:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal mengupdate sub item');
  }
}

/**
 * Delete a sub item
 */
export async function deleteSubItem(id: string): Promise<{ success: boolean }> {
  try {
    // Cek apakah sub item memiliki item_masters
    const subItem = await prisma.sub_items.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            item_masters: true,
          },
        },
      },
    });

    if (!subItem) {
      throw new Error('Sub item tidak ditemukan');
    }

    if (subItem._count.item_masters > 0) {
      throw new Error(
        `Tidak dapat menghapus sub item karena masih memiliki ${subItem._count.item_masters} item masters`
      );
    }

    await prisma.sub_items.delete({
      where: { id },
    });

    revalidatePath('/admin/subitem');
    return { success: true };
  } catch (error) {
    console.error('Error deleting sub item:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal menghapus sub item');
  }
}

/**
 * Toggle sub item active status
 */
export async function toggleSubItemStatus(id: string): Promise<SubItem> {
  try {
    const subItem = await prisma.sub_items.findUnique({
      where: { id },
    });

    if (!subItem) {
      throw new Error('Sub item tidak ditemukan');
    }

    const updated = await prisma.sub_items.update({
      where: { id },
      data: {
        isActive: !subItem.isActive,
      },
    });

    revalidatePath('/admin/subitem');
    return updated;
  } catch (error) {
    console.error('Error toggling sub item status:', error);
    throw new Error('Gagal mengubah status sub item');
  }
}