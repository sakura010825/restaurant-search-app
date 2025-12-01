'use client';

import { useState } from 'react';
import SearchForm from '@/components/SearchForm';
import RestaurantList from '@/components/RestaurantList';
import { Place } from '@/types/places';
import { AlertCircle } from 'lucide-react';

export default function Home() {
  const [restaurants, setRestaurants] = useState<(Place & { isOpen: boolean })[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (area: string, time: string, genre?: string) => {
    setIsLoading(true);
    setError(null);
    setRestaurants([]);

    try {
      const params = new URLSearchParams({
        area,
        time,
      });

      if (genre) {
        params.append('genre', genre);
      }

      const response = await fetch(`/api/places?${params.toString()}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '検索に失敗しました');
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setRestaurants(data.results || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '予期しないエラーが発生しました';
      setError(errorMessage);
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-950 transition-colors">
      <div className="container mx-auto px-4 py-8">
        {/* ヘッダー */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2">
            飲食店検索アプリ
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            エリアと時間を指定して、営業中の飲食店を検索
          </p>
        </header>

        {/* 検索フォーム */}
        <div className="mb-8">
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {/* エラー表示 */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-800 mb-1">エラー</h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* 検索結果 */}
        {restaurants.length > 0 || isLoading ? (
          <RestaurantList restaurants={restaurants} isLoading={isLoading} />
        ) : null}
      </div>
    </main>
  );
}

