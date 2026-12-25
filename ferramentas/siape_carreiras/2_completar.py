"""Baixa cada mês do SIAPE (Portal da Transparência), guarda SÓ as linhas do alcance novo
(carreiras de maior salário no Brasil + alcance antigo de AL/INSS/PF/PRF/UFAL/IFAL/Receita) em parquet local.
Nada vai para o banco aqui. Arquivos baixados são apagados depois de lidos."""
import duckdb, os, sys, subprocess, shutil, time, urllib.request, zipfile, glob
import os
BASE=os.environ['SIAPE_PASTA']  # pasta de trabalho fora do repositório
URL='https://dadosabertos-download.cgu.gov.br/PortalDaTransparencia/saida/servidores/{m}_{t}_SIAPE.zip'
TIPO={'S':'Servidores','A':'Aposentados','P':'Pensionistas'}
ELITE=r"POL(ICIA)? FED|POL FED|DELEGADO DE POL|PERITO CRIMINAL FED|PAPILOSCOP|POLICIAL RODOVIARIO|AUDITOR.FISCAL|ANALISTA TRIBUTARIO|TECNICO DO TESOURO|FISCAL FEDERAL AGROPEC|FINANCAS E CONTROLE|PLANEJAMENTO E ORCAMENTO|GESTAO GOVERNAMENTAL|PLANEJAMENTO E PESQUISA|COMERCIO EXTERIOR|MERC DE CAPITAIS|TECNICO DA SUSEP|PROCURADOR|ADVOGADO DA UNIAO|ASSISTENTE JURIDICO|^MEDICO|PERITO MEDICO|PROFESSOR|^ESP(ECIALI)?\.? ?(EM )?REG|ESP REG|RECURSOS MINERAIS|INFRA-ESTRUT|PESQUISADOR|TECNOLOGISTA|^PESQ |MINISTRO DE (PRIMEIRA|SEGUNDA)|CONSELHEIRO|SECRETARIO DE EMBAIXADA|OFICIAL DE CHANCELARIA"
ORGS="('20115','26231','26402','30802','57202')"
def meses(de,ate):
    a,m=divmod(de,100)
    while a*100+m<=ate:
        yield a*100+m; m+=1
        if m>12: a,m=a+1,1
def baixar(url,dest):
    for t in range(4):
        try:
            with urllib.request.urlopen(url,timeout=900) as r, open(dest,'wb') as f: shutil.copyfileobj(r,f,1<<20)
            return True
        except Exception as e:
            if '404' in str(e): return False
            time.sleep(20*(t+1))
    raise RuntimeError('falha ao baixar '+url)
def col(cols,*nomes):
    for n in nomes:
        if n in cols: return '"'+n+'"'
    return "''"
def um(m,l):
    out=f'{BASE}/pq/{l}_{m}_ext.parquet'
    if os.path.exists(out): return 'ja'
    tmp=f'{BASE}/dl/y_{l}_{m}'; os.makedirs(tmp,exist_ok=True)
    z=f'{tmp}/a.zip'
    if not baixar(URL.format(m=m,t=TIPO[l]),z): shutil.rmtree(tmp); return 'sem arquivo'
    zf=zipfile.ZipFile(z); nomes=zf.namelist()
    cad=[n for n in nomes if n.endswith('_Cadastro.csv')][0]; rem=[n for n in nomes if n.endswith('_Remuneracao.csv')]
    zf.extract(cad,tmp); 
    if rem: zf.extract(rem[0],tmp)
    os.remove(z)
    c=duckdb.connect(); c.sql("set threads=2; set memory_limit='2500MB'")
    for f in [cad]+rem[:1]:
        p=f'{tmp}/{f}'
        subprocess.run(f"iconv -f CP1252 -t UTF-8 -c '{p}' > '{p}.u' && mv '{p}.u' '{p}'",shell=True,check=True)
    rc=lambda f: f"read_csv('{tmp}/{f}',delim=';',quote='\"',escape='\"',encoding='utf-8',all_varchar=true,header=true,ignore_errors=true,strict_mode=false)"
    cols=[r[0] for r in c.sql(f"describe select * from {rc(cad)}").fetchall()]
    cargo=col(cols,'DESCRICAO_CARGO_INSTITUIDOR_PENSAO') if l=='P' else col(cols,'DESCRICAO_CARGO')
    org=" or ".join(f"{x} in {ORGS}" for x in [col(cols,'COD_ORG_LOTACAO'),col(cols,'COD_ORG_EXERCICIO'),col(cols,'COD_ORG_LOTACAO_INSTITUIDOR_PENSAO')])
    orgn=" || ' ' || ".join(f"coalesce({x},'')" for x in [col(cols,'ORG_LOTACAO'),col(cols,'ORG_EXERCICIO'),col(cols,'ORG_LOTACAO_INSTITUIDOR_PENSAO'),col(cols,'UORG_LOTACAO'),col(cols,'UORG_EXERCICIO')])
    uf=col(cols,'UF_EXERCICIO')
    c.sql(f"""create table k as select *, regexp_matches(upper(coalesce({cargo},'')),'{ELITE}') as elite,
      ({org} or {uf}='AL' or upper({orgn}) like '%ALAGOAS%' or upper(coalesce({cargo},'')) similar to '.*(AUDITOR-FISCAL DA RECEITA|ANALISTA TRIBUTARIO).*') as antigo
      from {rc(cad)} where Id_SERVIDOR_PORTAL is not null""")
    c.sql("delete from k where elite or antigo")
    c.sql(f"delete from k where not exists (select 1 from read_parquet('{BASE}/ids.parquet') i where i.id=try_cast(k.Id_SERVIDOR_PORTAL as bigint))")
    c.sql(f"copy k to '{out}.tmp' (format parquet, compression zstd)")
    if rem:
        c.sql(f"copy (select r.* from {rc(rem[0])} r semi join (select distinct Id_SERVIDOR_PORTAL i from k) x on r.Id_SERVIDOR_PORTAL=x.i) to '{BASE}/pq/{l}_{m}_remx.parquet' (format parquet, compression zstd)")
    n=c.sql("select count(*) from k").fetchall()[0][0]
    lidas=c.sql(f"select count(*) from {rc(cad)}").fetchall()[0][0]
    brutas=int(subprocess.run(f"wc -l < '{tmp}/{cad}'",shell=True,capture_output=True,text=True).stdout)-1
    if lidas < brutas*0.998: raise RuntimeError(f'leitura incompleta {lidas}/{brutas}')
    n=f'{n} de {lidas}'
    os.replace(out+'.tmp',out); shutil.rmtree(tmp)
    return n
if __name__=='__main__':
    from multiprocessing import Pool
    tarefas=[(m,'S') for m in meses(201301,202611)]+[(m,l) for l in 'AP' for m in meses(202001,202611)]
    def f(t):
        t0=time.time(); r=um(*t); print(*t,r,f'{time.time()-t0:.0f}s',flush=True)
    with Pool(4) as p: list(p.imap_unordered(f,tarefas))
