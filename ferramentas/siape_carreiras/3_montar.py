"""Motor dos eventos (Mapa dos servidores, ampliação de 25/12/2026): lê os parquet do alcance e monta, sem tocar no banco,
   saida/pessoas.parquet, saida/eventos.parquet e saida/rem_ano.parquet. Regras em REGRAS.md (scratch)."""
import duckdb, glob, os, sys
import os
B=os.environ['SIAPE_PASTA']  # pasta de trabalho fora do repositório
os.makedirs(f'{B}/saida',exist_ok=True)
c=duckdb.connect(os.environ.get('MOTOR_DB',f'{B}/motor.duckdb')); c.sql("set memory_limit='10GB'; set threads=4; set preserve_insertion_order=false")
CORTE_ANTIGO=202610  # pessoas do alcance antigo: só eventos a partir daqui (o resto já está no banco)
def num(x): return f"coalesce(try_cast(replace(replace(nullif(trim({x}),''),'.',''),',','.') as double),0)"
def dt(x): return f"try_strptime(nullif(trim({x}),''),'%d/%m/%Y')::date"
def cpf6(x): return f"nullif(regexp_replace(coalesce({x},''),'[^0-9]','','g'),'')"
def chave(x): return f"nullif(trim(regexp_replace(regexp_replace(upper(strip_accents(coalesce({x},''))),'[^A-Z ]',' ','g'),'\\s+',' ','g')),'')"
for L in 'SAP':
    arqs=sorted(glob.glob(f'{B}/pq/{L}_*_cad.parquet')+glob.glob(f'{B}/pq/{L}_*_ext.parquet'))
    if not arqs: continue
    lst=",".join(f"'{a}'" for a in arqs)
    if L=='P':
        cargo,org,orgc,orgs,orgsc="DESCRICAO_CARGO_INSTITUIDOR_PENSAO","ORG_LOTACAO_INSTITUIDOR_PENSAO","COD_ORG_LOTACAO_INSTITUIDOR_PENSAO","ORGSUP_LOTACAO_INSTITUIDOR_PENSAO","COD_ORGSUP_LOTACAO_INSTITUIDOR_PENSAO"
        ings,ingo,ingc="DATA_DIPLOMA_INGRESSO_SERVICOPUBLICO_INSTITUIDOR_PENSAO","DATA_INGRESSO_ORGAO_INSTITUIDOR_PENSAO","DATA_INGRESSO_CARGOFUNCAO_INSTITUIDOR_PENSAO"
        reg,jor="REGIME_JURIDICO_INSTITUIDOR_PENSAO","JORNADA_DE_TRABALHO_INSTITUIDOR_PENSAO"
    else:
        cargo,org,orgc,orgs,orgsc="DESCRICAO_CARGO","ORG_LOTACAO","COD_ORG_LOTACAO","ORGSUP_LOTACAO","COD_ORGSUP_LOTACAO"
        ings,ingo,ingc="DATA_DIPLOMA_INGRESSO_SERVICOPUBLICO","DATA_INGRESSO_ORGAO","DATA_INGRESSO_CARGOFUNCAO"
        reg,jor="REGIME_JURIDICO","JORNADA_DE_TRABALHO"
    ex=lambda col,alt="null": col if L!='X' else alt
    c.sql(f"""create or replace table raw_{L} as
      select try_cast(Id_SERVIDOR_PORTAL as bigint) id, try_cast(regexp_extract(filename,'_(\\d{{6}})_(cad|ext)',1) as int) mes,
        NOME nome, CPF cpf, {cargo} cargo, {'CLASSE_CARGO' if L=='S' else 'null'} classe, {'PADRAO_CARGO' if L=='S' else 'null'} padrao,
        {'FUNCAO' if L=='S' else 'null'} funcao, {orgc} orgao_cod, {org} orgao, {orgsc} orgsup_cod, {orgs} orgsup,
        {'COD_ORG_EXERCICIO' if L=='S' else 'null'} orgao_exerc_cod, {'ORG_EXERCICIO' if L=='S' else 'null'} orgao_exerc,
        {'UF_EXERCICIO' if L=='S' else 'null'} uf, SITUACAO_VINCULO situacao, TIPO_VINCULO tipo_vinculo, {reg} regime, {jor} jornada,
        {ings} ing_s, {ingo} ing_o, {ingc} ing_c,
        {'DATA_APOSENTADORIA' if L=='A' else 'null'} apos, {'TIPO_APOSENTADORIA' if L=='A' else 'null'} tipo_apos,
        {'DATA_INICIO_PENSAO' if L=='P' else 'null'} pens, {'TIPO_PENSAO' if L=='P' else 'null'} tipo_pens,
        {'NOME_INSTITUIDOR_PENSAO' if L=='P' else 'null'} inst_nome, {'CPF_INSTITUIDOR_PENSAO' if L=='P' else 'null'} inst_cpf,
        elite, antigo
      from read_parquet([{lst}], filename=true, union_by_name=true)""")
    # uma linha por pessoa e mês (o vínculo principal: o de maior ingresso no cargo mais recente; desempate pelo cargo)
    c.sql(f"""create or replace table m_{L} as
      select id, mes, count(*) over (partition by id, mes) vinculos, * exclude (id, mes),
             bool_or(antigo) over (partition by id) p_antigo, bool_or(elite) over (partition by id) p_elite
      from raw_{L} where id is not null
      qualify row_number() over (partition by id, mes order by (tipo_vinculo='Cargo') desc, (elite or antigo) desc, cargo) = 1""")
    c.sql(f"drop table raw_{L}")
    rem=sorted(glob.glob(f'{B}/pq/{L}_*_rem.parquet'))
    rl=",".join(f"'{a}'" for a in rem)
    sel=lambda fs: f"""select try_cast(Id_SERVIDOR_PORTAL as bigint) id, try_cast(ANO as int)*100+try_cast(MES as int) mes,
        sum({num('"REMUNERAÇÃO BÁSICA BRUTA (R$)"')}) bruto, sum(abs({num('"PSS/RPGS (R$)"')})) pss, sum(abs({num('"IRRF (R$)"')})) irrf,
        sum(abs({num('"ABATE-TETO (R$)"')})) abate, sum({num('"FÉRIAS (R$)"')}) ferias, sum({num('"REMUNERAÇÃO APÓS DEDUÇÕES OBRIGATÓRIAS (R$)"')}) liquido
      from read_parquet([{fs}], union_by_name=true) group by all"""
    c.sql(f"create or replace table r_{L} as "+sel(rl))
    ex2=sorted(glob.glob(f'{B}/pq/{L}_*_remx.parquet'))
    if ex2:
        c.sql(f"create or replace temp table rx as "+sel(",".join(f"'{a}'" for a in ex2)))
        c.sql(f"insert into r_{L} select x.* from rx x anti join r_{L} r on r.id=x.id and r.mes=x.mes")
    print(L, c.sql(f"select count(*), count(distinct id), min(mes), max(mes) from m_{L}").fetchall(), flush=True)
