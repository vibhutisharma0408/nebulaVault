export type Universe = 'artifacts' | 'creatures' | 'logs';

export interface UniverseItem {
  id: string;
  title: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  universe: Universe;
}

export interface UniverseState {
  currentPage: number;
  searchQuery: string;
  scrollPosition: number;
  isFrozen: boolean;
  lastUpdated: number | null;
}

export const UNIVERSE_ITEMS_PER_PAGE = 10;
