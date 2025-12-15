/**
 * cico ページ用スクリプト (IIFE形式)
 * 勤怠未入力をチェックし、通知を表示する
 */
(async () => {
    /** 勤怠レコードの型定義 */
    interface WorkRecord {
        dateString: string;
        workType: string;
        status: string;
        projectTotal: string;
    }

    /** ストレージデータの型定義 */
    interface StorageData {
        records: WorkRecord[];
        fetchedAt: string;
        targetMonth: string;
    }

    /** 設定の型定義 */
    interface Settings {
        threshold: number;
        notifyType: 'banner' | 'alert';
    }

    /** chrome.storage.local のキー */
    const STORAGE_KEY = 'kintaiCheckData';

    /** 設定保存用のキー */
    const SETTINGS_KEY = 'kintaiCheckSettings';

    /** デフォルトの閾値 */
    const DEFAULT_THRESHOLD = 3;

    /** デフォルトの通知形式 */
    const DEFAULT_NOTIFY_TYPE = 'banner';

    /**
     * 設定を読み込む
     */
    async function loadSettings(): Promise<Settings> {
        const result = await chrome.storage.sync.get(SETTINGS_KEY);
        const saved = result[SETTINGS_KEY] || {};
        return {
            threshold: saved.threshold || DEFAULT_THRESHOLD,
            notifyType: saved.notifyType || DEFAULT_NOTIFY_TYPE
        };
    }

    /**
     * 日付文字列をDateオブジェクトに変換
     * @param dateString MM/DD/YYYY形式の文字列
     */
    function parseDate(dateString: string): Date {
        const parts = dateString.split('/');
        if (parts.length === 3) {
            const month = parseInt(parts[0], 10) - 1;
            const day = parseInt(parts[1], 10);
            const year = parseInt(parts[2], 10);
            return new Date(year, month, day);
        }
        return new Date(dateString);
    }

    /**
     * レコードが未入力かどうかを判定
     */
    function isIncomplete(record: WorkRecord): boolean {
        const workType = record.workType;
        const status = record.status;
        const projectTotal = record.projectTotal;

        // 休日または全休が含まれている場合
        const isHoliday = workType.includes('休日') || workType.includes('全休');
        // 申請済 または 承認済 であればOK
        const isApproved = status.includes('申請済') || status.includes('承認済');

        if (isHoliday) {
            // 休日/全休: 申請済でなければ未入力
            return !isApproved;
        }

        // 通常勤務日: 申請済でない、またはプロジェクト工数が00:00/空
        const isProjectEmpty =
            projectTotal === '00:00' ||
            projectTotal === '' ||
            projectTotal === '--:--';

        return !isApproved || isProjectEmpty;
    }

    /**
     * 前日以前の未入力日数をカウント
     */
    function countIncompleteDays(records: WorkRecord[]): number {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // 前日を計算
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        yesterday.setHours(23, 59, 59, 999);

        return records
            .filter((record) => {
                const recordDate = parseDate(record.dateString);
                return recordDate <= yesterday;
            })
            .filter(isIncomplete)
            .length;
    }

    /**
     * バナー形式で通知を表示
     */
    function showBannerNotification(incompleteDays: number): void {
        // 既存の通知があれば削除
        const existingNotification = document.getElementById('kintai-check-notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        const notification = document.createElement('div');
        notification.id = 'kintai-check-notification';
        notification.innerHTML = `
        <div class="kintai-check-content">
          <span class="kintai-check-icon">⚠️</span>
          <span class="kintai-check-message">
            勤怠が一定期間入力されていません、入力してください
            <small>(${incompleteDays}日未入力)</small>
          </span>
          <button class="kintai-check-close" aria-label="閉じる">✕</button>
        </div>
      `;

        document.body.appendChild(notification);

        // 閉じるボタンのイベント
        const closeBtn = notification.querySelector('.kintai-check-close');
        closeBtn?.addEventListener('click', () => {
            notification.remove();
        });
    }

    /**
     * アラート形式で通知を表示
     */
    function showAlertNotification(incompleteDays: number): void {
        alert(`⚠️ 勤怠が一定期間入力されていません、入力してください (${incompleteDays}日未入力)`);
    }

    /**
     * 通知を表示（形式に応じて分岐）
     */
    function showNotification(incompleteDays: number, notifyType: 'banner' | 'alert'): void {
        if (notifyType === 'alert') {
            showAlertNotification(incompleteDays);
        } else {
            showBannerNotification(incompleteDays);
        }
    }

    /**
     * ストレージからデータを読み込み
     */
    async function loadFromStorage(): Promise<StorageData | null> {
        const result = await chrome.storage.local.get(STORAGE_KEY);
        return result[STORAGE_KEY] || null;
    }

    // メイン処理
    console.log('[勤怠チェック] cico ページを検出しました');

    const data = await loadFromStorage();

    if (!data) {
        console.log('[勤怠チェック] 保存されたデータがありません。就業状況ページにアクセスしてください。');
        return;
    }

    console.log('[勤怠チェック] データ取得日時:', data.fetchedAt);
    console.log('[勤怠チェック] 対象年月:', data.targetMonth);

    const incompleteDays = countIncompleteDays(data.records);
    console.log('[勤怠チェック] 未入力日数:', incompleteDays);

    // 設定を読み込み
    const settings = await loadSettings();
    console.log('[勤怠チェック] 通知閾値:', settings.threshold);
    console.log('[勤怠チェック] 通知形式:', settings.notifyType);

    if (incompleteDays >= settings.threshold) {
        showNotification(incompleteDays, settings.notifyType);
    }
})();
