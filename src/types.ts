/**
 * 勤怠レコードの型定義
 */
export interface WorkRecord {
    /** 日付 (MM/DD/YYYY形式の文字列) */
    dateString: string;
    /** 種別 (通常出勤, 全休, 休日 等) */
    workType: string;
    /** 申請状況 (申請済, 入力中 等) */
    status: string;
    /** プロジェクト工数合計 (HH:MM形式) */
    projectTotal: string;
}

/**
 * ストレージに保存するデータの型定義
 */
export interface StorageData {
    /** 勤怠レコードの配列 */
    records: WorkRecord[];
    /** データ取得日時 */
    fetchedAt: string;
    /** 対象年月 (YYYY/MM形式) */
    targetMonth: string;
}
