'use client';

import { useState, FormEvent } from 'react';
import { Search, Clock, MapPin } from 'lucide-react';

interface SearchFormProps {
  onSearch: (area: string, time: string, genre?: string) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [area, setArea] = useState('');
  const [time, setTime] = useState('12:00');
  const [genre, setGenre] = useState('');

  // 時間の選択肢を生成（00:00から23:30まで30分間隔）
  const timeOptions: string[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      timeOptions.push(timeStr);
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (area.trim()) {
      onSearch(area.trim(), time, genre.trim() || undefined);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="area"
            className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200"
          >
            <MapPin className="w-4 h-4" />
            エリア
          </label>
          <input
            id="area"
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="例: 浦安、新宿"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="time"
            className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200"
          >
            <Clock className="w-4 h-4" />
            時間
          </label>
          <select
            id="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100"
            disabled={isLoading}
          >
            {timeOptions.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="genre"
            className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200"
          >
            <Search className="w-4 h-4" />
            ジャンル（オプション）
          </label>
          <input
            id="genre"
            type="text"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="例: ランチ、カフェ、イタリアン"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading || !area.trim()}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '検索中...' : '検索'}
        </button>
      </div>
    </form>
  );
}

