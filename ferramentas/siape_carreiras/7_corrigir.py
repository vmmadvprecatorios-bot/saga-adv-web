"""CORREÇÃO de 25/12/2026 (bloco 693): er = eventos errados da 1ª conta, ec = os que mudam de texto (comparação da 1ª conta com a completa).
   Envia ao SAGA (porta servidores-receber -> siape_receber) em lotes pequenos com pausa.
   Retoma de onde parou (progresso_corrigir.json). Para sozinho fora das 22h-6h de Maceió (para às 5h55)."""
import duckdb, json, os, sys, time, urllib.request, datetime
import os
B=os.environ['SIAPE_PASTA']  # pasta de trabalho fora do repositório
URL='https://fmoskdxgjulagedzjxxk.supabase.co/functions/v1/servidores-receber'
CHAVE=open(f'{B}/chave.txt').read().strip()
PROG=f'{B}/progresso_corrigir.json'
prog=json.load(open(PROG)) if os.path.exists(PROG) else {}
c=duckdb.connect(f'{B}/v2.duckdb',read_only=True)
LOTE=int(os.environ.get('LOTE','2000')); PAUSA=float(os.environ.get('PAUSA','0.5'))
def janela():
    h=(datetime.datetime.utcnow()-datetime.timedelta(hours=3))
    return h.hour>=22 or (h.hour<5) or (h.hour==5 and h.minute<55)
def post(tipo,linhas):
    body=json.dumps({'tipo':tipo,'linhas':linhas},ensure_ascii=False,default=str).encode()
    for t in range(5):
        try:
            rq=urllib.request.Request(URL,data=body,method='POST',headers={'content-type':'application/json','x-siape-chave':CHAVE})
            t0=time.time()
            with urllib.request.urlopen(rq,timeout=120) as r: res=json.loads(r.read())
            if not res.get('ok'): raise RuntimeError(str(res)[:300])
            return res, time.time()-t0
        except Exception as e:
            print('  erro, nova tentativa:',str(e)[:200],flush=True); time.sleep(15*(t+1))
    raise RuntimeError('falhou 5 vezes')
TABS=[('eventos_trocar',"select id id_portal, lista, mes, evento, de, para, detalhe from ec where id>0 order by id, lista, mes, evento"),
      ('eventos_tirar',"select id id_portal, lista, mes, evento from er where id>0 order by id, lista, mes, evento")]
so=sys.argv[1:] or [t for t,_ in TABS]
for tipo,q in TABS:
    if tipo not in so: continue
    total=c.sql(f"select count(*) from ({q})").fetchall()[0][0]
    feito=prog.get(tipo,0)
    print(tipo,'total',total,'já enviado',feito,flush=True)
    cur=c.execute(q+f" offset {feito}")
    cols=[d[0] for d in cur.description]
    while True:
        if not janela(): print('fora do horário: parando em',tipo,feito,flush=True); sys.exit(0)
        rows=cur.fetchmany(LOTE)
        if not rows: break
        ls=[]
        for r in rows:
            d=dict(zip(cols,r))
            if 'detalhe' in d and isinstance(d['detalhe'],str): d['detalhe']=json.loads(d['detalhe'])
            ls.append(d)
        res,dt=post(tipo,ls)
        feito+=len(rows); prog[tipo]=feito; json.dump(prog,open(PROG,'w'))
        if feito % (LOTE*25)==0 or feito>=total: print(tipo,feito,'/',total,f'{dt:.1f}s',flush=True)
        time.sleep(PAUSA + (5 if dt>8 else 0))
    print(tipo,'concluído',feito,flush=True)
