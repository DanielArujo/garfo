"""Junta as telas em um único HTML, para experimentar no navegador sem instalar.
Uso: python3 ferramentas/previa.py saida.html"""
import pathlib, re, sys
www = pathlib.Path(__file__).resolve().parent.parent / 'app/src/main/assets/www'
js = []
for nome in ['medidas', 'dados', 'recomenda', 'avatar', 'ilustra', 'nativo', 'app']:
    t = (www / f'js/{nome}.js').read_text(encoding='utf-8')
    t = re.sub(r'^import .*?;\n', '', t, flags=re.M)
    t = re.sub(r'^export ', '', t, flags=re.M)
    # cada arquivo vira um bloco; só o que era "export" fica visível para os outros
    nomes = re.findall(r'^export (?:async )?(?:function|const) (\w+)', (www / f'js/{nome}.js').read_text(encoding='utf-8'), flags=re.M)
    js.append(f'const {{{", ".join(nomes)}}} = (() => {{\n{t}\nreturn {{{", ".join(nomes)}}};\n}})();' if nomes else f'(() => {{\n{t}\n}})();')
css = re.sub(r'@font-face\{.*?\}\n', '', (www / 'css/app.css').read_text(encoding='utf-8'))
codigo = '\n'.join(js).replace('</script', '<\\/script')
pathlib.Path(sys.argv[1]).write_text(f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Garfo, prévia do app</title>
<meta name="claude:search" content="Prévia de um app de celular que recomenda cortes de cabelo. A pessoa responde perguntas sobre rotina e tipo de fio, usa uma foto ou escolhe o formato do rosto, vê os cortes simulados em um desenho com as proporções dela e lê por que cada corte combina. Visual lilás e laranja com um pente garfo mascote.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&amp;display=swap">
<style>
{css}</style>
</head>
<body>
<main id="app"></main>
<div id="aviso" role="status" aria-live="polite"></div>
<script>
{codigo}
</script>
</body>
</html>
''', encoding='utf-8')
