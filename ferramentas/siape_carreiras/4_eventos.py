import duckdb, os
import os
B=os.environ['SIAPE_PASTA']  # pasta de trabalho fora do repositório
c=duckdb.connect(os.environ.get('MOTOR_DB',f'{B}/motor.duckdb')); c.sql("set memory_limit='10GB'; set threads=4; set preserve_insertion_order=false")
CORTE=202610
def dt(x): return f"try_strptime(nullif(trim({x}),''),'%d/%m/%Y')::date"
def cpf6(x): return f"nullif(regexp_replace(coalesce({x},''),'[^0-9]','','g'),'')"
def chave(x): return f"nullif(trim(regexp_replace(regexp_replace(upper(strip_accents(coalesce({x},''))),'[^A-Z ]',' ','g'),'\\s+',' ','g')),'')"
def ym(d): return f"(year({d})*100+month({d}))"
TEMP="(coalesce(situacao,'') similar to '.*(TEMPORARI|SUBSTITUTO|VISITANTE|RESIDENCIA|CONTRATO TEMP|CONT\\.PROF|CONTR\\.PROF).*')"
c.sql("create or replace table ev (id bigint, lista varchar, mes int, evento varchar, de varchar, para varchar, detalhe json)")
for L in 'SAP':
    c.sql(f"create or replace table ml_{L} as select mes, row_number() over (order by mes) i from (select distinct mes from m_{L})")
    c.sql(f"""create or replace table s_{L} as select m.*, ml.i,
        lag(ml.i) over w pi, lead(ml.i) over w ni, lag(m.mes) over w pmes, lead(m.mes) over w nmes,
        lag(cargo) over w pcargo, lag(orgao_cod) over w porgc, lag(orgao) over w porg, lag(situacao) over w psit,
        {chave('nome')} nk, {cpf6('cpf')} c6
      from m_{L} m join ml_{L} ml using(mes) window w as (partition by id order by m.mes)""")
# instituidores das pensões (para ligar quem saiu a uma pensão nova)
c.sql(f"""create or replace table inst as select {chave('inst_nome')} nk, {cpf6('inst_cpf')} c6, min(mes) mes_p, min({dt('pens')}) inicio
   from s_P where inst_nome is not null group by 1,2""")
for L in 'SAP':
    mx=c.sql(f"select max(i) from ml_{L}").fetchall()[0][0]
    if mx is None: continue
    # SAÍDAS confirmadas: ausente nos 2 meses seguintes (ou volta depois de 2+ meses)
    c.sql(f"""create or replace table sai_{L} as select s.*, (select mes from ml_{L} where i=s.i+1) mes_sai
        from s_{L} s where (s.ni is null and s.i <= {mx}-2) or (s.ni - s.i >= 3)""")
    if L=='S':
        c.sql(f"""insert into ev select s.id,'S',s.mes_sai,
             case when a.id is not null then null when ins.nk is not null then 'faleceu' else 'saiu' end,
             s.orgao, case when ins.nk is not null then 'deixou pensão'
                  when {TEMP.replace('situacao','s.situacao')} then 'fim de vínculo temporário'
                  when s.mes_sai<=202001 then 'saiu da lista de ativos (antes de 2020 o Portal não tem a de aposentados)'
                  else 'saiu da lista de ativos (fim do vínculo, outro órgão ou falecimento sem pensão)' end,
             case when ins.nk is not null then json_object('saiu_mes',s.mes_sai) end
           from sai_S s left join (select id, min(mes) m1 from m_A group by 1) a on a.id=s.id and a.m1 between s.mes and s.mes_sai+100
           left join inst ins on ins.nk=s.nk and ins.c6=s.c6 and ins.mes_p between s.mes and s.mes_sai+100""")
        c.sql("delete from ev where evento is null")
    elif L=='A':
        c.sql(f"""insert into ev select s.id,'A',s.mes_sai, case when ins.nk is not null then 'faleceu' else 'perdeu_aposentadoria' end,
             s.orgao, case when ins.nk is not null then 'faleceu (deixou pensão)' else 'perdeu a aposentadoria ou faleceu sem deixar pensão' end,
             case when ins.nk is null then json_object('conferido_em',(select mes from ml_A where i=s.i+2)) end
           from sai_A s left join inst ins on ins.nk=s.nk and ins.c6=s.c6 and ins.mes_p between s.mes and s.mes_sai+100""")
    else:
        c.sql(f"insert into ev select id,'P',mes_sai,'perdeu_pensao',orgao,'pensão encerrada',null from sai_P")
    # ENTRADAS (não no 1º mês da lista) e VOLTAS
    c.sql(f"""create or replace table ent_{L} as select s.* from s_{L} s where s.i>1 and (s.pi is null or s.i - s.pi >= 3)""")
    if L=='S':
        c.sql(f"""insert into ev select id,'S',mes, case when pi is null then 'entrou' else 'voltou' end,
            case when pi is null then null else 'saiu' end, orgao,
            case when pi is null then json_object('temporario',{TEMP},'ingresso_orgao',{dt('ing_o')}) else json_object('saiu_mes',(select mes from ml_S where i=e.pi+1)) end
          from ent_S e""")
    elif L=='A':
        c.sql(f"""insert into ev select e.id,'A',e.mes,
            case when e.pi is not null then 'voltou' when sx.id is not null or {dt('e.apos')} >= (strptime(e.mes::varchar||'01','%Y%m%d') - interval 6 month) then 'aposentou' else 'entrou' end,
            case when e.pi is not null then 'a confirmar (falecimento sem pensão ou perda do benefício)' when sx.id is not null or {dt('e.apos')} >= (strptime(e.mes::varchar||'01','%Y%m%d') - interval 6 month) then e.cargo end,
            case when e.pi is not null then e.orgao when sx.id is not null or {dt('e.apos')} >= (strptime(e.mes::varchar||'01','%Y%m%d') - interval 6 month) then e.tipo_apos else e.orgao end,
            case when e.pi is not null then json_object('saiu_mes',(select mes from ml_A where i=e.pi+1)) else json_object('data',{dt('e.apos')}) end
          from ent_A e left join (select distinct id from sai_S) sx on sx.id=e.id""")
        # aposentados que já estavam na 1ª lista (jan/2020): aposentadoria desde 2013 vira evento no mês da data
        c.sql(f"""insert into ev select id,'A',{ym(dt('apos'))},'aposentou',cargo,tipo_apos,json_object('data',{dt('apos')},'achado_na_base',mes)
          from s_A where i=1 and {dt('apos')} >= date '2013-01-01'""")
    else:
        c.sql(f"""insert into ev select id,'P',mes, case when pi is null then 'pensao_nova' else 'voltou' end,
            case when pi is null then null else 'pensão encerrada' end, orgao,
            case when pi is null then json_object('tipo',tipo_pens,'inicio',{dt('pens')},'instituidor',inst_nome) else json_object('saiu_mes',(select mes from ml_P where i=e.pi+1)) end
          from ent_P e""")
    # MUDANÇAS entre meses seguidos (ou com 1 mês de falha)
    c.sql(f"insert into ev select id,'{L}',mes,'mudou_cargo',pcargo,cargo,null from s_{L} where pi is not null and i-pi<=2 and coalesce(pcargo,'')<>'' and coalesce(cargo,'')<>'' and pcargo<>cargo")
    c.sql(f"insert into ev select id,'{L}',mes,'mudou_orgao',porg,orgao,null from s_{L} where pi is not null and i-pi<=2 and coalesce(porgc,'')<>'' and coalesce(orgao_cod,'')<>'' and porgc<>orgao_cod")
    if L=='S':
        c.sql(f"insert into ev select id,'S',mes,'mudou_situacao',psit,situacao,null from s_S where pi is not null and i-pi<=2 and coalesce(psit,'')<>'' and coalesce(situacao,'')<>'' and psit<>situacao")
    # REMUNERAÇÃO: começou/parou confirmado em 2 meses
    c.sql(f"""create or replace table rr_{L} as select r.*, ml.i, lag(ml.i) over w pi, lead(ml.i) over w ni, lag(r.mes) over w pmes,
          lag(abate) over w pab, lead(abate) over w nab, lag(pss) over w pps, lead(pss) over w nps, lag(irrf) over w pir, lead(irrf) over w nir
        from r_{L} r join ml_{L} ml using(mes) window w as (partition by id order by r.mes)""")
    for v,ini,fim,p,n in [('abate','abate_teto_comecou','abate_teto_parou','pab','nab'),('pss','pss_voltou','pss_parou','pps','nps'),('irrf','ir_voltou','ir_parou','pir','nir')]:
        c.sql(f"""insert into ev select id,'{L}',mes,'{ini}',null,round({v},2)::varchar,json_object('desde',pmes) from rr_{L}
              where i-pi=1 and ni-i=1 and {p}=0 and {v}>0 and {n}>0""")
        c.sql(f"""insert into ev select id,'{L}',mes,'{fim}',round({p},2)::varchar,null,json_object('desde',pmes) from rr_{L}
              where i-pi=1 and ni-i=1 and {p}>0 and {v}=0 and {n}=0""")
# mudança da folha inteira (renomeação): 200+ iguais no mesmo mês não viram evento
c.sql("""delete from ev where evento in ('mudou_cargo','mudou_orgao','mudou_situacao') and (lista,mes,evento,de,para) in
         (select lista,mes,evento,de,para from ev where evento in ('mudou_cargo','mudou_orgao','mudou_situacao') group by all having count(*)>=200)""")
# só o que falta: do alcance antigo, só os eventos a partir de out/2026
c.sql("create or replace table pa as select id, lista, bool_or(p_antigo) antigo from (select id,'S' lista,p_antigo from m_S union all select id,'A',p_antigo from m_A union all select id,'P',p_antigo from m_P) group by all")
c.sql(f"create or replace table ev_final as select distinct on (e.id,e.lista,e.mes,e.evento) e.* from ev e join pa using(id,lista) where (not pa.antigo or e.mes >= {CORTE}) order by e.id,e.lista,e.mes,e.evento")
print(c.sql("select lista, evento, count(*) from ev_final group by all order by 1,2").fetchall())
