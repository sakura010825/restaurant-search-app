// Google Places API の型定義

export interface Place {
  place_id: string;
  name: string;
  rating?: number;
  user_ratings_total?: number;
  formatted_address?: string;
   /**
    * Google マップ上の店舗ページのURL（Places Details API の url フィールド）
    * 例: https://www.google.com/maps/place/...
    */
   url?: string;
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  opening_hours?: {
    open_now?: boolean;
    weekday_text?: string[];
    periods?: Array<{
      open: {
        day: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
        time: string; // "HHMM" format (e.g., "0900")
      };
      close?: {
        day: number;
        time: string;
      };
    }>;
  };
  types?: string[];
  geometry?: {
    location: {
      lat: number;
      lng: number;
    };
  };
}

export interface SearchParams {
  area: string;
  time: string; // "HH:MM" format
  genre?: string;
}

export interface SearchResult extends Place {
  isOpen: boolean;
}

