"""
Port a Cloth UI stylesheet (from ~/Desktop/Fabric Dev) to Fabric Kit, mechanically:
  - every selector is scoped:  .cal__body  →  .cal__body:where(.fui-x, .fui-x *)   (no specificity added)
    (only the element a rule styles is checked: it must be the scope element or
    inside it, so context outside the component, like a row it sits in, still works)
  - every token is prefixed:   var(--text) →  var(--fabric-text)
  - keyframes get a prefix:    @keyframes pop → @keyframes fui-pop (and every use)
  - goo filters:              url(#goo) → url(#fabric-goo), url(#goo-sm) → url(#fabric-goo-sm)
Nothing else changes.
Usage: python3 scripts/scope-css.py [--scope fui-switch] <in.css> [<in2.css> …] > out.css
--scope picks the scope class (default: fui). Each component scopes to its own
class (fui-<slug>) so two components' same-named classes can't collide.
Put the scope classes (`fui fui-<slug>`) on the component's root element, and
on anything its engine appends outside it (to <body>).
"""
import re, sys

TOKENS = re.findall(r'--fabric-([a-z0-9-]+):', open('styles/fabric.css').read())

def tokens(css):
    for n in sorted(TOKENS, key=len, reverse=True):
        css = re.sub(r'var\(--' + n + r'\b', 'var(--fabric-' + n, css)
    return css

def split_blocks(css):
    """top-level (prelude, body) pairs; comments are kept with the following block"""
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0:
            out.append((css[i:], None)); break
        depth, k = 1, j + 1
        while depth and k < n:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        out.append((css[i:j], css[j + 1:k - 1]))
        i = k
    return out

SKIP = (':root', 'html', 'body')
SCOPE = 'fui'

def last_compound(s):
    """index where the selector's last compound (the element it styles) starts"""
    depth, quote, at = 0, None, 0
    for i, c in enumerate(s):
        if quote:
            if c == quote: quote = None
        elif c in '"\'': quote = c
        elif c in '([': depth += 1
        elif c in ')]': depth -= 1
        elif depth == 0 and c in ' >+~': at = i + 1
    return at

def scope_selector(sel):
    """.row:hover .switch::after  →  .row:hover .switch:where(.S, .S *)::after
    (the element it styles must be the scope element or inside it; no specificity added)"""
    lead = sel[:len(sel) - len(sel.lstrip())]
    trail = sel[len(sel.rstrip()):]
    s = sel.strip()
    if not s or s.startswith(SKIP) or (':where(.' + SCOPE + ',') in s:
        return sel
    i = last_compound(s)
    head, last = s[:i], s[i:]
    m = re.search(r'::|:(?:before|after|first-line|first-letter)\b', last)
    cut = m.start() if m else len(last)
    w = ':where(.' + SCOPE + ', .' + SCOPE + ' *)'
    return lead + head + last[:cut] + w + last[cut:] + trail

def scope(css):
    res = []
    for prelude, body in split_blocks(css):
        if body is None:
            res.append(prelude); continue
        # the comment(s) before the selector stay where they are
        m = re.match(r'(\s*(?:/\*.*?\*/\s*)*)(.*)$', prelude, re.S)
        lead, sel = m.group(1), m.group(2)
        st = sel.strip()
        if st.startswith('@keyframes') or st.startswith('@font-face'):
            res.append(prelude + '{' + body + '}')
        elif st.startswith('@'):
            res.append(prelude + '{' + scope(body) + '}')
        else:
            parts = re.split(r',(?![^()]*\))', sel)
            res.append(lead + ','.join(scope_selector(p) for p in parts) + '{' + body + '}')
    return ''.join(res)

def keyframes(css):
    names = re.findall(r'@keyframes\s+([A-Za-z0-9_-]+)', css)
    for n in names:
        css = re.sub(r'(@keyframes\s+)' + re.escape(n) + r'\b', r'\1fui-' + n, css)
        css = re.sub(r'(animation(?:-name)?\s*:[^;]*?)\b' + re.escape(n) + r'\b', r'\1fui-' + n, css)
    return css

if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--scope']:
        SCOPE = args[1]; args = args[2:]
    src = '\n'.join(open(p).read() for p in args)
    src = re.sub(r'url\(#goo(-sm)?\)', lambda m: 'url(#fabric-goo' + (m.group(1) or '') + ')', src)
    sys.stdout.write(keyframes(scope(tokens(src))))
