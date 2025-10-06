"use server";

import { prisma } from "@/server/db/client";

export interface SimpleItem {
  itemCode: string;
  name: string;
  description?: string | null;
  subItemName: string;
  isActive: boolean;
  categoryName: string;
}

export interface PaginatedItems {
  data: SimpleItem[];
  total: number;
  hasMore: boolean;
}

/**
 * Ambil item_masters dengan pagination dan search
 */
export async function getSimpleItemsPaginated(
  page: number = 1,
  limit: number = 20,
  searchTerm: string = ''
): Promise<PaginatedItems> {
  try {
    const skip = (page - 1) * limit;

    // Build where clause
    const where = searchTerm
      ? {
          OR: [
            { name: { contains: searchTerm, mode: "insensitive" as const } },
            { itemCode: { contains: searchTerm, mode: "insensitive" as const } },
            {
              sub_items: {
                name: { contains: searchTerm, mode: "insensitive" as const },
              },
            },
            {
              sub_items: {
                categories: {
                  name: { contains: searchTerm, mode: "insensitive" as const },
                },
              },
            },
          ],
        }
      : {};

    const [items, total] = await Promise.all([
      prisma.item_masters.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          itemCode: true,
          name: true,
          description: true,
          isActive: true,
          sub_items: {
            select: {
              name: true,
              categories: {
                select: { name: true },
              },
            },
          },
        },
      }),
      prisma.item_masters.count({ where }),
    ]);

    const data: SimpleItem[] = items.map((i) => ({
      itemCode: i.itemCode,
      name: i.name,
      description: i.description,
      isActive: i.isActive,
      subItemName: i.sub_items.name,
      categoryName: i.sub_items.categories.name,
    }));

    return {
      data,
      total,
      hasMore: skip + items.length < total,
    };
  } catch (error) {
    console.error("Error fetching paginated items:", error);
    throw new Error("Gagal mengambil data items");
  }
}
