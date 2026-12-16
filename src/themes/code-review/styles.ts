export const styles = /* css */ `
:host { all: initial; }
* { box-sizing: border-box; }
.app {
  position: fixed; inset: 0; display: flex; flex-direction: column;
  background: #f7f8fa; color: #1c2128;
  font: 14px/1.5 -apple-system, "Segoe UI", "Noto Sans", Helvetica, Arial, "PingFang TC", "Microsoft JhengHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}
button { font: inherit; color: inherit; background: none; border: 0; cursor: pointer; }
a { color: #2457b8; }
.icon { width: 20px; height: 20px; fill: currentColor; flex: none; }
.icon path { fill-rule: evenodd; }
.icon.small { width: 16px; height: 16px; }
.spacer { flex: 1; }
.faint { color: #66707c; }

.topbar { height: 56px; flex: none; display: flex; align-items: center; gap: 16px; padding: 0 20px; background: #1d2b36; color: #e8edf2; }
.logo { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 16px; }
.logo-icon { width: 26px; height: 26px; fill: #8fd3a8; }
.custom-logo { height: 28px; max-width: 180px; object-fit: contain; }
.top-nav { display: flex; gap: 4px; }
.top-nav a { color: #c8d1da; text-decoration: none; padding: 6px 10px; border-radius: 6px; display: flex; align-items: center; gap: 6px; cursor: pointer; }
.top-nav a.on { color: #fff; background: rgba(255,255,255,.1); }
.top-nav .count:empty { display: none; }
.count { background: rgba(127,140,155,.25); border-radius: 10px; padding: 0 7px; font-size: 12px; font-weight: 500; }
.search { margin-left: auto; display: flex; align-items: center; gap: 6px; width: 300px; height: 32px; padding: 0 10px; border: 1px solid #44525e; border-radius: 6px; background: #15212a; color: #9aa6b2; }
.search input { flex: 1; min-width: 0; border: 0; outline: none; background: none; color: #fff; font: inherit; }
.icon-btn { width: 32px; height: 32px; border-radius: 6px; display: inline-grid; place-items: center; color: #c8d1da; }
.icon-btn:hover { background: rgba(255,255,255,.1); }
.me { width: 30px; height: 30px; border-radius: 50%; background: #8fd3a8; color: #1d2b36; display: grid; place-items: center; font-size: 12px; font-weight: 700; }

.page { flex: 1; overflow: auto; }
.wrap { max-width: 1100px; margin: 0 auto; padding: 24px 24px 64px; }
.page-title { font-size: 20px; font-weight: 600; margin: 0 0 16px; }
.box { background: #fff; border: 1px solid #d5dbe1; border-radius: 8px; overflow: hidden; }
.list-head { display: flex; align-items: center; gap: 16px; padding: 12px 16px; background: #f1f3f6; border-bottom: 1px solid #d5dbe1; color: #66707c; }
.state { display: flex; align-items: center; gap: 6px; }
.state.on { color: #1c2128; font-weight: 600; }
.text-btn { color: #2457b8; display: inline-flex; align-items: center; gap: 6px; }
.text-btn:hover { text-decoration: underline; }
.empty { padding: 48px 16px; text-align: center; color: #66707c; }
.more-row { padding: 12px; text-align: center; border-top: 1px solid #e6e9ed; }

.pr { display: flex; align-items: flex-start; gap: 12px; padding: 10px 16px; border-top: 1px solid #e6e9ed; cursor: pointer; }
.pr:first-child { border-top: 0; }
.pr:hover { background: #f6f8fa; }
.pr:focus, .pr.cursor { outline: none; box-shadow: inset 3px 0 0 #2f6f4f; background: #f3f8f5; }
.pr-icon { fill: #2f8a57; margin-top: 2px; }
.pr-main { flex: 1; min-width: 0; }
.pr-title { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
.subject { font-weight: 600; color: #1c2128; overflow: hidden; text-overflow: ellipsis; }
.pr:not(.unread) .subject { font-weight: 500; color: #3d4650; }
.label { font-size: 12px; font-weight: 500; line-height: 18px; padding: 0 8px; border-radius: 10px; color: #1c2128; white-space: nowrap; }
.label.files { background: #eef1f4; }
.pr-meta { font-size: 12px; color: #66707c; margin-top: 2px; }
.review-required { color: #9a6700; }
.comments { display: flex; align-items: center; gap: 4px; color: #66707c; font-size: 12px; min-width: 40px; margin-top: 2px; }
.avatar { width: 40px; height: 40px; border-radius: 50%; flex: none; object-fit: cover; }
.avatar.small { width: 22px; height: 22px; }
.avatar-fallback { display: grid; place-items: center; color: #fff; font-size: 13px; font-weight: 600; }
.avatar.small.avatar-fallback { font-size: 9px; }

.back { margin-bottom: 16px; }
.pr-head { display: flex; align-items: flex-start; gap: 12px; }
.pr-heading { flex: 1; font-size: 26px; font-weight: 400; margin: 0; line-height: 1.3; }
.pr-heading .num { color: #66707c; font-weight: 300; }
.btn { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border: 1px solid #d0d7de; border-radius: 6px; background: #f6f8fa; font-weight: 500; }
.btn:hover { background: #eef1f4; }
.btn.primary { background: #2f8a57; border-color: #287a4c; color: #fff; }
.btn.primary:hover { background: #287a4c; }
.pr-sub { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin: 10px 0 16px; color: #66707c; }
.badge-open { display: inline-flex; align-items: center; gap: 4px; padding: 4px 12px; border-radius: 16px; background: #2f8a57; color: #fff; font-weight: 500; }
.pr-tabs { display: flex; gap: 4px; border-bottom: 1px solid #d5dbe1; margin-bottom: 20px; }
.tab { display: flex; align-items: center; gap: 6px; padding: 8px 14px; color: #66707c; border-bottom: 2px solid transparent; margin-bottom: -1px; }
.tab.on { color: #1c2128; font-weight: 600; border-bottom-color: #d98a3d; }
.tab .count { background: #e6e9ed; color: #3d4650; }
.pr-body { display: flex; gap: 32px; align-items: flex-start; }
.timeline { flex: 1; min-width: 0; }
.sidebar { width: 240px; flex: none; font-size: 13px; }
.side-title { font-weight: 600; color: #66707c; margin: 0 0 6px; padding-top: 12px; border-top: 1px solid #e6e9ed; }
.side-title:first-child { border-top: 0; padding-top: 0; }
.side-text { margin-bottom: 12px; }
.sidebar .label { display: inline-block; margin-bottom: 12px; }
.pending { color: #9a6700; }

.comment { display: flex; gap: 14px; margin-bottom: 18px; }
.comment-box { flex: 1; min-width: 0; border: 1px solid #d5dbe1; border-radius: 8px; background: #fff; }
.comment:first-of-type .comment-box { border-color: #b9d3c3; }
.comment-head { padding: 8px 14px; background: #f6f8fa; border-bottom: 1px solid #d5dbe1; border-radius: 8px 8px 0 0; color: #66707c; }
.comment-head b { color: #1c2128; }
.comment-body { padding: 12px 14px; }
.msg-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.quote { margin: 12px 0 0; padding: 4px 12px; border-left: 3px solid #d5dbe1; color: #66707c; }
.stats { margin-top: 10px; font-size: 12px; color: #66707c; }
.atts { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
.atts-item { width: 180px; border: 1px solid #d5dbe1; border-radius: 6px; overflow: hidden; display: flex; flex-direction: column; text-decoration: none; color: #1c2128; }
.atts-item img { height: 110px; width: 100%; object-fit: cover; background: #eef1f4; }
.atts-hidden { cursor: default; }
.atts-blank { height: 110px; display: grid; place-items: center; background: #eef1f4; }
.atts-blank .icon { width: 36px; height: 36px; fill: #b4bcc5; }
.atts-name { display: flex; align-items: center; gap: 6px; padding: 6px 8px; font-size: 12px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.pics { display: flex; align-items: center; gap: 8px; margin: 0 0 16px 54px; padding: 8px 12px; border: 1px solid #e6cf8a; background: #fff8e1; border-radius: 6px; font-size: 13px; }
.pics-btn { color: #2457b8; font-weight: 600; }
.merge-box { margin-left: 54px; padding: 14px 16px; border: 1px solid #e6cf8a; border-radius: 8px; background: #fffdf3; }
.merge-title { font-weight: 600; }
.merge-text { color: #66707c; margin: 2px 0 12px; }
.merge-actions { display: flex; gap: 8px; }

@media (max-width: 900px) {
  .sidebar, .top-nav { display: none; }
  .search { width: 200px; }
}
`;
