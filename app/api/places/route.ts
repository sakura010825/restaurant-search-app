import { NextRequest, NextResponse } from 'next/server';
import { Place } from '@/types/places';
import { isOpenAtTimeString, getCurrentDayOfWeek } from '@/lib/openingHours';

const GOOGLE_PLACES_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

if (!GOOGLE_PLACES_API_KEY) {
  console.warn('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set');
}

/**
 * Google Places APIを使用して飲食店を検索
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const area = searchParams.get('area');
    const time = searchParams.get('time');
    const genre = searchParams.get('genre');

    if (!area || !time) {
      return NextResponse.json(
        { error: 'エリアと時間の指定が必要です' },
        { status: 400 }
      );
    }

    if (!GOOGLE_PLACES_API_KEY) {
      return NextResponse.json(
        { error: 'Google Maps APIキーが設定されていません' },
        { status: 500 }
      );
    }

    // 検索クエリを構築
    let query = `${area} 飲食店`;
    if (genre) {
      query = `${area} ${genre}`;
    }

    // Google Places API (Text Search) を使用
    const placesUrl = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json');
    placesUrl.searchParams.set('query', query);
    placesUrl.searchParams.set('key', GOOGLE_PLACES_API_KEY);
    placesUrl.searchParams.set('language', 'ja');
    placesUrl.searchParams.set('type', 'restaurant');

    const placesResponse = await fetch(placesUrl.toString());
    
    if (!placesResponse.ok) {
      throw new Error(`Places API error: ${placesResponse.statusText}`);
    }

    const placesData = await placesResponse.json();

    if (placesData.status !== 'OK' && placesData.status !== 'ZERO_RESULTS') {
      return NextResponse.json(
        { error: `Places API error: ${placesData.status}`, details: placesData.error_message },
        { status: 400 }
      );
    }

    if (placesData.status === 'ZERO_RESULTS' || !placesData.results || placesData.results.length === 0) {
      return NextResponse.json({
        results: [],
        message: '検索結果が見つかりませんでした',
      });
    }

    // 各店舗の詳細情報を取得（営業時間情報を含む）
    const placesWithDetails: Array<Place & { isOpen: boolean }> = [];
    const dayOfWeek = getCurrentDayOfWeek();

    for (const place of placesData.results.slice(0, 20)) { // 最大20件まで処理
      try {
        // Place Details APIで詳細情報を取得
        const detailsUrl = new URL('https://maps.googleapis.com/maps/api/place/details/json');
        detailsUrl.searchParams.set('place_id', place.place_id);
        detailsUrl.searchParams.set('key', GOOGLE_PLACES_API_KEY);
        detailsUrl.searchParams.set('language', 'ja');
        // url フィールドを追加して、Google マップの店舗ページURLを取得
        detailsUrl.searchParams.set(
          'fields',
          'place_id,name,rating,user_ratings_total,formatted_address,photos,opening_hours,types,geometry,url',
        );

        const detailsResponse = await fetch(detailsUrl.toString());
        
        if (detailsResponse.ok) {
          const detailsData = await detailsResponse.json();
          
          if (detailsData.status === 'OK' && detailsData.result) {
            const placeDetail: Place = detailsData.result;
            
            // 営業時間判定
            const periods = placeDetail.opening_hours?.periods;
            const isOpen = isOpenAtTimeString(periods, time, dayOfWeek);
            
            placesWithDetails.push({
              ...placeDetail,
              isOpen,
            });
          }
        }
      } catch (error) {
        console.error(`Error fetching details for place ${place.place_id}:`, error);
        // エラーが発生しても続行
      }
    }

    // 営業中の店舗のみをフィルタリング
    const openPlaces = placesWithDetails.filter((place) => place.isOpen);

    // 評価順にソート（評価がない場合は最後に）
    openPlaces.sort((a, b) => {
      const ratingA = a.rating || 0;
      const ratingB = b.rating || 0;
      return ratingB - ratingA;
    });

    return NextResponse.json({
      results: openPlaces,
      total: openPlaces.length,
    });

  } catch (error) {
    console.error('Error in places API:', error);
    return NextResponse.json(
      { error: '検索中にエラーが発生しました', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

