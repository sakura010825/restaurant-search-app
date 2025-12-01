/**
 * 営業時間判定ロジック
 * Google Places APIのopening_hours.periodsを使用して、
 * 指定された日時（曜日と時間）に店舗が営業中かどうかを判定する
 */

export interface OpeningPeriod {
  open: {
    day: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    time: string; // "HHMM" format (e.g., "0900")
  };
  close?: {
    day: number;
    time: string;
  };
}

/**
 * 現在の曜日を取得（0 = Sunday, 1 = Monday, ..., 6 = Saturday）
 */
export function getCurrentDayOfWeek(): number {
  return new Date().getDay();
}

/**
 * 時間文字列（"HH:MM"）を分に変換
 * @param timeStr "HH:MM"形式の時間文字列
 * @returns 分単位の数値（0-1439）
 */
export function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Google Places APIの時間形式（"HHMM"）を分に変換
 * @param timeStr "HHMM"形式の時間文字列（例: "0900", "1430"）
 * @returns 分単位の数値（0-1439）
 */
export function placesTimeToMinutes(timeStr: string): number {
  const hours = parseInt(timeStr.substring(0, 2), 10);
  const minutes = parseInt(timeStr.substring(2, 4), 10);
  return hours * 60 + minutes;
}

/**
 * 指定された曜日と時間に店舗が営業中かどうかを判定
 * @param periods 営業時間の期間配列
 * @param dayOfWeek 曜日（0 = Sunday, 1 = Monday, ..., 6 = Saturday）
 * @param timeMinutes 時間（分単位、0-1439）
 * @returns 営業中の場合true
 */
export function isOpenAtTime(
  periods: OpeningPeriod[] | undefined,
  dayOfWeek: number,
  timeMinutes: number
): boolean {
  if (!periods || periods.length === 0) {
    // 営業時間情報がない場合はfalseを返す（安全側に倒す）
    return false;
  }

  // 指定された曜日の期間を探す
  for (const period of periods) {
    const openDay = period.open.day;
    const openTime = placesTimeToMinutes(period.open.time);

    // 曜日が一致する場合
    if (openDay === dayOfWeek) {
      // closeが定義されていない場合（24時間営業など）は、常に営業中
      if (!period.close) {
        return true;
      }

      const closeDay = period.close.day;
      const closeTime = placesTimeToMinutes(period.close.time);

      // 同じ日の営業時間内かチェック
      if (closeDay === dayOfWeek) {
        // 通常のケース：同じ日内で営業時間をチェック
        // 例：09:00-22:00
        if (openTime <= closeTime) {
          return timeMinutes >= openTime && timeMinutes < closeTime;
        } else {
          // 深夜営業のケース：例 22:00-02:00（翌日）
          // この場合は、22:00以降または02:00以前が営業中
          return timeMinutes >= openTime || timeMinutes < closeTime;
        }
      } else {
        // 曜日をまたぐケース（例：土曜22:00-日曜02:00）
        // この場合は、open時刻以降が営業中
        if (closeDay === (dayOfWeek + 1) % 7) {
          return timeMinutes >= openTime;
        }
        // 前日のcloseが今日にまたがるケース
        if (openDay === (dayOfWeek - 1 + 7) % 7) {
          return timeMinutes < closeTime;
        }
      }
    }

    // 前日の営業時間が今日にまたがるケースをチェック
    // 例：前日22:00-今日02:00
    if (period.close && period.close.day === dayOfWeek) {
      const prevOpenDay = period.open.day;
      const prevOpenTime = placesTimeToMinutes(period.open.time);
      const closeTime = placesTimeToMinutes(period.close.time);

      // 前日のopenから今日のcloseまで
      if (prevOpenDay === (dayOfWeek - 1 + 7) % 7) {
        // 前日のopen時刻が今日のclose時刻より後（例：前日22:00、今日02:00）
        if (prevOpenTime > closeTime) {
          return timeMinutes < closeTime;
        }
      }
    }
  }

  return false;
}

/**
 * 指定された時間文字列（"HH:MM"）と現在の曜日に基づいて営業中かどうかを判定
 * @param periods 営業時間の期間配列
 * @param timeStr "HH:MM"形式の時間文字列
 * @param dayOfWeek 曜日（省略時は現在の曜日）
 * @returns 営業中の場合true
 */
export function isOpenAtTimeString(
  periods: OpeningPeriod[] | undefined,
  timeStr: string,
  dayOfWeek?: number
): boolean {
  const targetDay = dayOfWeek !== undefined ? dayOfWeek : getCurrentDayOfWeek();
  const timeMinutes = timeToMinutes(timeStr);
  return isOpenAtTime(periods, targetDay, timeMinutes);
}

