/**
 * ポップアップ用スクリプト (IIFE形式)
 * 設定の読み込み・保存を行う
 */
(async () => {
    /** 設定保存用のキー */
    const SETTINGS_KEY = 'kintaiCheckSettings';

    /** デフォルトの閾値 */
    const DEFAULT_THRESHOLD = 3;

    /** デフォルトの通知形式 */
    const DEFAULT_NOTIFY_TYPE = 'banner';

    /** 設定の型定義 */
    interface Settings {
        threshold: number;
        notifyType: 'banner' | 'alert';
    }

    /**
     * 現在の設定を読み込む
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
     * 設定を保存する
     */
    async function saveSettings(settings: Settings): Promise<void> {
        await chrome.storage.sync.set({ [SETTINGS_KEY]: settings });
    }

    /**
     * ステータスメッセージを表示
     */
    function showStatus(): void {
        const status = document.getElementById('status');
        if (status) {
            status.classList.remove('hidden');
            setTimeout(() => {
                status.classList.add('hidden');
            }, 2000);
        }
    }

    // 初期化処理
    const thresholdInput = document.getElementById('threshold') as HTMLInputElement;
    const saveBtn = document.getElementById('save');
    const notifyTypeRadios = document.querySelectorAll<HTMLInputElement>('input[name="notifyType"]');

    if (!thresholdInput || !saveBtn || notifyTypeRadios.length === 0) {
        console.error('[勤怠チェック] UI要素が見つかりません');
        return;
    }

    // 現在の設定を読み込んでUIに反映
    const settings = await loadSettings();
    thresholdInput.value = String(settings.threshold);

    // 通知形式のラジオボタンを設定
    notifyTypeRadios.forEach(radio => {
        if (radio.value === settings.notifyType) {
            radio.checked = true;
        }
    });

    // 保存ボタンのイベント
    saveBtn.addEventListener('click', async () => {
        const newThreshold = parseInt(thresholdInput.value, 10);

        // バリデーション
        if (isNaN(newThreshold) || newThreshold < 1 || newThreshold > 31) {
            thresholdInput.value = String(settings.threshold);
            return;
        }

        // 選択されている通知形式を取得
        let selectedNotifyType: 'banner' | 'alert' = DEFAULT_NOTIFY_TYPE;
        notifyTypeRadios.forEach(radio => {
            if (radio.checked) {
                selectedNotifyType = radio.value as 'banner' | 'alert';
            }
        });

        await saveSettings({
            threshold: newThreshold,
            notifyType: selectedNotifyType
        });
        showStatus();
    });

    // Enterキーでも保存
    thresholdInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveBtn.click();
        }
    });
})();
