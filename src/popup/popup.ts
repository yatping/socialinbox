import { loadBranding, onBrandingChanged, saveBranding, TEXT_MAX, type Branding } from '../core/branding';
import { LANG_SETTINGS, t, useLangSetting, type LangSetting } from '../core/i18n';
import { loadSettings, saveSettings, themeFor, type Settings } from '../core/settings';
import { sources } from '../sources';
import { themes } from '../themes';
import { processLogo } from './logo';

const REPO = 'https://github.com/yatping/socialinbox';

/**
 * Renders both the toolbar popup and the full settings page (options.html).
 * The upload lives on the page because some platforms close the popup as
 * soon as a file picker opens.
 */
const isPage = document.body.classList.contains('page');

async function main() {
  const app = document.getElementById('app')!;
  let settings: Settings = await loadSettings();
  let branding: Branding = await loadBranding();
  let logoError = '';
  onBrandingChanged((b) => {
    branding = b;
    // Re-rendering would take the caret out of a field the user is typing in.
    if (!(document.activeElement instanceof HTMLInputElement && document.activeElement.type === 'text')) render();
  });

  function render(): void {
    const lang = useLangSetting(settings.language, navigator.languages ?? [navigator.language]);
    document.documentElement.lang = lang;
    app.replaceChildren();

    const head = el('header', null, el('h1', null, 'SocialInbox'));
    const toggle = el('label', { class: 'switch' });
    const box = el('input', { type: 'checkbox' }) as HTMLInputElement;
    box.checked = settings.enabled;
    box.addEventListener('change', async () => {
      settings = { ...settings, enabled: box.checked };
      await saveSettings({ enabled: settings.enabled });
      render();
    });
    toggle.append(box, el('span', null, settings.enabled ? t('On') : t('Off')));
    head.append(toggle);
    app.append(head);

    const list = el('section', { class: settings.enabled ? '' : 'disabled' });
    for (const source of sources) {
      const select = el('select', { id: `theme-${source.id}` }) as HTMLSelectElement;
      for (const [id, theme] of Object.entries(themes)) {
        const opt = el('option', { value: id }, t(theme.name)) as HTMLOptionElement;
        opt.selected = themeFor(settings, source.id) === id;
        select.append(opt);
      }
      select.addEventListener('change', async () => {
        settings = { ...settings, themes: { ...settings.themes, [source.id]: select.value } };
        await saveSettings({ themes: settings.themes });
      });
      list.append(el('div', { class: 'row' }, el('label', { for: select.id }, source.name), select));
    }
    const pics = el('input', { type: 'checkbox', id: 'show-pictures' }) as HTMLInputElement;
    pics.checked = settings.showPictures;
    pics.addEventListener('change', async () => {
      settings = { ...settings, showPictures: pics.checked };
      await saveSettings({ showPictures: settings.showPictures });
    });
    list.append(el('label', { class: 'check', for: 'show-pictures' }, pics, t('Show pictures without asking')));
    const language = el('select', { id: 'language' }) as HTMLSelectElement;
    const names: Record<LangSetting, string> = { auto: t('Same as browser'), en: 'English', 'zh-TW': '繁體中文' };
    for (const value of LANG_SETTINGS) {
      const opt = el('option', { value }, names[value]) as HTMLOptionElement;
      opt.selected = settings.language === value;
      language.append(opt);
    }
    language.addEventListener('change', async () => {
      settings = { ...settings, language: language.value as LangSetting };
      await saveSettings({ language: settings.language });
      render();
    });
    list.append(el('div', { class: 'row' }, el('label', { for: 'language' }, t('Language')), language));
    app.append(list);
    app.append(logoSection());
    app.append(disguiseSection());

    app.append(
      el(
        'p',
        { class: 'hint' },
        ...fill(t('Press {keys} on the site to switch between the inbox and the real page.'), {
          keys: [el('kbd', null, 'Alt'), '+', el('kbd', null, 'Shift'), '+', el('kbd', null, 'M')],
        }),
        // Chinese sentences are not separated by a space.
        lang === 'zh-TW' ? '' : ' ',
        ...fill(t('{key} shows made-up work mail instead of your feed.'), { key: [el('kbd', null, 'Esc')] }),
      ),
      el('p', { class: 'hint small' }, t('Everything runs in your browser. Nothing is sent anywhere.')),
      el(
        'footer',
        null,
        link(REPO, t('Source code')),
        ' · ',
        link(`${REPO}/issues`, t('Report a problem')),
        ' · ',
        link(`${REPO}/blob/main/LICENSE`, 'MIT'),
        el('span', { class: 'version' }, `v${chrome.runtime.getManifest().version}`),
      ),
    );
  }

  function logoSection(): HTMLElement {
    const preview = branding.logo
      ? el('img', { class: 'logo-preview', src: branding.logo, alt: t('Your logo') })
      : el('span', { class: 'logo-default' }, t('Default'));
    const section = el('section', { class: `logo${settings.enabled ? '' : ' disabled'}` });
    const row = el('div', { class: 'row' }, el('span', null, t('Logo')), preview);
    section.append(row);

    if (!isPage) {
      const change = el(
        'button',
        { type: 'button', class: 'link-button' },
        branding.logo ? t('Change…') : t('Upload…'),
      );
      change.addEventListener('click', () => void chrome.runtime.openOptionsPage());
      row.append(change);
      return section;
    }

    const input = el('input', {
      type: 'file',
      accept: 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif',
      id: 'logo-file',
    }) as HTMLInputElement;
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const { logo, icon } = await processLogo(file);
        logoError = '';
        await saveBranding({ ...branding, logo, icon });
      } catch (err) {
        logoError = err instanceof Error ? err.message : t('That image could not be used.');
        render();
      }
    });
    const upload = el(
      'label',
      { for: 'logo-file', class: 'button' },
      branding.logo ? t('Change logo…') : t('Upload logo…'),
    );
    const actions = el('div', { class: 'logo-actions' }, input, upload);
    if (branding.logo) {
      const remove = el('button', { type: 'button', class: 'link-button' }, t('Remove'));
      remove.addEventListener('click', () => void saveBranding({ ...branding, logo: undefined, icon: undefined }));
      actions.append(remove);
    }
    section.append(actions);

    const asIcon = el('input', { type: 'checkbox', id: 'logo-as-icon' }) as HTMLInputElement;
    asIcon.checked = branding.logoAsIcon;
    asIcon.addEventListener('change', () => void saveBranding({ ...branding, logoAsIcon: asIcon.checked }));
    section.append(el('label', { class: 'check', for: 'logo-as-icon' }, asIcon, t('Also use it as the tab icon')));
    section.append(
      el(
        'p',
        { class: 'hint small' },
        t('Shown in place of the "Mail" mark. PNG, JPEG, SVG or WebP, up to 5 MB. It stays on this device.'),
      ),
    );
    if (logoError) section.append(el('p', { class: 'error' }, logoError));
    return section;
  }

  function disguiseSection(): HTMLElement {
    const section = el('section', { class: `disguise${settings.enabled ? '' : ' disabled'}` });
    if (!isPage) {
      const change = el('button', { type: 'button', class: 'link-button' }, t('Change…'));
      change.addEventListener('click', () => void chrome.runtime.openOptionsPage());
      const who = branding.accountName || branding.accountEmail || t('Default');
      section.append(
        el('div', { class: 'row' }, el('span', null, t('Account')), el('span', { class: 'logo-default' }, who), change),
      );
      return section;
    }
    section.append(el('h2', null, t('Account and tab')));
    const fields: [keyof Branding, string, string][] = [
      ['accountName', t('Name'), t('Shown as you, e.g. Alex Morgan')],
      ['accountEmail', t('Email'), t('e.g. alex@example.com')],
      ['tabTitle', t('Tab title'), t('Leave empty for the look’s own title')],
    ];
    for (const [key, label, placeholder] of fields) {
      const input = el('input', {
        type: 'text',
        id: `field-${key}`,
        maxlength: String(TEXT_MAX),
        placeholder,
        autocomplete: 'off',
      }) as HTMLInputElement;
      input.value = (branding[key] as string | undefined) ?? '';
      // Each field saves on its own timer, so typing in one never drops another's edit.
      let timer = 0;
      input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = window.setTimeout(() => {
          branding = { ...branding, [key]: input.value.trim() || undefined };
          void saveBranding(branding);
        }, 250);
      });
      section.append(el('div', { class: 'row field' }, el('label', { for: input.id }, label), input));
    }
    const tag = el('input', { type: 'checkbox', id: 'external-tag' }) as HTMLInputElement;
    tag.checked = branding.externalTag;
    tag.addEventListener('change', () => {
      branding = { ...branding, externalTag: tag.checked };
      void saveBranding(branding);
    });
    section.append(el('label', { class: 'check', for: 'external-tag' }, tag, t('Add [External] to subjects')));
    section.append(
      el('p', { class: 'hint small' }, t('Kept on this device only. Changes show in open tabs right away.')),
    );
    return section;
  }

  render();
}

/** Text with {name} placeholders filled by nodes, e.g. keyboard keys. */
function fill(text: string, parts: Record<string, (Node | string)[]>): (Node | string)[] {
  return text.split(/(\{\w+\})/).flatMap((piece) => parts[piece.slice(1, -1)] ?? (piece ? [piece] : []));
}

function link(href: string, text: string): HTMLElement {
  return el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);
}

function el(tag: string, attrs: Record<string, string> | null, ...children: (Node | string)[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) e.setAttribute(k, v);
  e.append(...children);
  return e;
}

void main();
