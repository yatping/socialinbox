# Adding a theme

A theme is one look. It sees only the normalized model and never talks to a
site, so every theme works with every source.

## The contract

`Theme` in `src/core/theme.ts`:

| Member                 | Purpose                                                       |
| ---------------------- | ------------------------------------------------------------- |
| `id`, `name`           | Settings key and popup label.                                 |
| `favicon`              | A `data:` URL shown as the tab icon while the disguise is on. |
| `documentTitle(vm)`    | The tab title.                                                |
| `mount(root, actions)` | Build the frame inside a shadow root.                         |
| `update(vm)`           | Render the current `ViewModel`. Called on every change.       |
| `unmount()`            | Remove everything `mount` created.                            |

`ViewModel` holds `inbox` rows (one per conversation, with `count` and
`unread`), the open `thread` (oldest first) and its `threadRoot`, plus
`loading` and `unreadCount`. Also:

- `picturesHidden`: draw attachments without images (pass it to `body()`
  from `shared/parts.ts`) and show `picturesBanner()` when `hasPictures()`.
- `cursorId`: the conversation under the keyboard cursor. Mark its row with
  `aria-current="true"` and a visible style; `MailTheme` scrolls it into view.

- `accountName`, `accountEmail`: the account the user set. Show them with
  `AccountSlot` from `shared/parts.ts`, which falls back to your placeholder.
- `subjectPrefix`: put it in front of every subject you show (`""` or
  `"[External] "`).
- `viewer`: drawn for you by `MailTheme`. Pass
  `(m) => this.actions.viewPicture(m.url)` as `body()`'s last argument so a
  click on an attachment opens it.
- `query`: the search text. When `inbox` is empty and `query` is set, say
  that nothing matched rather than that the inbox is empty.

Put the search box's `<input>` inside an element with `role="search"` and
call `search(input.value)` on every `input` event; <kbd>/</kbd> finds it by
that role.

`ViewActions` is how the theme asks for things: `openPost`, `back`,
`loadMore`, `showOriginal`, `refresh`, `showPictures`, `search`. The decoy inbox (Esc)
needs nothing from a theme: it arrives as an ordinary `ViewModel`.

## Interface text

Wrap every word your theme shows in `t()` from `src/core/i18n.ts` (use
`msg()` for labels kept in constants and `t(label)` where they are drawn), and
add a translation to every table in `src/core/locales/`. Never pass post
content through `t()`. `npm test` lists anything missing.

## Start from `MailTheme`

`src/themes/shared/base.ts` does the plumbing: styles, the scroll container,
keeping scroll position across updates, infinite scroll, and restoring the
inbox position after a thread. A subclass implements:

```ts
export class FooTheme extends MailTheme {
  id = 'foo';
  name = 'Foo';
  favicon = svgFavicon('<svg …/>');
  protected styles = styles; // a CSS string

  protected buildShell() {
    const content = h('div');
    const scroller = h('main', { class: 'scroll' }, content);
    const shell = h('div', { class: 'app' }, /* top bar, sidebar… */ scroller);
    return { shell, content, scroller };
  }
  protected renderInbox(vm: ViewModel): Node {
    /* rows */
  }
  protected renderThread(vm: ViewModel): Node {
    /* messages */
  }
}
```

`content`'s children are replaced on every update; `scroller` is the element
that scrolls. For a layout with a reading pane next to the list, set
`protected override splitView = true`, make both render methods return the
list, and draw the thread in `updateChrome(vm)`, as `outlook-style` does.

Register the theme in `src/themes/index.ts`. The popup picks it up
automatically.

## Guidelines

- Build DOM with `h()` from `src/themes/shared/dom.ts`. It only sets text
  through `textContent`, so post text can never inject markup. Use
  `richText()` for bodies, which links URLs safely.
- Use the shared post mapping in `src/core/email.ts` (`subjectOf`,
  `snippetOf`, `shortDate`, `longDate`) so all themes present a post the
  same way, and the shared parts in `src/themes/shared/parts.ts` for avatars,
  bodies, quotes and attachments.
- Icons go in `src/themes/shared/icons.ts` as 24×24 paths we drew ourselves.
- Styles live in the shadow root. Start with `:host { all: initial; }` and
  put the whole UI in a `position: fixed; inset: 0` container.
- **No trademarks.** Evoke a layout and a palette; do not use another
  company's logo, product name, wordmark or fonts that you cannot ship.

## Check it

```sh
npm test          # test/themes.test.ts runs every registered theme
npm run preview   # then open dist/preview/index.html?theme=foo
                  # and ?theme=foo&thread=p0 for the thread view
```

The preview renders made-up sample posts without the extension, which is the
fastest way to iterate on layout.
