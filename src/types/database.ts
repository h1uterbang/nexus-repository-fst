export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'admin' | 'user';
export type DocumentCategory = 'Jurnal' | 'Skripsi' | 'Penelitian' | 'Artikel' | 'Laporan';
export type DocumentStatus = 'draft' | 'pending' | 'published' | 'rejected' | 'archived';

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      study_programs: {
        Row: {
          code: string;
          name_id: string;
          name_en: string;
          sort_order: number;
        };
        Insert: {
          code: string;
          name_id: string;
          name_en: string;
          sort_order?: number;
        };
        Update: {
          code?: string;
          name_id?: string;
          name_en?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          title: string;
          abstract: string | null;
          authors: string[];
          year: number | null;
          keywords: string[];
          category: DocumentCategory;
          study_program: string | null;
          pdf_path: string;
          status: DocumentStatus;
          uploaded_by: string;
          rejection_reason?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          search_vector: unknown;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          abstract?: string | null;
          authors?: string[];
          year?: number | null;
          keywords?: string[];
          category: DocumentCategory;
          study_program?: string | null;
          pdf_path: string;
          status?: DocumentStatus;
          uploaded_by: string;
          rejection_reason?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          abstract?: string | null;
          authors?: string[];
          year?: number | null;
          keywords?: string[];
          category?: DocumentCategory;
          study_program?: string | null;
          pdf_path?: string;
          status?: DocumentStatus;
          uploaded_by?: string;
          rejection_reason?: string | null;
          verified_by?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      bookmarks: {
        Row: {
          user_id: string;
          document_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          document_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          document_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          document_id: string;
          user_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          user_id: string;
          rating: number;
          comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          user_id?: string;
          rating?: number;
          comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      access_history: {
        Row: {
          id: string;
          user_id: string;
          document_id: string;
          accessed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          document_id: string;
          accessed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          document_id?: string;
          accessed_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      document_reviews: {
        Row: {
          id: string;
          document_id: string;
          user_id: string;
          rating: number;
          comment: string | null;
          created_at: string;
          updated_at: string;
          reviewer_name: string;
        };
        Relationships: [];
      };
      document_rating_summary: {
        Row: {
          document_id: string;
          avg_rating: number | null;
          review_count: number;
        };
        Relationships: [];
      };
      document_stats: {
        Row: {
          category: DocumentCategory;
          study_program: string | null;
          total: number;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      record_document_access: {
        Args: { p_document_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      user_role: UserRole;
      document_category: DocumentCategory;
      document_status: DocumentStatus;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
