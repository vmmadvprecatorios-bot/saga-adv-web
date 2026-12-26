# Velocidade, etapa 3 (26/12/2026): cada arquivo do sistema tem a SUA versão (?v=), tirada do conteúdo dele.
# Publicou e o arquivo não mudou: o endereço continua o mesmo e o navegador usa a cópia que já tem.
# Vários arquivos carregam outros só quando precisam, com a versão DELES ("a mesma versão deste arquivo") ou com a do
# saga_ui.js. Por isso a versão de um arquivo conta também o conteúdo de tudo o que é carregado com ela: mudou o
# saga_leitor_docs.js, mudam as versões de quem o chama. Na dúvida, conta a mais (baixa de novo), nunca a menos.
import re, hashlib
NOME = r'(?:saga_[a-z_]+|ponto_calculo|atualizacoes|manual/conteudo)\.(?:js|css)'
_nome = re.compile(r'(?<![\w/])' + NOME)
_fonte = re.compile(r'src\*=\\?["\'](' + NOME + r')')
_tag = re.compile(r'<script\b[^>]*\bsrc="[^"]*"[^>]*>\s*</script>|<link\b[^>]*>', re.I)
_sozinho = re.compile(r'(?m)^\s*//.*$')
_bloco = re.compile(r'(?m)^\s*/\*.*?\*/', re.S)

def _limpo(t):
    # tira só comentário que começa a linha (o do meio fica: conta a mais, nunca a menos)
    return _sozinho.sub('', _bloco.sub('', t))

def ligacoes(arquivos, telas):
    """arquivos = {nome: texto}; telas = {nome: texto}. Devolve {arquivo: o que é carregado com a versão dele}."""
    liga = {n: set() for n in arquivos}
    def olhar(texto, dono):
        fontes = set(_fonte.findall(texto)) & set(arquivos)
        cita = (set(_nome.findall(_fonte.sub('', texto))) & set(arquivos)) - {dono, 'saga_ui.js', 'saga_guard.js'}
        # sem fonte escrita e fora de um arquivo (código dentro da tela): vale a do saga_ui.js
        for f in fontes | ({dono} if dono else {'saga_ui.js'}):
            if f in liga:
                liga[f] |= cita - {f}
    for n, t in arquivos.items():
        if n.endswith('.js'):
            olhar(_limpo(t), n)
    for n, t in telas.items():
        olhar(_limpo(_tag.sub('', re.sub(r'<!--.*?-->', '', t, flags=re.S))), None)
    return liga

def versoes(arquivos, telas):
    liga = ligacoes(arquivos, telas)
    sozinho = {n: hashlib.sha1(t.encode('utf-8')).hexdigest() for n, t in arquivos.items()}
    saida = {}
    for n in arquivos:
        ve, fila = {n}, [n]
        while fila:
            for d in liga[fila.pop()]:
                if d not in ve:
                    ve.add(d); fila.append(d)
        h = hashlib.sha1('|'.join(d + ':' + sozinho[d] for d in sorted(ve)).encode()).hexdigest()
        saida[n] = '%012d' % (int(h, 16) % 10**12)
    return saida
