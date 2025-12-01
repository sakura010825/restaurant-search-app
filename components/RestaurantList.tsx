'use client';

import { Place } from '@/types/places';
import { Star, MapPin, Clock, Image as ImageIcon } from 'lucide-react';

interface RestaurantListProps {
  restaurants: (Place & { isOpen: boolean })[];
  isLoading: boolean;
}

export default function RestaurantList({ restaurants, isLoading }: RestaurantListProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (restaurants.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">検索結果が見つかりませんでした</p>
        <p className="text-gray-400 text-sm mt-2">
          別のエリアや時間で検索してみてください
        </p>
      </div>
    );
  }

  const getPhotoUrl = (photoReference: string) => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey) return null;
    return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photoReference}&key=${apiKey}`;
  };

  const getMapsUrl = (restaurant: Place & { isOpen: boolean }) => {
    // Places Details API から取得した公式URLがあればそれを優先
    if (restaurant.url) {
      return restaurant.url;
    }
    // なければ place_id ベースの検索URLを使用
    return `https://www.google.com/maps/search/?api=1&query_place_id=${encodeURIComponent(
      restaurant.place_id,
    )}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          検索結果: {restaurants.length}件
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          評価の高い順に表示しています
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {restaurants.map((restaurant) => (
          <a
            key={restaurant.place_id}
            href={getMapsUrl(restaurant)}
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg hover:ring-2 hover:ring-blue-500 transition-shadow transition-transform hover:-translate-y-0.5"
          >
            {/* 写真 */}
            {restaurant.photos && restaurant.photos.length > 0 ? (
              <div className="relative h-48 bg-gray-200">
                <img
                  src={getPhotoUrl(restaurant.photos[0].photo_reference) || ''}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `
                        <div class="w-full h-full flex items-center justify-center bg-gray-200">
                          <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      `;
                    }
                  }}
                />
              </div>
            ) : (
              <div className="h-48 bg-gray-200 flex items-center justify-center">
                <ImageIcon className="w-12 h-12 text-gray-400" />
              </div>
            )}

            {/* 店舗情報 */}
            <div className="p-4">
              <h3 className="text-xl font-semibold text-gray-800 mb-2 underline-offset-2 group-hover:underline">
                {restaurant.name}
              </h3>

              {/* 評価 */}
              {restaurant.rating !== undefined && (
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center">
                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    <span className="ml-1 font-semibold text-gray-800">
                      {restaurant.rating.toFixed(1)}
                    </span>
                  </div>
                  {restaurant.user_ratings_total !== undefined && (
                    <span className="text-sm text-gray-500">
                      ({restaurant.user_ratings_total.toLocaleString()}件の評価)
                    </span>
                  )}
                </div>
              )}

              {/* 営業状態 */}
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-600">
                  営業中
                </span>
              </div>

              {/* 住所 */}
              {restaurant.formatted_address && (
                <div className="flex items-start gap-2 mt-3">
                  <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {restaurant.formatted_address}
                  </p>
                </div>
              )}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

