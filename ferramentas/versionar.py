# Troca o número de versão (?v=AAAAMMDDHHMM) dos arquivos do sistema em todas as telas.
# Lê cada arquivo inteiro ANTES de reescrever (o comando antigo de uma linha apagava as telas).
# Inclui o texto do Manual do SAGA (manual/conteudo.js), para o manual novo não ficar preso na memória do navegador.
import re, glob, time, sys, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
v = time.strftime('%Y%m%d%H%M')

# 25/11/2026 (Dr. Victor, REGRA SUPREMA): "ao trocar de tela, a barra de cima e o menu lateral ficam INTACTOS, nem
# piscam; só o conteúdo troca". Se QUALQUER tela/código/estilo (.html/.js/.css da raiz) mudou desde o último teste que
# passou neste computador, roda antes o teste da troca de tela (ferramentas/teste_troca_de_tela.js, banco simulado).
# Falhou: PARA e nada é gravado. Sem Playwright: aviso grande (rode o teste completo antes de publicar).
# Pular (só em emergência, com o OK do Dr. Victor): python3 ferramentas/versionar.py --sem-teste
import hashlib, json, subprocess
def _hash(f):
    try:
        with open(f, 'rb') as a:
            return hashlib.sha1(a.read()).hexdigest()
    except OSError:
        return ''
_marca = os.path.join('ferramentas', '.teste_troca_de_tela_ok')
try:
    with open(_marca, encoding='utf-8') as a:
        _ok = json.load(a)
except Exception:
    _ok = {}
# 02/12/2026 (Dr. Victor: "o tema pisca depois de cada publicação; isso tem de ser imutável"): o teste passa a rodar
# quando QUALQUER tela (.html), código (.js) ou estilo (.css) da raiz mudou desde o último teste que passou (antes eram só
# saga_guard/saga_ui/saga_tema). O número de versão (?v=) e o atualizacoes.js não contam (mudam a cada publicação).
def _hash_telas():
    h = hashlib.sha1()
    for f in sorted(glob.glob('*.html') + glob.glob('*.js') + glob.glob('*.css')):
        if f == 'atualizacoes.js':
            continue
        with open(f, 'rb') as a:
            dado = a.read()
        h.update(f.encode() + b'\0' + re.sub(rb' data-versao="\d*"', b'', re.sub(rb'([?&]v=)\d{12}', rb'\1', dado)))
    return h.hexdigest()
_telas = _hash_telas()
_mudou = _ok.get('telas') != _telas
if '--sem-teste' in sys.argv:
    print('=' * 78 + '\nATENÇÃO: versão gravada SEM o teste da troca de tela (--sem-teste).\n'
          'Rode antes de publicar: node ferramentas/teste_troca_de_tela.js\n' + '=' * 78)
elif _mudou:
    print('Telas, códigos ou estilos mudaram desde o último teste da troca de tela: rodando o teste rápido...')
    try:
        r = subprocess.run(['node', os.path.join('ferramentas', 'teste_troca_de_tela.js'), '--rapido'])
        cod = r.returncode
        # 02/12: e o teste da janela aberta e a roda do mouse (a roda rola só o que está sob o mouse, dentro da janela)
        if cod == 0:
            r2 = subprocess.run(['node', os.path.join('ferramentas', 'teste_janela_roda.js')])
            cod = r2.returncode
        # 26/12: e o teste do celular (larguras, barra do celular e o iPhone 17 Pro Max como aplicativo, com a barrinha de baixo)
        if cod == 0:
            r3 = subprocess.run(['node', os.path.join('ferramentas', 'teste_celular.js')])
            cod = r3.returncode
    except FileNotFoundError:
        cod = 2
    if cod == 1:
        sys.exit('PARADO: o teste da troca de tela (ou o da roda do mouse com janela aberta, ou o do celular) FALHOU. Nada foi gravado. '
                 'Conserte ou volte atrás antes de publicar (REGRA SUPREMA, 25/11).')
    if cod == 0:
        try:
            with open(_marca, encoding='utf-8') as a:
                _ok = json.load(a)
        except Exception:
            _ok = {}
        _ok['telas'] = _telas
        with open(_marca, 'w', encoding='utf-8') as a:
            json.dump(_ok, a)
    if cod != 0:
        print('=' * 78 + '\nATENÇÃO: o teste da troca de tela NÃO rodou (Node/Playwright ausente?).\n'
              'NÃO publique mudança de tela, código ou estilo sem rodar:\n'
              '    node ferramentas/teste_troca_de_tela.js\n' + '=' * 78)
# 19/11 (Dr. Victor: "aplico e não reflete"): a versão publicada também vai para versao.txt; ao abrir, cada tela
# confere esse arquivo (saga_guard.js, bloco "Versão nova do SAGA") e, se estiver com os arquivos antigos guardados
# pelo navegador, recarrega sozinha (ou avisa "Atualizar agora" se a pessoa já estiver mexendo).
with open('versao.txt', 'w', encoding='utf-8') as a:
    a.write(v + '\n')
print('versão', v)
# 01/12/2026 (Dr. Victor): toda publicação na main acrescenta (ou completa) a entrada do dia em atualizacoes.js.
# Aviso (não trava): se não existe entrada com a data de hoje (Maceió = UTC-3), lembra de escrever os itens.
import datetime
_hoje = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=3)).strftime('%Y-%m-%d')
try:
    with open('atualizacoes.js', encoding='utf-8') as a:
        _at = a.read()
except OSError:
    _at = ''
if "{d:'" + _hoje + "'" not in _at:
    print('=' * 78 + '\nATENÇÃO: atualizacoes.js ainda NÃO tem a entrada de hoje (' + _hoje + ').\n'
          'Acrescente no começo da lista {d:\'' + _hoje + '\',versao:\'' + v + '\',itens:[...]} com o que mudou,\n'
          'em português simples (nada técnico, nada de cliente, nada de trava), e publique junto.\n' + '=' * 78)
else:
    # a versão do dia passa a ser a mais nova gravada
    _novo = re.sub(r"(\{d:'" + _hoje + r"',versao:')\d*(')", lambda m: m.group(1) + v + m.group(2), _at, count=1)
    if _novo != _at and len(_novo) >= len(_at) - 20:
        with open('atualizacoes.js', 'w', encoding='utf-8') as a:
            a.write(_novo)
        print('atualizacoes.js: versão do dia', _hoje, 'atualizada para', v)
# 26/12/2026 (velocidade, etapa 3): cada arquivo tem a SUA versão (?v= tirada do conteúdo, ferramentas/versoes_arquivos.py):
# o que não mudou continua no mesmo endereço e o navegador não baixa de novo. A versão da PUBLICAÇÃO (data e hora) vai no
# versao.txt e no data-versao da linha do saga_guard.js de cada tela (window.SAGA_VERSAO). Fica por ÚLTIMO, depois de o
# atualizacoes.js receber a versão do dia.
sys.dont_write_bytecode = True  # não deixa a pasta __pycache__ no repositório
import versoes_arquivos
def _ler(f):
    with open(f, encoding='utf-8') as a:
        return a.read()
padrao = re.compile(r'((?:src|href)=")(' + versoes_arquivos.NOME + r')(?:\?v=\d+)?(")')
guarda = re.compile(r'(<script\b[^>]*?\bsrc="saga_guard\.js[^"]*")(?: data-versao="\d*")?')
_paginas = {f: _ler(f) for f in sorted(glob.glob('*.html'))}
for f, s in _paginas.items():
    if len(s) < 100:
        sys.exit('PARADO: ' + f + ' está vazio ou quase vazio; confira antes de publicar.')
_arquivos = {f: _ler(f) for f in sorted(glob.glob('*.js') + glob.glob('*.css') + ['manual/conteudo.js']) if re.fullmatch(versoes_arquivos.NOME, f)}
_cada = versoes_arquivos.versoes(_arquivos, _paginas)
_semarq = set()
def _por(m):
    if m.group(2) not in _cada:
        _semarq.add(m.group(2))
    return m.group(1) + m.group(2) + '?v=' + _cada.get(m.group(2), v) + m.group(3)
_mudaram = set()
for f, s in _paginas.items():
    novo = guarda.sub(lambda m: m.group(1) + ' data-versao="' + v + '"', padrao.sub(_por, s))
    if len(novo) < len(s) - 50:
        sys.exit('PARADO: ' + f + ' encolheu; nada foi gravado neste arquivo.')
    _mudaram |= {n for n, x in re.findall(r'"(' + versoes_arquivos.NOME + r')\?v=(\d+)"', novo) if n + '?v=' + x not in s}
    with open(f, 'w', encoding='utf-8') as a:
        a.write(novo)
if _semarq:
    print('ATENÇÃO: tela pede arquivo que não existe:', ', '.join(sorted(_semarq)))
print('arquivos com versão nova (o resto o navegador não baixa de novo):', ', '.join(sorted(_mudaram)) or 'nenhum')
