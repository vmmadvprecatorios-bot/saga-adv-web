import duckdb, os
import os
B=os.environ['SIAPE_PASTA']  # pasta de trabalho fora do repositório
c=duckdb.connect(os.environ.get('MOTOR_DB',f'{B}/motor.duckdb')); c.sql("set memory_limit='10GB'; set threads=4")
def dt(x): return f"try_strptime(nullif(trim({x}),''),'%d/%m/%Y')::date"
def cpf6(x): return f"nullif(regexp_replace(coalesce({x},''),'[^0-9]','','g'),'')"
def chave(x): return f"nullif(trim(regexp_replace(regexp_replace(upper(strip_accents(coalesce({x},''))),'[^A-Z ]',' ','g'),'\\s+',' ','g')),'')"
TEMP="(coalesce(situacao,'') similar to '.*(TEMPORARI|SUBSTITUTO|VISITANTE|RESIDENCIA|CONTRATO TEMP|CONT\\.PROF|CONTR\\.PROF).*')"
parts=[]
for L in 'SAP':
    mx=c.sql(f"select max(mes) from ml_{L}").fetchall()[0][0]
    c.sql(f"""create or replace table pe_{L} as
      with u as (select * from s_{L} qualify row_number() over (partition by id order by mes desc)=1),
           pr as (select id, min(mes) primeiro from s_{L} group by 1),
           rl as (select * from r_{L} where bruto<>0 or pss<>0 qualify row_number() over (partition by id order by mes desc)=1),
           sd as (select id, mes, evento, para from ev where lista='{L}' and evento in ('saiu','faleceu','perdeu_aposentadoria','perdeu_pensao')
                  qualify row_number() over (partition by id order by mes desc)=1)
      select u.id id_portal, '{L}' lista, u.nome, {chave('u.nome')} nome_chave, {cpf6('u.cpf')} cpf6, u.vinculos::smallint vinculos,
        u.situacao, u.tipo_vinculo, u.regime, u.jornada, u.cargo, u.classe, u.padrao, u.funcao, u.orgao_cod, u.orgao, u.orgsup_cod, u.orgsup,
        u.orgao_exerc_cod, u.orgao_exerc, nullif(u.uf,'') uf_exercicio, {dt('u.ing_s')} ingresso_servico, {dt('u.ing_o')} ingresso_orgao, {dt('u.ing_c')} ingresso_cargo,
        {dt('u.apos')} aposentadoria, u.tipo_apos tipo_aposentadoria, {dt('u.pens')} pensao_inicio, u.tipo_pens tipo_pensao,
        u.inst_nome instituidor_nome, {cpf6('u.inst_cpf')} instituidor_cpf6, {TEMP.replace('situacao','u.situacao')} temporario,
        rl.mes rem_mes, round(rl.bruto,2) rem_bruto, round(rl.pss,2) rem_pss, round(rl.irrf,2) rem_irrf, round(rl.abate,2) rem_abate_teto, round(rl.ferias,2) rem_ferias,
        pr.primeiro primeiro_mes, u.mes ultimo_mes, (u.mes={mx}) no_portal,
        case when u.mes<{mx} then sd.mes end saiu_mes,
        case when u.mes<{mx} then coalesce(sd.para, case when '{L}'='S' and exists(select 1 from m_A a where a.id=u.id) then 'aposentou' end) end saiu_destino,
        u.p_antigo antigo, u.p_elite elite
      from u join pr using(id) left join rl using(id) left join sd on sd.id=u.id""")
    parts.append(f"select * from pe_{L}")
c.sql("create or replace table pessoas_final as "+" union all ".join(parts))
c.sql(f"""create or replace table rem_ano as select id id_portal, lista, mes//100 ano, count(*) meses, round(sum(bruto),2) bruto_total,
     round(max(bruto),2) bruto_max, round(sum(liquido),2) liquido_total, round(sum(pss),2) pss_total, round(sum(irrf),2) irrf_total, round(sum(abate),2) abate_total
   from (select *,'S' lista from r_S union all select *,'A' from r_A union all select *,'P' from r_P) where bruto<>0 or pss<>0 group by all""")
print(c.sql("select lista, count(*), sum(antigo::int), sum(no_portal::int) from pessoas_final group by 1").fetchall())
print(c.sql("select count(*), count(distinct id_portal) from rem_ano").fetchall())
