"""The proof numbers on the HQ Studio page (rate card and media kit). All of them live in proof_numbers.json, nowhere else.

Weekly update, from the PC or from a cloud copy of this repo:
  python tools/proof_numbers.py --followers 210529 --views 5410201 --date 2026-12-27 --push
Followers and views: Instagram insights of @biohackinghq_, last 30 days. Both are rounded down.
The panel "Our page in numbers" (id="numbers" in index.html) is a dated snapshot with its own period, this script leaves it alone.
One post: --post DGV-PIPonJK=3200000 (can be repeated). Without numbers it only writes the saved ones into the page.
"""
import argparse, datetime, json, pathlib, re, subprocess
HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parent
DATA = HERE / 'proof_numbers.json'
PAGES = [REPO / 'index.html', REPO.parent / 'pub/root/index.html']  # the second one exists only on the PC

def short(n):
    return f'{n // 100000 / 10:g}M' if n >= 1000000 else f'{n // 1000}K'

def stamp(html, d=None):
    d = d or json.loads(DATA.read_text(encoding='utf-8'))
    for k in ('followers', 'views', 'date'):
        html, n = re.subn(rf'(<!--n:{k}-->).*?(<!--/n-->)', lambda m: m[1] + d[k] + m[2], html)
        if not n: raise SystemExit(f'No place for "{k}" found in the page, nothing changed')
    for code, v in d['posts'].items():
        html, n = re.subn(rf'(instagram\.com/(?:p|reel)/{re.escape(code)}/"(?:(?!</a>).)*?<b>)[^<]*( views</b>)', lambda m: m[1] + v + m[2], html)
        if not n: print('Post not on the page:', code)
    return html

def git(*a):
    subprocess.run(['git', '-C', str(REPO), *a], check=True)

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--followers', type=int); p.add_argument('--views', type=int)
    p.add_argument('--date'); p.add_argument('--post', action='append', default=[]); p.add_argument('--push', action='store_true')
    a = p.parse_args()
    if a.views and not a.date: p.error('--views needs --date, the last day of the 30 days')
    if a.push: git('pull', '-q', '--rebase', '--autostash')
    d = json.loads(DATA.read_text(encoding='utf-8'))
    if a.followers: d['followers'] = f'{a.followers // 1000 * 1000:,}'
    if a.views: d['views'] = f'{a.views // 10000 / 100:g} million'
    if a.date:
        t = datetime.date.fromisoformat(a.date); d['date'] = f'{t.day} {t:%B %Y}'
    for x in a.post:
        code, n = x.rsplit('=', 1); d['posts'][code] = short(int(n))
    pages = [(f, stamp(f.read_bytes().decode('utf-8'), d)) for f in PAGES if f.exists()]
    DATA.write_bytes((json.dumps(d, indent=1, ensure_ascii=False) + '\n').encode('utf-8'))
    for f, h in pages: f.write_bytes(h.encode('utf-8'))
    print(d['followers'], 'followers,', d['views'], 'views in the 30 days to', d['date'])
    if a.push:
        git('add', 'index.html', 'tools/proof_numbers.json')
        if subprocess.run(['git', '-C', str(REPO), 'diff', '--cached', '--quiet']).returncode:
            git('commit', '-q', '-m', 'HQ Studio: weekly proof numbers'); git('push', '-q'); print('Published')
        else: print('Nothing new')
