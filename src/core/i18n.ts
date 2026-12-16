// Interface language. Only our own words are translated: post text, names and
// the decoy mail stay in their original language.
//
// t('English text') looks the English up in the table for the current
// language. Placeholders are written {name} and filled from `vars`.
// test/i18n.test.ts fails when a t() string has no translation.

export type Lang = 'en' | 'zh-TW';
/** What the user picked in the settings; 'auto' follows the browser. */
export type LangSetting = 'auto' | Lang;

export const LANG_SETTINGS: LangSetting[] = ['auto', 'en', 'zh-TW'];

let current: Lang = 'en';
let locale: string | undefined;

/**
 * Set the interface language. `dateLocale` is what dates and numbers use:
 * undefined (the browser's own) when following the browser, so an en-GB
 * browser keeps its date order.
 */
export function setLang(lang: Lang, dateLocale?: string): void {
  current = lang;
  locale = dateLocale;
}

export function lang(): Lang {
  return current;
}

/** Locale for Intl and toLocale* calls: undefined means the browser's. */
export function dateLocale(): string | undefined {
  return locale;
}

/** A browser whose first language is any Chinese gets Traditional Chinese; everything else English. */
export function resolveLang(setting: LangSetting, browser: readonly string[]): Lang {
  if (setting !== 'auto') return setting;
  return /^zh\b/i.test(browser[0] ?? '') ? 'zh-TW' : 'en';
}

/** Apply a setting: the language, and an explicit date locale only when the user chose one. */
export function useLangSetting(setting: LangSetting, browser: readonly string[]): Lang {
  const l = resolveLang(setting, browser);
  setLang(l, setting === 'auto' ? undefined : l === 'zh-TW' ? 'zh-TW' : 'en-US');
  return l;
}

export function t(en: string, vars?: Record<string, string | number>): string {
  const text = (current === 'zh-TW' && ZH_TW[en]) || en;
  return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
}

/** Marks text for translation where it is defined; translate it with t() where it is shown. */
export function msg(en: string): string {
  return en;
}

/** English singular/plural, then translated: tn(n, '{n} like', '{n} likes'). */
export function tn(n: number, one: string, many: string, vars?: Record<string, string | number>): string {
  return t(n === 1 ? one : many, { n, ...vars });
}

/** Traditional Chinese (Taiwan). Keys are the English text exactly as passed to t(). */
export const ZH_TW: Record<string, string> = {
  // Shared
  Mail: '郵件',
  Inbox: '收件匣',
  'Inbox - Mail': '收件匣 - 郵件',
  'Inbox ({n}) - Mail': '收件匣 ({n}) - 郵件',
  '{subject} - Mail': '{subject} - 郵件',
  'Loading…': '載入中…',
  Settings: '設定',
  Archive: '封存',
  Delete: '刪除',
  Reply: '回覆',
  Forward: '轉寄',
  'Open original': '開啟原始內容',
  More: '更多',
  Drafts: '草稿',
  Search: '搜尋',
  Close: '關閉',
  Logo: '標誌',
  // Post parts
  'Pictures in this conversation are hidden.': '這個對話中的圖片已隱藏。',
  'Show pictures': '顯示圖片',
  '---------- Forwarded message ---------': '---------- 轉寄的郵件 ---------',
  'From: ': '寄件者：',
  'Date: {date}': '日期：{date}',
  '(no subject)': '(無主旨)',
  '{kind} from {name}': '{name} 傳送的{kind}',
  Video: '影片',
  Photo: '相片',
  Photos: '相片',
  'just now': '剛剛',
  '{n} minute ago': '{n} 分鐘前',
  '{n} minutes ago': '{n} 分鐘前',
  '{n} hour ago': '{n} 小時前',
  '{n} hours ago': '{n} 小時前',
  '{n} day ago': '{n} 天前',
  '{n} days ago': '{n} 天前',
  '{n} week ago': '{n} 週前',
  '{n} weeks ago': '{n} 週前',
  '{n} month ago': '{n} 個月前',
  '{n} months ago': '{n} 個月前',
  '{n} year ago': '{n} 年前',
  '{n} years ago': '{n} 年前',
  '{n} like': '{n} 個讚',
  '{n} likes': '{n} 個讚',
  '{n} repost': '{n} 次轉發',
  '{n} reposts': '{n} 次轉發',
  '{n} reply': '{n} 則回覆',
  '{n} replies': '{n} 則回覆',
  '{n} view': '{n} 次瀏覽',
  '{n} views': '{n} 次瀏覽',
  // Picture viewer
  Picture: '圖片',
  Previous: '上一張',
  Next: '下一張',
  '{i} of {n}': '第 {i} 張，共 {n} 張',
  'Video: open the original to play it': '影片：請開啟原始內容播放',
  // Gmail-style
  'Main menu': '主選單',
  'Search mail': '搜尋郵件',
  Support: '支援',
  Apps: '應用程式',
  Compose: '撰寫',
  Starred: '已加星號',
  Snoozed: '已延後',
  Sent: '寄件備份',
  Labels: '標籤',
  Work: '工作',
  Personal: '個人',
  Refresh: '重新整理',
  '1–{n} of many': '第 1–{n} 封，共多封',
  Primary: '主要',
  Promotions: '促銷內容',
  Social: '社交網路',
  Updates: '最新快訊',
  'Your Primary tab is empty.': '「主要」分頁中沒有任何郵件。',
  'No messages matched your search.': '找不到符合搜尋條件的郵件。',
  'Load older messages': '載入較舊的郵件',
  '{n} attachment': '{n} 個附件',
  '{n} attachments': '{n} 個附件',
  'Back to Inbox': '返回收件匣',
  Snooze: '延後',
  'to me': '寄給我',
  'via {name}': '透過 {name}',
  // Outlook-style
  'Mail - Inbox': '郵件 - 收件匣',
  'Mail - Inbox ({n})': '郵件 - 收件匣 ({n})',
  'App launcher': '應用程式啟動器',
  'My Day': '我的一天',
  Help: '說明',
  'New mail': '新郵件',
  Report: '檢舉',
  Sweep: '清理',
  'Move to': '移至',
  Sync: '同步',
  Calendar: '行事曆',
  People: '人員',
  'To Do': '待辦事項',
  Favorites: '我的最愛',
  'Sent Items': '寄件備份',
  Folders: '資料夾',
  'Deleted Items': '刪除的郵件',
  'Junk Email': '垃圾郵件',
  Notes: '記事',
  Focused: '焦點',
  Other: '其他',
  Filter: '篩選',
  Today: '今天',
  "You're all caught up.": '您已看完所有郵件。',
  'We didn’t find anything. Try other words.': '找不到任何結果，請試試其他字詞。',
  'Load more items': '載入更多項目',
  'Forwarded by {name}': '由 {name} 轉寄',
  'Select an item to read': '選取要閱讀的項目',
  'Nothing is selected': '未選取任何項目',
  'More actions': '其他動作',
  'To: You': '收件者：您',
  // Code review
  'Code review': '程式碼審查',
  Reviews: '審查',
  '{subject} · Pull request #{num}': '{subject} · 合併請求 #{num}',
  'Review requests': '審查請求',
  'Review requests ({n})': '審查請求 ({n})',
  'Pull requests': '合併請求',
  Issues: '議題',
  Discussions: '討論',
  'Filter pull requests': '篩選合併請求',
  '{n} Open': '{n} 個開啟中',
  '{n} Closed': '{n} 個已關閉',
  'No pull requests matched your search.': '沒有符合搜尋條件的合併請求。',
  'No review requests right now.': '目前沒有待審查的請求。',
  'Load more': '載入更多',
  '{n} file': '{n} 個檔案',
  '{n} files': '{n} 個檔案',
  '#{num} opened {when} by {who}': '#{num} 由 {who} 於 {when}開啟',
  'Review required': '需要審查',
  'Back to pull requests': '返回合併請求',
  Open: '開啟中',
  '{who} wants to merge {n} commit into main from {branch}': '{who} 想要將 {n} 個提交從 {branch} 合併到 main',
  '{who} wants to merge {n} commits into main from {branch}': '{who} 想要將 {n} 個提交從 {branch} 合併到 main',
  Conversation: '對話',
  Commits: '提交',
  'Files changed': '變更的檔案',
  'At least 1 approving review is required to merge.': '至少需要 1 個核准的審查才能合併。',
  'Review changes': '審查變更',
  Comment: '留言',
  Reviewers: '審查者',
  You: '您',
  'Awaiting review': '等待審查',
  Assignees: '負責人',
  'No one assigned': '尚未指派',
  'commented {when}': '於 {when}留言',
  // Popup and settings page
  On: '開啟',
  Off: '關閉',
  Language: '介面語言',
  'Same as browser': '跟隨瀏覽器',
  'Show pictures without asking': '自動顯示圖片',
  Default: '預設',
  'Upload…': '上傳…',
  'Change…': '變更…',
  'Change logo…': '變更標誌…',
  'Upload logo…': '上傳標誌…',
  Remove: '移除',
  'Your logo': '您的標誌',
  'Also use it as the tab icon': '同時用作分頁圖示',
  'Shown in place of the "Mail" mark. PNG, JPEG, SVG or WebP, up to 5 MB. It stays on this device.':
    '取代「郵件」標誌顯示。支援 PNG、JPEG、SVG 或 WebP，最大 5 MB。只儲存在這部裝置上。',
  'That image could not be used.': '無法使用這張圖片。',
  'Choose an image file (PNG, JPEG, SVG or WebP).': '請選擇圖片檔案（PNG、JPEG、SVG 或 WebP）。',
  'That image is over 5 MB. Choose a smaller one.': '這張圖片超過 5 MB，請選擇較小的檔案。',
  'That image could not be read.': '無法讀取這張圖片。',
  'Your browser could not process the image.': '您的瀏覽器無法處理這張圖片。',
  Account: '帳戶',
  'Account and tab': '帳戶與分頁',
  Name: '名稱',
  Email: '電子郵件',
  'Tab title': '分頁標題',
  'Shown as you, e.g. Alex Morgan': '顯示為您的名稱，例如 王小明',
  'e.g. alex@example.com': '例如 alex@example.com',
  'Leave empty for the look’s own title': '留空則使用外觀預設的標題',
  'Add [External] to subjects': '在主旨前加上 [External]',
  'Kept on this device only. Changes show in open tabs right away.':
    '只儲存在這部裝置上。變更會立即套用到已開啟的分頁。',
  'Press {keys} on the site to switch between the inbox and the real page.':
    '在網站上按 {keys} 可在收件匣與原始網頁之間切換。',
  '{key} shows made-up work mail instead of your feed.': '按 {key} 可改為顯示虛構的工作郵件。',
  'Everything runs in your browser. Nothing is sent anywhere.': '所有處理都在您的瀏覽器中進行，不會傳送任何資料。',
  'Source code': '原始碼',
  'Report a problem': '回報問題',
  'Gmail-style': 'Gmail 風格',
  'Outlook-style': 'Outlook 風格',
};
