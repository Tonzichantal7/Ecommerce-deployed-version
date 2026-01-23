export interface PaginationOptions {
  page?: string | number;
  limit?: string | number;
  maxLimit?: number;
}

export interface PaginationResult {
  page: number;
  limit: number;
  skip: number;
}

export interface PaginationResponse {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export const parsePagination = (options: PaginationOptions): PaginationResult => {
  const { page = 1, limit = 10, maxLimit = 100 } = options;
  
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(maxLimit, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;
  
  return { page: pageNum, limit: limitNum, skip };
};

export const createPaginationResponse = (
  page: number,
  limit: number,
  total: number
): PaginationResponse => ({
  page,
  limit,
  total,
  pages: Math.ceil(total / limit)
});

export interface SortOptions {
  [key: string]: 1 | -1;
}

export const parseSortOption = (sort: string | undefined, defaultSort: SortOptions = { createdAt: -1 }): SortOptions => {
  if (!sort) return defaultSort;
  
  // Handle simple field names with optional - prefix
  if (sort.startsWith('-')) {
    const field = sort.substring(1);
    return { [field]: -1 };
  }
  
  // Handle positive sort
  if (sort && !sort.includes('_')) {
    return { [sort]: 1 };
  }
  
  // Handle predefined sort options
  const sortMap: { [key: string]: SortOptions } = {
    'name_asc': { name: 1 },
    'name_desc': { name: -1 },
    'price_asc': { price: 1 },
    'price_desc': { price: -1 },
    'email_asc': { email: 1 },
    'email_desc': { email: -1 },
    'role_asc': { role: 1 },
    'role_desc': { role: -1 },
    'newest': { createdAt: -1 },
    'oldest': { createdAt: 1 }
  };
  
  return sortMap[sort] || defaultSort;
};