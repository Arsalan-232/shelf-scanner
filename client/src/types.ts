export interface User {
  id: number;
  name: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}

export interface Book {
  title: string;
  author: string | null;
}

export interface Recommendation {
  title: string;
  author: string | null;
  reason: string | null;
}

export interface Scan {
  id: number;
  imageName: string | null;
  method: string;
  createdAt: string;
  books: Book[];
  recommendations: Recommendation[];
}

export interface ScanSummary {
  id: number;
  image_name: string | null;
  method: string;
  created_at: string;
  book_count: number;
}
