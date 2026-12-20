// Runs in Chromium. Gradient stops are tested as conservative extremes of the
// paint, so the result does not depend on where a line wraps over the gradient.
export function auditPaint() {
  const colorPattern = /rgba?\([^)]*\)|#[\da-f]{6}\b/gi;
  const parse = color => {
    if (color.startsWith('#')) return [...color.slice(1).matchAll(/../g)].map(([c]) => parseInt(c, 16)).concat(1);
    if (color === 'transparent') return [0, 0, 0, 0];
    return /^rgba?\(/.test(color) ? (color.match(/[\d.]+/g) ?? []).map(Number) : null;
  };
  const over = (top, bottom) => {
    const alpha = top[3] ?? 1;
    return bottom.map((c, i) => top[i] * alpha + c * (1 - alpha));
  };
  const lum = color => color.map(c => c / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
    .reduce((sum, c, i) => sum + c * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  const label = el => `${el.localName}${el.id ? `#${el.id}` : ''} ${(el.getAttribute('class') ?? '').slice(0, 65)}`.trim();
  const visible = el => !el.closest('.sr-only, [hidden]') && el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const styles = new Map();
  const style = el => {
    if (!styles.has(el)) styles.set(el, getComputedStyle(el));
    return styles.get(el);
  };
  const cache = new Map();
  const stops = value => (value.match(colorPattern) ?? []).map(parse);
  const variants = (layers, colors) => colors.length ? layers.flatMap(bg => [bg, ...colors.map(c => over(c, bg))]) : layers;
  function backgrounds(el) {
    if (!el) return [[255, 255, 255]];
    if (!cache.has(el)) {
      const css = style(el);
      let layers = backgrounds(el.parentElement).map(bg => over(parse(css.backgroundColor), bg));
      if (el instanceof SVGElement && el.matches('svg, .node')) {
        const rect = el.querySelector(':scope > rect');
        if (rect) layers = layers.map(bg => over(parse(style(rect).fill), bg));
      }
      layers = variants(layers, stops(css.backgroundImage));
      const before = getComputedStyle(el, '::before');
      if (before.content !== 'none' && Number(before.opacity) > 0 && before.zIndex === '-1') {
        layers = variants(layers, stops(before.backgroundImage).map(c => [...c.slice(0, 3), (c[3] ?? 1) * Number(before.opacity)]));
      }
      cache.set(el, layers);
    }
    return cache.get(el);
  }
  const findings = { text: [], edge: [], radius: [], amber: [] };
  const minima = { text: null, edge: null };
  function check(kind, el, fg, bgs, threshold, detail) {
    if (!fg) throw new Error(`Unrecognized ${kind} paint on ${label(el)}: ${detail}`);
    for (const bg of bgs) {
      const value = ratio(over(fg, bg), bg);
      const item = { node: label(el), detail, fg, bg: bg.map(c => +c.toFixed(2)), value };
      if (!minima[kind] || value < minima[kind].value) minima[kind] = item;
      if (value < threshold) findings[kind].push({ ...item, threshold });
    }
  }
  function text(el, css, detail) {
    const weight = Number(css.fontWeight);
    const threshold = parseFloat(css.fontSize) >= (weight >= 700 ? 18.667 : 24) ? 3 : 4.5;
    const ink = parse(el instanceof SVGElement ? css.fill : css.color);
    check('text', el, ink && [...ink.slice(0, 3), (ink[3] ?? 1) * Number(css.opacity)], backgrounds(el), threshold, detail);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.textContent.trim() && visible(node.parentElement)) text(node.parentElement, style(node.parentElement), node.textContent.trim().slice(0, 45));
  }
  function amber([r, g, b, a = 1]) {
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (a === 0 || spread < 12 || r < g || g <= b) return false;
    const hue = 60 * (g - b) / spread;
    // Include orange near 28 degrees without classifying the status tokens
    // as amber: fail is red-orange below this window, and pass is green.
    return hue >= 26 && hue <= 60;
  }
  const borderSides = ['Top', 'Right', 'Bottom', 'Left'];
  function inspectAmber(el, css, pseudo = '') {
    if (el.closest('[data-human-approval]')) return;
    const paints = {
      color: css.color,
      background: css.backgroundColor,
      gradient: css.backgroundImage,
      'box-shadow': css.boxShadow,
    };
    // These properties default to currentColor, already checked above.
    for (const prop of ['outline-color', 'text-decoration-color', 'caret-color']) {
      const value = css.getPropertyValue(prop);
      if (value !== css.color) paints[prop] = value;
    }
    for (const side of borderSides) if (parseFloat(css[`border${side}Width`])) paints[`border${side}`] = css[`border${side}Color`];
    if (el instanceof SVGElement) Object.assign(paints, { fill: css.fill, stroke: css.stroke });
    for (const [prop, value] of Object.entries(paints)) {
      if (stops(value).some(amber)) findings.amber.push(`${label(el)}${pseudo}: ${prop} ${value}`);
    }
  }
  const cornerRadii = ['0px', '8px', '14px', '22px', '999px'];
  function inspectRadius(el, css, pseudo = '') {
    const target = `${label(el)}${pseudo}`;
    for (const corner of ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight']) {
      const radius = css[`border${corner}Radius`];
      if (!cornerRadii.includes(radius)) findings.radius.push(`${target} ${corner}: ${radius}`);
    }
    const clipRadii = css.clipPath.match(/\binset\((?:[^()]|\([^()]*\))*?\sround\s+((?:[^()]|\([^()]*\))+)\)/)?.[1];
    if (clipRadii?.split(/[\s/]+/).filter(Boolean).some(radius => !cornerRadii.includes(radius))) {
      findings.radius.push(`${target} clip-path: ${css.clipPath}`);
    }
  }
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue;
    const css = style(el);
    inspectAmber(el, css);
    for (const pseudo of ['::before', '::after', '::marker']) {
      const paint = getComputedStyle(el, pseudo);
      if (pseudo === '::marker' ? css.display === 'list-item' : !['none', 'normal'].includes(paint.content)) {
        inspectAmber(el, paint, pseudo);
        if (pseudo !== '::marker' && paint.display !== 'none' && paint.visibility === 'visible' && Number(paint.opacity) > 0) {
          inspectRadius(el, paint, pseudo);
        }
      }
    }
    if (el.matches('input:not([type=range], [type=radio]), textarea, select')) {
      if (el.value) text(el, css, 'control value');
      else if (el.placeholder) text(el, getComputedStyle(el, '::placeholder'), 'placeholder');
    }
    if (el.matches('.journal-input, .demo-cards button, .home-outline:not(.demo-approve), .pipeline-options input:not(:checked) + span, .case-tabs button[aria-selected=false], .proof-toggle button[aria-pressed=false], body:has(#ledger-filter) :is(button:not([aria-pressed=true]), input)')) {
      for (const side of borderSides) {
        const edge = parse(css[`border${side}Color`]);
        check('edge', el, edge, [...backgrounds(el), ...backgrounds(el.parentElement)], 3, `${side} border against fill and surrounding surface`);
      }
    }
    // Zero is a square corner. The radio indicator, which is not a
    // container or a button, and the platform-native range UI are untouched.
    inspectRadius(el, css);
    if (el instanceof SVGRectElement) {
      const isNode = el.matches('.node rect');
      const allowed = isNode ? ['8px', '14px', '22px'] : ['auto', ...cornerRadii];
      if (!allowed.includes(css.rx)) findings.radius.push(`${label(el)} rx: ${css.rx}`);
      if (css.ry !== 'auto' && !allowed.includes(css.ry)) findings.radius.push(`${label(el)} ry: ${css.ry}`);
    }
  }
  return { findings: Object.fromEntries(Object.entries(findings).map(([key, values]) => [key, [...new Set(values.map(v => JSON.stringify(v)))].map(v => JSON.parse(v))])), minima };
}
