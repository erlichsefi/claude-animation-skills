#!/usr/bin/env python3
"""/cartoon-sitcom: spec.json -> an illustrated sitcom reel: white round-headed cartoon people in a bright flat-shaded room,
a title on top and bold word-by-word captions with one highlighted word (1080x1920, length follows the dialogue).

    python3 build.py <spec.json> [--snap 1.2,3.4]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'kit'))
import anim  # noqa: E402

ROOMS = ('home', 'office', 'kitchen')
PALETTES = ('grape', 'mint', 'peach', 'ocean', 'night')
FACES = ('calm', 'happy', 'angry', 'sad', 'shock', 'smug', 'tired', 'worried', 'yell')
POSES = ('down', 'hips', 'point', 'shrug', 'wave', 'explain', 'crossed', 'facepalm', 'think', 'fists', 'phone', 'cheer', 'coffee')
HAIR = ('buns', 'bun', 'bob', 'long', 'ponytail', 'short', 'spiky', 'cap', 'bald', 'none')
WEAR = ('dress', 'tee', 'hoodie', 'suit')
SPOTS = {'home': ('sofa', 'left', 'right', 'center', 'back', 'door'),
         'office': ('desk', 'left', 'right', 'center', 'back', 'door'),
         'kitchen': ('left', 'right', 'center', 'back', 'fridge', 'table')}

DEFAULTS = {
    'title': 'When mom finds the empty cookie jar',
    'room': 'home', 'palette': 'grape', 'highlight': None,
    'cast': [
        {'name': 'Mom', 'hair': 'bob', 'wear': 'dress', 'outfit': '#1d6f78', 'at': 'left', 'face': 'angry', 'pose': 'hips'},
        {'name': 'Kid', 'hair': 'ponytail', 'size': 'kid', 'wear': 'tee', 'outfit': '#ffc83d', 'pants': '#3a4a8c', 'at': 'right'},
        {'name': 'Dad', 'hair': 'bald', 'glasses': True, 'wear': 'hoodie', 'outfit': '#4f8a5b', 'at': 'sofa', 'pose': 'phone'},
    ],
    'beats': [
        {'who': 'Mom', 'say': 'Who ate the *last* cookie?', 'react': {'Kid': 'worried'}},
        {'who': 'Kid', 'say': 'It was *already* gone', 'face': 'worried', 'pose': 'shrug'},
        {'who': 'Mom', 'say': 'Then why are *you* covered in crumbs?', 'face': 'yell', 'pose': 'point', 'shot': 'close'},
        {'who': 'Dad', 'say': 'Technically I ate *three*', 'face': 'smug', 'pose': 'down',
         'react': {'Mom': {'face': 'shock', 'pose': 'down'}, 'Kid': {'face': 'happy', 'pose': 'cheer'}}, 'shot': 'wide'},
    ],
}


def words(text):
    return len(str(text).split())


def length(spec):
    t = .35
    for b in spec['beats']:
        t += float(b.get('dur') or max(1.1, .55 + words(b.get('say', '')) * .3)) + float(b.get('pause', 0))
    return t + .5


def check(spec):
    if spec['room'] not in ROOMS:
        sys.exit(f'spec: "room" is one of {", ".join(ROOMS)}')
    if spec['palette'] not in PALETTES:
        sys.exit(f'spec: "palette" is one of {", ".join(PALETTES)}')
    cast = spec['cast']
    if not isinstance(cast, list) or not 1 <= len(cast) <= 4:
        sys.exit('spec: "cast" takes 1 to 4 people')
    names = [str(c.get('name', i)).lower() for i, c in enumerate(cast)]
    for c in cast:
        if c.get('hair', 'none') not in HAIR:
            sys.exit(f'spec: hair is one of {", ".join(HAIR)}')
        if c.get('wear', 'dress') not in WEAR:
            sys.exit(f'spec: wear is one of {", ".join(WEAR)}')
        at = c.get('at')
        if isinstance(at, str) and at not in SPOTS[spec['room']]:
            sys.exit(f'spec: in the {spec["room"]}, "at" is one of {", ".join(SPOTS[spec["room"]])} or [x, z] in metres')
    if not spec['beats']:
        sys.exit('spec: "beats" needs at least one line')
    for b in spec['beats']:
        who = b.get('who')
        if who is not None and str(who).lower() not in names and not (isinstance(who, int) and who < len(cast)):
            sys.exit(f'spec: beat speaker "{who}" is not in the cast')
        for k, allowed in (('face', FACES), ('pose', POSES)):
            if b.get(k) and b[k] not in allowed:
                sys.exit(f'spec: {k} "{b[k]}" is not one of {", ".join(allowed)}')
        for n, v in (b.get('react') or {}).items():
            if str(n).lower() not in names:
                sys.exit(f'spec: react names "{n}", who is not in the cast')
            if isinstance(v, str) and v not in FACES + POSES:
                sys.exit(f'spec: react "{v}" is not a face or a pose')
        say = b.get('say', '')
        if say and max(len(w.strip('*')) for w in say.split()) > 13:
            print(f'note: a word in "{say}" is long; it may not fit the caption line')
    if len(spec.get('title') or '') > 70:
        print('note: the title is over ~70 characters and may take four lines')


if __name__ == '__main__':
    anim.build(HERE / 'template.html', DEFAULTS, duration=length, check=check)
