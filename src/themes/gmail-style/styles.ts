export const styles = /* css */ `
:host { all: initial; }
* { box-sizing: border-box; }
.app {
  position: fixed; inset: 0; display: flex; flex-direction: column;
  background: #f6f8fc; color: #1f1f1f;
  font: 14px/20px Roboto, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
a { color: #0b57d0; }
.icon { width: 20px; height: 20px; fill: #444746; flex: none; }
.icon.small { width: 16px; height: 16px; }
.icon-btn { width: 40px; height: 40px; border-radius: 50%; display: inline-grid; place-items: center; }
.icon-btn:hover { background: rgba(68,71,70,.08); }
.spacer { flex: 1; }

.topbar { height: 64px; display: flex; align-items: center; padding: 8px; gap: 8px; flex: none; }
.brand { display: flex; align-items: center; width: 238px; gap: 4px; }
.logo { display: flex; align-items: center; gap: 6px; font-size: 22px; color: #444746; padding-left: 4px; }
.custom-logo { display: block; height: 40px; max-width: 190px; object-fit: contain; object-position: left center; }
.logo-icon { width: 30px; height: 30px; fill: #1a73e8; }
.search {
  flex: 1; max-width: 720px; height: 48px; border-radius: 24px; background: #e9eef6;
  display: flex; align-items: center; gap: 12px; padding: 0 16px;
}
.search:focus-within { background: #fff; box-shadow: 0 1px 1px rgba(0,0,0,.1), 0 1px 3px 1px rgba(60,64,67,.15); }
.search input { flex: 1; border: 0; background: none; outline: none; font: 16px Roboto, Arial, sans-serif; color: #1f1f1f; }
.top-actions { margin-left: auto; display: flex; align-items: center; gap: 4px; padding-right: 8px; }
.me { width: 32px; height: 32px; border-radius: 50%; background: #5e7f6b; color: #fff; display: grid; place-items: center; margin-left: 8px; font-weight: 500; }

.body { flex: 1; display: flex; min-height: 0; }
.sidebar { width: 256px; flex: none; padding-right: 16px; overflow-y: auto; }
.compose {
  margin: 8px 0 16px 8px; height: 56px; padding: 0 24px 0 16px; border-radius: 16px; background: #c2e7ff;
  display: inline-flex; align-items: center; gap: 12px; font-weight: 500; color: #001d35;
}
.compose:hover { box-shadow: 0 1px 3px rgba(60,64,67,.3), 0 4px 8px 3px rgba(60,64,67,.15); }
.compose .icon { fill: #001d35; width: 24px; height: 24px; }
.folder {
  height: 32px; display: flex; align-items: center; gap: 18px; padding: 0 12px 0 26px; border-radius: 0 16px 16px 0;
  color: #1f1f1f; text-decoration: none; cursor: pointer; font-size: 14px;
}
.folder:hover { background: #e8eaed; }
.folder.active { background: #d3e3fd; font-weight: 700; color: #001d35; }
.folder-name { flex: 1; }
.count { font-size: 12px; font-weight: 700; }
.labels-head { padding: 16px 0 8px 26px; font-size: 16px; font-weight: 500; }

.panel { flex: 1; min-width: 0; background: #fff; border-radius: 16px; margin: 0 16px 16px 0; overflow-y: auto; }
.toolbar {
  position: sticky; top: 0; z-index: 2; background: #fff; height: 48px; display: flex; align-items: center;
  padding: 0 16px 0 12px; gap: 4px;
}
.range { font-size: 12px; color: #444746; }
.checkbox { width: 18px; height: 18px; border: 2px solid #747775; border-radius: 2px; margin: 0 11px; flex: none; }
.tabs { display: flex; border-bottom: 1px solid #f1f3f4; }
.tab { width: 250px; height: 56px; display: flex; align-items: center; gap: 16px; padding: 0 16px; color: #444746; font-weight: 500; }
.tab.active { color: #0b57d0; box-shadow: inset 0 -3px 0 #0b57d0; }
.tab.active .icon { fill: #0b57d0; }

.row {
  display: grid; grid-template-columns: auto auto 200px 1fr auto 80px; align-items: center; gap: 4px;
  height: 40px; padding: 0 16px 0 4px; border-bottom: 1px solid #f1f3f4; cursor: pointer;
  background: #f2f6fc; color: #444746;
}
.row.unread { background: #fff; color: #1f1f1f; font-weight: 700; }
.row:hover { box-shadow: inset 1px 0 0 #dadce0, inset -1px 0 0 #dadce0, 0 1px 2px rgba(60,64,67,.3), 0 1px 3px 1px rgba(60,64,67,.15); position: relative; z-index: 1; }
.row:focus, .row.cursor { outline: none; box-shadow: inset 4px 0 0 #0b57d0; }
.row .star { fill: #c4c7c5; margin-right: 8px; }
.sender { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 24px; }
.sender .n { font-weight: 400; font-size: 12px; color: #444746; }
.line { display: flex; min-width: 0; align-items: center; white-space: nowrap; overflow: hidden; }
.subject { flex: none; max-width: 70%; overflow: hidden; text-overflow: ellipsis; }
.snippet { overflow: hidden; text-overflow: ellipsis; font-weight: 400; color: #5f6368; }
.chips { display: none; }
.clip { width: 16px; height: 16px; margin-right: 8px; }
.date { text-align: right; font-size: 12px; white-space: nowrap; }
.empty { padding: 48px; text-align: center; color: #5f6368; }
.more-row { padding: 16px; text-align: center; }
.text-btn { color: #0b57d0; font-weight: 500; padding: 8px 16px; border-radius: 4px; }
.text-btn:hover { background: #f0f4f9; }

.thread { padding: 8px 32px 32px 72px; }
.thread-subject { font-size: 22px; line-height: 28px; font-weight: 400; margin: 12px 0 20px; display: flex; align-items: center; gap: 12px; }
.tag { font-size: 12px; background: #ddd; border-radius: 4px; padding: 0 6px; line-height: 18px; color: #444; }
.msg { display: flex; gap: 16px; margin-left: -56px; padding: 12px 0 20px; border-bottom: 1px solid #f1f3f4; }
.avatar { width: 40px; height: 40px; border-radius: 50%; flex: none; object-fit: cover; }
.avatar-fallback { display: grid; place-items: center; color: #fff; font-weight: 500; }
.msg-main { flex: 1; min-width: 0; }
.msg-head { display: flex; align-items: center; gap: 6px; }
.msg-head .icon { margin-left: 8px; }
.from { font-weight: 700; color: #1f1f1f; }
.addr, .when { font-size: 12px; color: #5f6368; }
.to { font-size: 12px; color: #5f6368; display: flex; align-items: center; margin-bottom: 16px; }
.msg-text { white-space: pre-wrap; word-wrap: break-word; color: #222; font: 14px/1.5 Arial, sans-serif; }
.quote { margin-top: 16px; padding-left: 12px; border-left: 1px solid #ccc; color: #500050; font-size: 13px; }
.quote .msg-text { color: #500050; }
.stats { margin-top: 14px; font-size: 12px; color: #5f6368; }
.atts { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 20px; padding-top: 16px; border-top: 1px solid #f1f3f4; }
.atts-item { width: 180px; height: 120px; border: 1px solid #dadce0; border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; text-decoration: none; color: #1f1f1f; }
.atts-item img { flex: 1; min-height: 0; object-fit: cover; width: 100%; background: #f1f3f4; }
.atts-hidden { cursor: default; }
.atts-blank { flex: 1; min-height: 0; display: grid; place-items: center; background: #f1f3f4; }
.atts-blank .icon { width: 40px; height: 40px; fill: #c4c7c5; }
.pics { display: flex; align-items: center; gap: 8px; margin: 0 0 16px; padding: 10px 14px; background: #f6f8fc; border-radius: 8px; font-size: 13px; color: #444746; }
.pics-btn { color: #0b57d0; font-weight: 500; padding: 4px 8px; border-radius: 4px; }
.pics-btn:hover { background: rgba(11,87,208,.08); }
.atts-name { height: 32px; display: flex; align-items: center; gap: 6px; padding: 0 8px; font-size: 12px; background: #f6f8fc; }
.reply-bar { display: flex; gap: 12px; padding-top: 24px; }
.pill { height: 36px; padding: 0 20px 0 16px; border: 1px solid #747775; border-radius: 18px; display: inline-flex; align-items: center; gap: 8px; font-weight: 500; color: #444746; }
.pill:hover { background: #f0f4f9; }

@media (max-width: 900px) {
  .sidebar, .tabs, .brand .logo span { display: none; }
  .brand { width: auto; }
  .row { grid-template-columns: auto auto 120px 1fr auto 60px; }
}
`;
