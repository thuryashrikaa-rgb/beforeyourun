from pathlib import Path
page = Path('index.html').read_text()
page = page.replace('<link rel="stylesheet" href="style.css">', '<style>'+Path('style.css').read_text()+'</style>')
for script in ['engine.js','app.js']:
    page = page.replace(f'<script src="{script}"></script>', '<script>'+Path(script).read_text()+'</script>')
Path('BeforeYouRun.html').write_text(page)
