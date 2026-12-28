import pathlib, shutil
s = pathlib.Path('isla-bnis.html').read_text()
assert not s.lstrip().lower().startswith('<!doctype')
i = s.index('<script')
inject = "<script>window.ISLA_API='/api';</script>\n"
body = s[:i] + inject + s[i:]
head = ('<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<meta name="theme-color" content="#4fb8ff">\n'
        '<style>html{color-scheme:light}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>\n')
out = head + body.rstrip() + '\n</body>\n</html>\n'
pathlib.Path('backend/index.html').write_text(out, encoding='utf-8')
print('host index', len(out))
