import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import {
  foldEffect,
  foldGutter,
  bracketMatching,
  HighlightStyle,
  syntaxHighlighting,
} from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { json, jsonLanguage } from '@codemirror/lang-json';

const dialog = document.querySelector('dialog')!;
const el = (id: string) => document.getElementById(id)!;
const stage = el('stage');
const workspace = dialog.querySelector('.workspace')!;
const examples = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('[data-example]')
);
const base = import.meta.env.BASE_URL;
let editor: EditorView | undefined;
let current = '';
let original = '';
let thumbnail = '';
let timeout: number;
let feedbackTimer: number;

function status(message = '', error = false) {
  el('status').classList.toggle('error', error);
  el('status').textContent = message;
}
function feedback(message: string) {
  el('feedback').textContent = message;
  clearTimeout(feedbackTimer);
  feedbackTimer = window.setTimeout(
    () => (el('feedback').textContent = ''),
    2500
  );
}
function getCode() {
  return editor?.state.doc.toString() ?? '';
}
// Scale the entire viewport so WebGL layout and pointer coordinates stay in sync.
function fitFrame() {
  const frame = stage.querySelector('iframe');
  if (!frame?.style.width) return;
  const scale = Math.min(
    1,
    stage.clientWidth / frame.offsetWidth,
    stage.clientHeight / frame.offsetHeight
  );
  frame.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
}
new ResizeObserver(fitFrame).observe(stage);

const presets = document.querySelectorAll<HTMLButtonElement>('#spans button');

// Locate one array in the user's source without reformatting unrelated edits.
function findArray(code: string, ...path: string[]) {
  const root = jsonLanguage.parser.parse(code).topNode.firstChild;
  function property(object: typeof root, name: string) {
    return (
      object?.getChildren('Property').find((entry) => {
        const key = entry.firstChild!;
        return code.slice(key.from, key.to) === JSON.stringify(name);
      })?.lastChild ?? null
    );
  }
  let node = property(root, 'tracks')?.getChild('Object') ?? null;
  for (const name of path) node = property(node, name);
  return node?.name === 'Array' ? node : null;
}

function showInterval() {
  if (!editor) return;
  const values = findArray(getCode(), 'data', 'values');
  const range = findArray(getCode(), 'x', 'domain', 'interval');
  if (range && values)
    editor.dispatch({
      selection: { anchor: range.from },
      effects: foldEffect.of({ from: values.from + 1, to: values.to - 1 }),
    });
}

presets.forEach(
  (button) =>
    (button.onclick = () => {
      if (!editor || current !== 'sunspots') return;
      const code = getCode();
      try {
        JSON.parse(code);
      } catch {
        run();
        return;
      }
      const range = findArray(code, 'x', 'domain', 'interval');
      if (!range) {
        status(
          'Restore tracks[0].x.domain.interval or press Reset to use the presets.',
          true
        );
        return;
      }
      const { start, end } = button.dataset;
      editor.dispatch({
        changes: {
          from: range.from,
          to: range.to,
          insert: '["' + start + '", "' + end + '"]',
        },
        selection: { anchor: range.from },
        effects: EditorView.scrollIntoView(range.from, { y: 'center' }),
      });
      run();
    })
);

function run() {
  if (!editor) return;
  let spec: Record<string, unknown>;
  try {
    spec = JSON.parse(getCode());
    if (!spec || !(Array.isArray(spec.tracks) || Array.isArray(spec.views))) {
      throw new Error('Provide a specification with a tracks or views array.');
    }
  } catch (error) {
    status(String(error), true);
    return;
  }
  if (current === 'sunspots') {
    const interval = (
      spec.tracks as { x?: { domain?: { interval?: string[] } } }[]
    )?.[0]?.x?.domain?.interval;
    presets.forEach((button) =>
      button.setAttribute(
        'aria-pressed',
        String(
          interval?.[0] === button.dataset.start &&
            interval?.[1] === button.dataset.end
        )
      )
    );
  }
  clearTimeout(timeout);
  const showOriginal = getCode() === original;
  status(
    showOriginal
      ? 'Preview · Loading interactive visualization…'
      : 'Rendering your changes…'
  );
  // A fresh frame releases the previous WebGL canvas and its event handlers.
  const frame = document.createElement('iframe');
  frame.title = el('example-title').textContent || 'Visualization';
  frame.src = base + 'render/';
  frame.addEventListener(
    'load',
    () => {
      frame.contentWindow?.postMessage({ spec }, location.origin);
    },
    { once: true }
  );
  stage.replaceChildren(frame);
  if (showOriginal) {
    const preview = new Image();
    preview.alt = 'Static preview of the original example';
    preview.src = thumbnail;
    stage.prepend(preview);
  }
  timeout = window.setTimeout(
    () =>
      status(
        'Still loading the interactive chart. Large datasets can take a minute.'
      ),
    15000
  );
}
window.addEventListener('message', (event) => {
  const frame = stage.querySelector('iframe');
  if (
    !frame ||
    event.origin !== location.origin ||
    event.source !== frame.contentWindow
  )
    return;
  if (event.data?.type === 'chart-ready') {
    frame.style.width = event.data.width + 'px';
    frame.style.height = event.data.height + 'px';
    fitFrame();
    stage.querySelector('img')?.remove();
    frame.style.visibility = 'visible';
    clearTimeout(timeout);
    status();
    return;
  }
  if (event.data?.type !== 'chart-status') return;
  clearTimeout(timeout);
  const prefix = stage.querySelector('img') ? 'Static preview only. ' : '';
  status(prefix + event.data.message, event.data.error);
});

function reset() {
  editor?.destroy();
  editor = new EditorView({
    parent: el('code'),
    doc: original,
    extensions: [
      json(),
      ...(current === 'sunspots' ? [foldGutter()] : []),
      history(),
      bracketMatching(),
      lineNumbers(),
      highlightActiveLine(),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        'aria-label': 'Edit JSON specification',
      }),
      keymap.of([
        {
          key: 'Escape',
          run: () => {
            close();
            return true;
          },
        },
        {
          key: 'Mod-Enter',
          run: () => {
            run();
            return true;
          },
        },
        ...defaultKeymap,
        ...historyKeymap,
      ]),
      syntaxHighlighting(
        HighlightStyle.define([
          { tag: tags.propertyName, color: '#005c99' },
          { tag: tags.string, color: '#127357' },
          { tag: [tags.bool, tags.number, tags.null], color: '#a3371b' },
        ])
      ),
    ],
  });
  if (current === 'sunspots') showInterval();
  run();
}
function expand(wide: boolean) {
  workspace.classList.toggle('wide', wide);
  el('expand').textContent = wide ? 'Show editor' : 'Hide editor';
  el('expand').setAttribute('aria-pressed', String(wide));
  editor?.requestMeasure();
}

async function route() {
  const link = examples.find((a) => a.hash === location.hash);
  if (!link) {
    dialog.close();
    return;
  }
  const id = link.dataset.example!;
  current = id;
  el('spans').hidden = el('sunspot-credit').hidden = id !== 'sunspots';
  thumbnail = link.querySelector('img')!.src;
  el('example-title').textContent = link.dataset.title!;
  expand(false);
  if (!dialog.open) dialog.showModal();
  status('Loading example…');
  stage.replaceChildren();
  editor?.destroy();
  editor = undefined;
  try {
    const response = await fetch(base + 'specs/' + id + '.json');
    if (!response.ok) throw new Error(response.statusText);
    const source = await response.text();
    if (id !== current) return;
    original =
      id === 'sunspots'
        ? source.trim()
        : JSON.stringify(
            JSON.parse(source, (key, value) => {
              // Keep downloaded specs portable when the site is under a Pages subpath.
              if (key === 'url' && typeof value === 'string' && value.startsWith('../data/')) {
                return new URL(value, response.url).href;
              }
              return value;
            }),
            null,
            2
          );
    reset();
  } catch {
    if (id === current)
      status('Could not load this example. Close it and try again.', true);
  }
}
function close() {
  if (window.history.state?.gallery) window.history.back();
  else {
    window.history.replaceState(null, '', location.pathname + location.search);
    dialog.close();
  }
}

for (const link of examples) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    window.history.pushState({ gallery: true }, '', link.hash);
    route();
  });
}
dialog.querySelector('.close')!.addEventListener('click', close);
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});
dialog.addEventListener('close', () => {
  current = '';
  clearTimeout(timeout);
  stage.replaceChildren();
  editor?.destroy();
  editor = undefined;
  feedback('');
});
el('expand').onclick = () => expand(!workspace.classList.contains('wide'));
el('run').onclick = run;
el('reset').onclick = () => {
  if (editor) reset();
};
el('copy').onclick = async () => {
  if (!editor) return;
  try {
    await navigator.clipboard.writeText(getCode());
    feedback('Copied');
  } catch {
    editor.dispatch({
      selection: { anchor: 0, head: editor.state.doc.length },
    });
    editor.focus();
    feedback('Press Ctrl/Cmd + C');
  }
};
el('download').onclick = () => {
  if (!editor) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([getCode()], { type: 'application/json' })
  );
  link.download = current + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
window.addEventListener('popstate', route);
route();
