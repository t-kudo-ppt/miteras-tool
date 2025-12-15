/**
 * work-condition ページ用スクリプト (IIFE形式)
 * 勤怠データを取得してストレージに保存する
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

    /** chrome.storage.local のキー */
    const STORAGE_KEY = 'kintaiCheckData';

    /**
     * ページから勤怠データを抽出
     */
    function extractWorkRecords(): WorkRecord[] {
        const records: WorkRecord[] = [];
        const rows = document.querySelectorAll('tr.table01__row[data-date]');

        rows.forEach((row) => {
            const dateAttr = row.getAttribute('data-date');
            if (!dateAttr) return;

            // 種別を取得
            const workTypeEl = row.querySelector('.worktype-dropdown-text');
            const workType = workTypeEl?.textContent?.trim() || '';

            // 申請状況を取得
            const statusEl = row.querySelector('.table01__cell--status button');
            const status = statusEl?.textContent?.trim() || '';

            // プロジェクト工数合計を取得 (最後から3番目の .table01__cell--time)
            const timeCells = row.querySelectorAll('.table01__cell--time');
            let projectTotal = '';
            if (timeCells.length >= 3) {
                // 最後から3番目のセルがプロジェクト工数合計
                const projectTotalCell = timeCells[timeCells.length - 3];
                projectTotal = projectTotalCell?.textContent?.trim() || '';
            }

            records.push({
                dateString: dateAttr,
                workType,
                status,
                projectTotal,
            });
        });

        return records;
    }

    /**
     * 対象年月を取得
     */
    function getTargetMonth(): string {
        const monthEl = document.querySelector('#summary-view-current-date');
        return monthEl?.textContent?.trim() || '';
    }

    /**
     * データをストレージに保存
     */
    async function saveToStorage(records: WorkRecord[], targetMonth: string): Promise<void> {
        const data: StorageData = {
            records,
            fetchedAt: new Date().toISOString(),
            targetMonth,
        };

        await chrome.storage.local.set({ [STORAGE_KEY]: data });
        console.log('[勤怠チェック] データを保存しました:', data);
    }

    /**
     * テーブルが表示されるのを待機
     */
    function waitForTable(timeoutMs: number = 10000): Promise<void> {
        return new Promise((resolve, reject) => {
            // すでに存在する場合
            if (document.querySelector('tr.table01__row[data-date]')) {
                console.log('[勤怠チェック] テーブルは既に存在します');
                resolve();
                return;
            }

            console.log('[勤怠チェック] テーブルの描画を待機しています...');

            const observer = new MutationObserver((mutations, obs) => {
                const element = document.querySelector('tr.table01__row[data-date]');
                if (element) {
                    console.log('[勤怠チェック] テーブルが描画されました');
                    obs.disconnect();
                    resolve();
                }
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true,
            });

            // タイムアウト処理
            setTimeout(() => {
                observer.disconnect();
                reject(new Error('テーブルの描画待機がタイムアウトしました'));
            }, timeoutMs);
        });
    }

    // メイン処理
    console.log('[勤怠チェック] work-condition ページを検出しました');

    try {
        // テーブル描画を待機
        await waitForTable();

        // 描画後少しだけ待つ（行が全て揃うのを待つため）
        await new Promise(r => setTimeout(r, 1000));

        const records = extractWorkRecords();
        const targetMonth = getTargetMonth(); // YYYY/MM

        // 現在の年月を取得 (YYYY/MM)
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const currentMonthStr = `${currentYear}/${currentMonth.toString().padStart(2, '0')}`;

        console.log(`[勤怠チェック] 対象年月: ${targetMonth}, 現在年月: ${currentMonthStr}`);

        if (targetMonth !== currentMonthStr) {
            console.log('[勤怠チェック] 現在の月ではないため、データの保存をスキップします');
            return;
        }

        if (records.length > 0) {
            await saveToStorage(records, targetMonth);
        } else {
            console.log('[勤怠チェック] 勤怠レコードが見つかりませんでした');
        }
    } catch (err: unknown) {
        if (err instanceof Error) {
            console.error('[勤怠チェック] エラー:', err.message);
        } else {
            console.error('[勤怠チェック] 不明なエラー:', err);
        }
    }
})();
