"""Port a Cloth UI stylesheet to a Fabric Kit CSS module: --token → --fabric-token."""
import re, sys
names = re.findall(r'--fabric-([a-z0-9-]+):', open('styles/fabric.css').read())
def port(css):
    for n in sorted(names, key=len, reverse=True):
        css = re.sub(r'var\(--' + n + r'\b', 'var(--fabric-' + n, css)
    return css
if __name__ == "__main__":
    src, dst = sys.argv[1], sys.argv[2]
    open(dst, 'w').write(port(open(src).read()))
