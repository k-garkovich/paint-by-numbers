export interface PaintingSummary {
  _id: string;
  title: string;
  coverImage: string;
  totalPages: number;
  completedPages: number;
  isTemplate?: boolean;
  sourceTemplate?: string | null;
}

export interface PageSummary {
  _id: string;
  pageNumber: string | number;
  image: string;
  title?: string;
  painting?: { title?: string };
}

export type PageStatus = 'not_started' | 'in_progress' | 'completed';

export interface PaintingPage extends PageSummary {
  status?: PageStatus;
  completed?: boolean;
  favorited?: boolean;
}
