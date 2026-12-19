#!/usr/bin/env python3
"""/isometric: spec.json -> an isometric low-poly diorama ad: the little world builds itself on a flat colour,
a car pulls up to the shop, a sign pops on the roof, the car drives off (1080x1920, 6 s).

    python3 build.py <spec.json> [--snap 1.2,3.2,5.0]
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'kit'))
import anim  # noqa: E402

DEFAULTS = {'badge': 'CORNER MARKET', 'lines': ['Got a shop', 'for rent?'], 'sign': 'FOR RENT',
            'bg': '#ffc21a', 'top': '#17181b', 'accent': '#ffc21a', 'car': '#ffc21a', 'car2': '#e9ecef'}


def check(spec):
    for k in ('bg', 'top', 'accent', 'car', 'car2'):
        if not re.fullmatch(r'#[0-9a-fA-F]{6}', str(spec[k])):
            sys.exit(f'spec: "{k}" must be a hex colour like "#ffc21a"')
    if not isinstance(spec['lines'], list) or not 1 <= len(spec['lines']) <= 2:
        sys.exit('spec: "lines" takes 1 or 2 lines: a setup and the big punchline')
    if len(spec['lines']) == 1:
        spec['lines'] = ['', spec['lines'][0]]
    if len(spec['lines'][0]) > 18:
        print('note: line 1 over ~18 characters wraps to two lines')
    if len(spec['lines'][1]) > 10:
        print('note: line 2 is the big one; over ~10 characters it wraps. Check with --snap')
    if len(spec['badge'] or '') > 24:
        print('note: the badge holds about 24 characters')
    if len(spec['sign'] or '') > 14:
        print('note: the roof sign shrinks its text past ~14 characters')


if __name__ == '__main__':
    anim.build(HERE / 'template.html', DEFAULTS, duration=lambda s: 6.0, three=True, check=check)
