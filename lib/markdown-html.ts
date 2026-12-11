import type { MermaidSvgs } from "@/lib/markdown-mermaid";

/** The SVG record is JSON, so every `<` becomes an escape that cannot close the tag. */
function serializeMermaidSvgs(svgs: MermaidSvgs): string {
  return JSON.stringify(svgs).replace(/</g, "\\u003c");
}

export function buildHtml(
  html: string,
  isDark: boolean,
  bodyPadding: number,
  mermaidSvgs: MermaidSvgs = {},
  fontScale = 1,
): string {
  /**
   * System font scale, clamped and dampened so markdown tracks native text
   * instead of exceeding it: at system 1.3 the webview grows by 1.09.
   */
  const rawScale = Math.min(1.5, Math.max(0.85, fontScale));
  const scale = 1 + (rawScale - 1) * 0.3;
  const px = (n: number) => Math.round(n * scale * 10) / 10;
  const text = isDark ? "#E6EDF3" : "#1A2332";
  const textSecondary = isDark ? "#8B949E" : "#5A6B7B";
  const border = isDark ? "#30363D" : "#D9D3C7";
  const accent = isDark ? "#58A6FF" : "#3B82F6";
  const codeBg = isDark ? "#161B22" : "#F0EDE6";

  const surfaceSecondary = isDark ? "#1C2128" : "#F5F1E8";
  const blockquoteBg = isDark ? "#161B22" : "#F8F6F0";
  const codeHeaderBg = isDark ? "#1C2128" : "#E8E4DC";
  const copyBtnColor = isDark ? "#768390" : "#8B949E";
  const copiedColor = isDark ? "#8DDB8C" : "#22863a";
  const checkColor = isDark ? "#8DDB8C" : "#22863a";

  const plKw = isDark ? "#F47067" : "#d73a49";
  const plC = isDark ? "#768390" : "#6a737d";
  const plS = isDark ? "#96D0FF" : "#032f62";
  const plE = isDark ? "#F69D50" : "#e36209";
  const plEn = isDark ? "#6CB6FF" : "#005cc5";
  const plV = isDark ? "#ADBAC7" : "#24292e";
  const plMs = isDark ? "#8DDB8C" : "#22863a";
  const plMh = isDark ? "#6CB6FF" : "#005cc5";
  const plMl = isDark ? "#96D0FF" : "#032f62";

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Type" content="text/html; charset=utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;
    font-size: ${px(16)}px;
    line-height: 1.6;
    color: ${text};
    background: transparent;
    padding: ${bodyPadding}px;
    -webkit-text-size-adjust: 100%;
    word-wrap: break-word;
  }
  .markdown-body {
    font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif;
    font-size: ${px(16)}px;
    line-height: 1.6;
    color: ${text};
    word-wrap: break-word;
  }
  .markdown-body h1, .markdown-body h2, .markdown-body h3,
  .markdown-body h4, .markdown-body h5, .markdown-body h6 {
    margin-top: 24px; margin-bottom: 16px;
    font-weight: 600; line-height: 1.25; color: ${text};
  }
  .markdown-body h1 { font-size: ${px(26)}px; padding-bottom: 0.3em; border-bottom: 1px solid ${border}; }
  .markdown-body h2 { font-size: ${px(21)}px; padding-bottom: 0.3em; border-bottom: 1px solid ${border}; }
  .markdown-body h3 { font-size: ${px(17)}px; }
  .markdown-body h4 { font-size: ${px(15)}px; }
  .markdown-body h5, .markdown-body h6 { font-size: ${px(13)}px; color: ${textSecondary}; }
  .markdown-body p { margin-top: 0; margin-bottom: 14px; }
  .markdown-body a { color: ${accent}; text-decoration: none; }
  .markdown-body strong { font-weight: 600; }
  .markdown-body em { font-style: italic; }
  .markdown-body del { text-decoration: line-through; color: ${textSecondary}; }
  .markdown-body blockquote {
    padding: 10px 14px; margin: 0 0 14px 0;
    color: ${textSecondary}; border-left: 3px solid ${accent};
    background: ${blockquoteBg}; border-radius: 0 6px 6px 0;
  }
  .markdown-body blockquote p:last-child { margin-bottom: 0; }
  .markdown-body ul, .markdown-body ol { padding-left: 1.5em; margin: 0 0 14px 0; }
  .markdown-body li { margin-top: 4px; }
  .markdown-body li + li { margin-top: 4px; }

  .markdown-body :not(pre) > code {
    font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
    font-size: ${px(12.5)}px;
    background: ${codeBg};
    color: ${plKw};
    padding: 2px 6px;
    border-radius: 4px;
    border: 1px solid ${border};
  }

  .code-block-wrapper {
    margin-bottom: 16px;
    border-radius: 10px;
    border: 1px solid ${border};
    overflow: hidden;
    background: ${codeBg};
  }
  .code-block-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6px 14px;
    background: ${codeHeaderBg};
    border-bottom: 1px solid ${border};
    min-height: 36px;
  }
  .code-block-lang {
    font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
    font-size: ${px(10.5)}px;
    font-weight: 600;
    color: ${textSecondary};
    text-transform: uppercase;
    letter-spacing: 0.08em;
  }
  .copy-btn {
    display: flex; align-items: center; gap: 4px;
    background: none; border: 1px solid ${border}; border-radius: 5px;
    padding: 3px 9px; cursor: pointer;
    font-size: ${px(11)}px; font-family: -apple-system, sans-serif;
    color: ${copyBtnColor};
    transition: color 0.15s, border-color 0.15s;
    outline: none; -webkit-tap-highlight-color: transparent;
  }
  .copy-btn.copied { color: ${copiedColor}; border-color: ${copiedColor}; }

  .mermaid-wrapper {
    margin-bottom: 16px;
    padding: 20px 12px;
    border-radius: 10px;
    border: 1px solid ${border};
    background: ${codeBg};
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    display: flex;
    justify-content: center;
    --pele-bg: transparent;
    --pele-fg: ${text};
    --pele-muted: ${textSecondary};
    --pele-line: ${textSecondary};
    --pele-surface: ${surfaceSecondary};
    --pele-surface-alt: ${codeHeaderBg};
    --pele-border: ${border};
    --pele-accent: ${accent};
    --pele-radius: 6px;
  }
  .mermaid-wrapper svg {
    max-width: 100%;
    height: auto;
  }

  .markdown-body .highlight,
  .markdown-body pre {
    margin: 0;
    padding: 14px 16px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    font-size: ${px(13)}px; line-height: 1.65;
    background: ${codeBg};
    font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
  }
  .markdown-body > pre {
    border-radius: 10px; border: 1px solid ${border}; margin-bottom: 16px;
  }
  .markdown-body .highlight pre,
  .markdown-body pre > pre {
    margin: 0; padding: 0; border: none; background: transparent; border-radius: 0;
  }
  .markdown-body pre code,
  .markdown-body .highlight code {
    background: transparent; padding: 0; border: none;
    border-radius: 0; font-size: ${px(13)}px; color: ${text};
    font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
  }


  .pl-kos, .pl-c1, .pl-c2 { color: ${plE}; }
  .pl-k, .pl-s1 .pl-kos { color: ${plKw}; }
  .pl-c  { color: ${plC}; font-style: italic; }
  .pl-s, .pl-pds { color: ${plS}; }
  .pl-pse .pl-s1 { color: ${plS}; }
  .pl-e, .pl-en, .pl-enm { color: ${plEn}; }
  .pl-ent { color: ${plMs}; }
  .pl-v, .pl-smi { color: ${plV}; }
  .pl-bu  { color: ${plKw}; }
  .pl-mdr { color: ${plE}; font-weight: bold; }
  .pl-mi  { color: ${plKw}; font-style: italic; }
  .pl-mb  { color: ${text}; font-weight: bold; }
  .pl-ms  { color: ${plMs}; }
  .pl-mh  { color: ${plMh}; font-weight: bold; }
  .pl-mi1 { color: ${plMs}; }
  .pl-md  { color: ${plKw}; }
  .pl-ml  { color: ${plMl}; }
  .pl-mq  { color: ${plE}; }
  .pl-sr  { color: ${plMs}; }
  .pl-id, .pl-ii { color: ${plKw}; }

  .markdown-body table {
    border-collapse: collapse; width: 100%; margin: 0 0 16px 0;
    display: block; overflow-x: auto; -webkit-overflow-scrolling: touch;
    border-radius: 6px; border: 1px solid ${border};
  }
  .markdown-body table th, .markdown-body table td {
    padding: 8px 14px; border: 1px solid ${border}; font-size: ${px(13)}px;
  }
  .markdown-body table th { font-weight: 600; background: ${surfaceSecondary}; }
  .markdown-body table tr:nth-child(2n) { background: ${surfaceSecondary}; }
  .markdown-body hr { height: 2px; margin: 24px 0; background: ${border}; border: 0; }
  .markdown-body img { max-width: 100%; height: auto; border-radius: 6px; }
  .markdown-body details { margin-bottom: 14px; }
  .markdown-body details summary { cursor: pointer; font-weight: 600; padding: 6px 0; }
  .markdown-body .task-list-item { list-style: none; margin-left: -1em; }
  .markdown-body .task-list-item input[type="checkbox"] { margin-right: 8px; }
  .markdown-body .anchor { float: left; padding-right: 4px; margin-left: -20px; line-height: 1; color: ${textSecondary}; text-decoration: none; }
  .markdown-body .octicon { display: inline-block; vertical-align: middle; }
</style>
</head>
<body>
<div class="markdown-body">${html}</div>
<script type="application/json" id="pele-svgs">${serializeMermaidSvgs(mermaidSvgs)}</script>
<script>
  var LANG_LABELS = {
    javascript:'JavaScript',typescript:'TypeScript',js:'JavaScript',ts:'TypeScript',
    python:'Python',py:'Python',ruby:'Ruby',go:'Go',rust:'Rust',java:'Java',
    kotlin:'Kotlin',swift:'Swift',c:'C',cpp:'C++',csharp:'C#',cs:'C#',
    css:'CSS',scss:'SCSS',html:'HTML',xml:'XML',json:'JSON',yaml:'YAML',
    yml:'YAML',bash:'Bash',sh:'Shell',shell:'Shell',sql:'SQL',lua:'Lua',
    dart:'Dart',diff:'Diff',ini:'INI',toml:'TOML',makefile:'Makefile',
    markdown:'Markdown',md:'Markdown',plaintext:'Plain Text',text:'Plain Text',
    r:'R',php:'PHP',perl:'Perl',scala:'Scala',elixir:'Elixir',haskell:'Haskell',
    objc:'Objective-C',tf:'Terraform',groovy:'Groovy',powershell:'PowerShell',
  };

  var ICON_COPY = '<svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" style="flex-shrink:0"><path d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"/><path d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/></svg>';
  var ICON_CHECK = '<svg width="11" height="11" viewBox="0 0 16 16" fill="${checkColor}" style="flex-shrink:0"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';

  function extractLang(el) {
    var cls = Array.from(el.classList).find(function(c){ return c.startsWith('highlight-source-'); });
    if (!cls) return '';
    var raw = cls.replace('highlight-source-','').replace(/-/g,'');
    return LANG_LABELS[raw] || LANG_LABELS[cls.replace('highlight-source-','')] || cls.replace('highlight-source-','').toUpperCase();
  }


  function makeCopyBtn(getText) {
    var btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.innerHTML = ICON_COPY + '<span>Copy</span>';
    btn.addEventListener('click', function() {
      var text = getText();
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'copy', text: text }));
      }
      btn.classList.add('copied');
      btn.innerHTML = ICON_CHECK + '<span>Copied!</span>';
      setTimeout(function() {
        btn.classList.remove('copied');
        btn.innerHTML = ICON_COPY + '<span>Copy</span>';
      }, 2000);
    });
    return btn;
  }

  function wrapBlock(hl, lang, getText) {
    var wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrapper';

    var header = document.createElement('div');
    header.className = 'code-block-header';

    var langEl = document.createElement('span');
    langEl.className = 'code-block-lang';
    langEl.textContent = lang;

    header.appendChild(langEl);
    header.appendChild(makeCopyBtn(getText));
    wrapper.appendChild(header);

    hl.parentNode.insertBefore(wrapper, hl);
    wrapper.appendChild(hl);
  }

  function isMermaid(el) {
    return Array.from(el.classList).some(function(c) { return c === 'highlight-source-mermaid'; });
  }

  var PELE_SVGS = {};

  function loadMermaidSvgs() {
    var data = document.getElementById('pele-svgs');
    if (!data) return;
    try {
      PELE_SVGS = JSON.parse(data.textContent || '{}');
    } catch (err) {
      PELE_SVGS = {};
    }
  }

  function mermaidKey(source) {
    return source.replace(/\\r\\n/g, '\\n').trim();
  }

  function renderMermaid(blocks) {
    blocks.forEach(function(item) {
      var svg = PELE_SVGS[mermaidKey(item.source)];
      if (typeof svg !== 'string') {
        var pre = item.el.querySelector('pre') || item.el;
        wrapBlock(item.el, 'Mermaid', function() { return pre.textContent; });
        return;
      }
      var wrapper = document.createElement('div');
      wrapper.className = 'mermaid-wrapper';
      wrapper.innerHTML = svg;
      item.el.parentNode.replaceChild(wrapper, item.el);
    });
  }

  function init() {
    loadMermaidSvgs();
    window.__mermaidBlocks = [];

    var sections = document.querySelectorAll('.markdown-body section[data-type="mermaid"], .markdown-body .render-needs-enrichment[data-type="mermaid"]');
    sections.forEach(function(section) {
      var pre = section.querySelector('pre');
      var src = pre ? pre.textContent : '';
      if (!src) {
        var target = section.querySelector('.js-render-enrichment-target');
        src = target ? target.getAttribute('data-plain') : '';
      }
      if (src) {
        window.__mermaidBlocks.push({ el: section, source: src });
      }
    });

    var highlights = document.querySelectorAll('.markdown-body .highlight[class*="highlight-source"]');

    highlights.forEach(function(hl) {
      if (hl.closest('section[data-type="mermaid"]') || hl.closest('.render-needs-enrichment')) return;

      if (isMermaid(hl)) {
        var pre = hl.querySelector('pre');
        var src = pre ? pre.textContent : '';
        window.__mermaidBlocks.push({ el: hl, source: src });
        return;
      }
      var lang = extractLang(hl);
      var pre = hl.querySelector('pre');
      wrapBlock(hl, lang, function() { return pre ? pre.textContent : hl.textContent; });
    });

    document.querySelectorAll('.markdown-body pre').forEach(function(pre) {
      if (pre.closest('.code-block-wrapper') || pre.closest('.highlight') || pre.closest('section[data-type="mermaid"]') || pre.closest('.render-needs-enrichment')) return;
      var code = pre.querySelector('code');
      var rawLang = (code && (code.className.match(/language-([\\w+-]+)/) || [])[1]) || pre.getAttribute('lang') || '';
      var isMermaidPre = rawLang === 'mermaid';
      if (isMermaidPre) {
        var src = code ? code.textContent : pre.textContent;
        window.__mermaidBlocks.push({ el: pre, source: src });
        return;
      }
      var label = LANG_LABELS[rawLang] || rawLang.toUpperCase();
      wrapBlock(pre, label, function() { return pre.textContent; });
    });

    if (window.__mermaidBlocks.length > 0) {
      renderMermaid(window.__mermaidBlocks);
    }
  }

  function postHeight() {
    if (!window.ReactNativeWebView) return;
    var el = document.querySelector('.markdown-body');
    var height = el
      ? el.offsetHeight + ${bodyPadding * 2}
      : Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'height',
      height: height
    }));
  }

  var heightQueued = false;
  function scheduleHeight() {
    if (heightQueued) return;
    heightQueued = true;
    requestAnimationFrame(function() {
      heightQueued = false;
      postHeight();
    });
  }

  if (window.ResizeObserver) {
    var observer = new ResizeObserver(scheduleHeight);
    observer.observe(document.body);
    var markdownBody = document.querySelector('.markdown-body');
    if (markdownBody) observer.observe(markdownBody);
  }
  window.addEventListener('resize', scheduleHeight);

  document.addEventListener('click', function(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !window.ReactNativeWebView) return;
    e.preventDefault();
    var href = a.getAttribute('href');
    if (href.charAt(0) === '#') {
      var id = href.slice(1);
      try { id = decodeURIComponent(id); } catch (err) {}
      var target = document.getElementById('user-content-' + id) || document.getElementById(id);
      if (!target) return;
      var block = target.closest('.markdown-heading') || target;
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'anchor',
        y: block.getBoundingClientRect().top + window.scrollY
      }));
      return;
    }
    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'link', href: href }));
  });

  document.addEventListener('DOMContentLoaded', function() {
    init();
    postHeight();
    setTimeout(postHeight, 80);
    setTimeout(postHeight, 300);
  });
  window.addEventListener('load', postHeight);
  document.addEventListener('load', postHeight, true);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(postHeight);
</script>
</body>
</html>`;
}
