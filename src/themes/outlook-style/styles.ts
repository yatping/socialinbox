export const styles = /* css */ `
:host { all: initial; }
* { box-sizing: border-box; }
.app {
  position: fixed; inset: 0; display: flex; flex-direction: column;
  background: #f5f5f5; color: #242424;
  font: 14px/20px "Segoe UI", "Segoe UI Web (West European)", -apple-system, BlinkMacSystemFont, Roboto, "Helvetica Neue", sans-serif;
  -webkit-font-smoothing: antialiased;
}
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
a { color: #0f6cbd; }
.icon { width: 20px; height: 20px; fill: currentColor; flex: none; }
.icon.small { width: 16px; height: 16px; }
.icon.big { width: 64px; height: 64px; fill: #c7c7c7; }
.icon-btn { width: 32px; height: 32px; border-radius: 4px; display: inline-grid; place-items: center; color: #424242; }
.icon-btn.small { width: 28px; height: 28px; }
.icon-btn:hover { background: #f0f0f0; }
.spacer { flex: 1; }

.topbar { height: 48px; flex: none; background: #0f6cbd; color: #fff; display: flex; align-items: center; padding-right: 8px; }
.topbar .icon-btn { color: #fff; }
.topbar .icon-btn:hover { background: rgba(255,255,255,.12); }
.waffle { width: 48px; display: grid; place-items: center; }
.custom-logo { display: block; height: 32px; max-width: 200px; box-sizing: border-box; padding: 4px 8px; background: #fff; border-radius: 4px; object-fit: contain; object-position: left center; }
.app-name { font-size: 16px; font-weight: 600; width: 230px; padding-left: 4px; display: flex; align-items: center; }
.search { flex: 1; max-width: 560px; height: 32px; background: #fff; border-radius: 4px; display: flex; align-items: center; gap: 8px; padding: 0 10px; color: #0f6cbd; }
.search input { flex: 1; border: 0; outline: none; font: inherit; color: #242424; background: none; }
.top-actions { margin-left: auto; display: flex; align-items: center; gap: 2px; }
.me { width: 32px; height: 32px; margin-left: 8px; border-radius: 50%; background: #c8e1f6; color: #0f548c; font-size: 12px; font-weight: 600; display: grid; place-items: center; }

.ribbon { height: 44px; flex: none; margin: 8px 8px 0 56px; background: #fff; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,.12); display: flex; align-items: center; gap: 2px; padding: 0 6px; }
.new-mail { height: 32px; padding: 0 12px; border-radius: 4px; background: #0f6cbd; color: #fff; display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }
.new-mail:hover { background: #115ea3; }
.rib-btn { height: 32px; padding: 0 8px; border-radius: 4px; display: inline-flex; align-items: center; gap: 6px; color: #242424; }
.rib-btn .icon { fill: #0f6cbd; }
.rib-btn:hover { background: #f5f5f5; }
.sep { width: 1px; height: 20px; background: #e0e0e0; margin: 0 6px; }

.body { flex: 1; min-height: 0; display: flex; padding: 8px 8px 8px 0; gap: 8px; }
.rail { width: 48px; flex: none; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.rail-btn { width: 40px; height: 40px; border-radius: 6px; display: grid; place-items: center; color: #616161; }
.rail-btn.on { color: #0f6cbd; background: #ebf3fc; }
.rail-btn:hover { background: #f0f0f0; }
.folders { width: 220px; flex: none; overflow-y: auto; }
.group { display: flex; align-items: center; gap: 6px; padding: 10px 8px 4px; font-weight: 600; }
.mailbox { padding: 6px 8px 2px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mailbox[hidden] { display: none; }
.folder { height: 32px; display: flex; align-items: center; gap: 10px; padding: 0 10px 0 22px; border-radius: 4px; color: #242424; text-decoration: none; cursor: pointer; }
.folder .icon { fill: #616161; }
.folder:hover { background: #ebebeb; }
.folder.active { background: #e0e0e0; font-weight: 600; }
.folder-name { flex: 1; }
.badge { color: #0f6cbd; font-weight: 600; font-size: 12px; }

.list-pane { width: 380px; flex: none; display: flex; flex-direction: column; background: #fff; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,.12); overflow: hidden; }
.list-head { flex: none; padding: 12px 12px 0 16px; border-bottom: 1px solid #ebebeb; }
.list-title { font-size: 20px; font-weight: 600; line-height: 28px; display: flex; align-items: center; gap: 6px; }
.list-title .star .icon { fill: #616161; }
.pivots { display: flex; align-items: center; gap: 16px; height: 36px; }
.pivot { color: #616161; padding: 6px 0; }
.pivot.on { color: #242424; font-weight: 600; box-shadow: inset 0 -2px 0 #0f6cbd; }
.list-scroll { flex: 1; overflow-y: auto; }
.day { padding: 8px 16px 4px; font-size: 12px; font-weight: 600; color: #424242; background: #fafafa; }
.item { display: flex; gap: 10px; padding: 10px 12px 10px 14px; border-bottom: 1px solid #f0f0f0; cursor: pointer; position: relative; }
.item:hover { background: #f5f5f5; }
.item.unread::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: #0f6cbd; }
.item.selected { background: #cfe4fa; }
.item:focus, .item.cursor { outline: 1px solid #0f6cbd; outline-offset: -1px; }
.avatar { width: 32px; height: 32px; border-radius: 50%; flex: none; object-fit: cover; }
.avatar.big { width: 40px; height: 40px; }
.avatar-fallback { display: grid; place-items: center; color: #fff; font-size: 12px; font-weight: 600; }
.item-main { flex: 1; min-width: 0; }
.item-top { display: flex; align-items: center; gap: 6px; }
.sender { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.item.unread .sender { font-weight: 600; }
.n { font-size: 12px; color: #616161; }
.item-top .icon { fill: #616161; }
.date { font-size: 12px; color: #616161; white-space: nowrap; }
.item.unread .date { color: #0f6cbd; font-weight: 600; }
.subject, .preview { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.item.unread .subject { color: #0f6cbd; font-weight: 600; }
.preview { color: #616161; font-size: 13px; }
.empty { padding: 48px 16px; text-align: center; color: #616161; }
.more-row { padding: 12px; text-align: center; }
.link-btn { color: #0f6cbd; padding: 4px 8px; border-radius: 4px; }
.link-btn:hover { background: #ebf3fc; }

.reading { flex: 1; min-width: 0; overflow-y: auto; background: #fff; border-radius: 6px; box-shadow: 0 1px 2px rgba(0,0,0,.12); }
.nothing { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font-size: 16px; font-weight: 600; color: #424242; }
.faint { font-size: 13px; font-weight: 400; color: #707070; }
.conv-head { position: sticky; top: 0; z-index: 1; background: #fff; display: flex; align-items: center; gap: 4px; padding: 16px 20px 12px; border-bottom: 1px solid #ebebeb; }
.conv-head h2 { flex: 1; margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; }
.card { margin: 12px 16px; border: 1px solid #e0e0e0; border-radius: 6px; padding: 16px 20px; box-shadow: 0 1px 2px rgba(0,0,0,.06); }
.card-head { display: flex; gap: 12px; align-items: flex-start; }
.card-who { flex: 1; min-width: 0; }
.from { font-weight: 600; }
.addr, .to { color: #616161; font-size: 13px; }
.card-actions { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; max-width: 50%; }
.when { width: 100%; text-align: right; font-size: 12px; color: #616161; }
.card-body { padding: 16px 0 0 52px; }
.msg-text { white-space: pre-wrap; word-wrap: break-word; font-size: 15px; line-height: 1.45; }
.quote { margin-top: 16px; padding-top: 12px; border-top: 1px solid #e0e0e0; color: #424242; font-size: 13px; }
.stats { margin-top: 14px; font-size: 12px; color: #707070; }
.atts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.atts-item { width: 200px; border: 1px solid #e0e0e0; border-radius: 4px; overflow: hidden; display: flex; flex-direction: column; text-decoration: none; color: #242424; }
.atts-item img { height: 110px; width: 100%; object-fit: cover; background: #f5f5f5; }
.atts-hidden { cursor: default; }
.atts-blank { height: 110px; display: grid; place-items: center; background: #f5f5f5; }
.atts-blank .icon.big { width: 40px; height: 40px; fill: #c7c7c7; }
.pics { display: flex; align-items: center; gap: 8px; margin: 0 0 12px; padding: 8px 12px; background: #fff4ce; border: 1px solid #f9e2a6; border-radius: 4px; font-size: 13px; color: #242424; }
.pics-btn { color: #0f6cbd; font-weight: 600; padding: 2px 6px; border-radius: 4px; }
.pics-btn:hover { background: rgba(15,108,189,.08); }
.atts-name { height: 32px; display: flex; align-items: center; gap: 6px; padding: 0 8px; font-size: 12px; }
.atts-name .icon { fill: #0f6cbd; }

@media (max-width: 1100px) {
  .folders, .ribbon .rib-btn:nth-of-type(n+3) { display: none; }
  .list-pane { width: 320px; }
}
`;
