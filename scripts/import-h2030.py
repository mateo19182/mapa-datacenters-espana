#!/usr/bin/env python3
"""Import the approved MITECO H2030 PDF Annex I using Poppler layout text.
Run: python3 scripts/import-h2030.py path/to/Planificacion_H2030.pdf
No network, no OCR or inference, no writes without --output.
Use --output data/red/h2030-plan.json.gz to regenerate the committed snapshot.
"""
import argparse, collections, gzip, hashlib, json, re, subprocess
from pathlib import Path

URL = "https://www.miteco.gob.es/content/dam/miteco/es/energia/files-1/planificacion/Planificacionelectricidadygas/h2030/Planificacion_H2030.pdf"
BOE = "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24895"
GROUP = re.compile(r'^\s*(>?\s*(?:RdP|H2030)_[\w+\- ]+)\s*$')
PAGE_NO = re.compile(r'<\s*(\d+)\s+de\s+(\d+)\s*>')
YEAR = re.compile(r'^(?:PES|>\s*2030|20[2-3]\d)$')
COLS = {"MVA [inv.]":"mva_inv", "MVA [ver.]":"mva_ver", "MVA":"mva",
        "MVAr":"mvar", "MW":"mw", "km*":"km", "km":"km", "uds.":"units",
        "ohm":"ohm", "(M€)":"meur", "Tipo":"type", "Motiv.":"motivation", "Prev.":"forecast"}
NUMERIC = set(COLS.values()) - {"type","motivation","forecast"}
VOLTAGE = re.compile(r'(?<!\d)(\d+(?:/\d+)*)\s*kV\b', re.I)

def cells(line):
    return [(m.group(0), m.start(), m.end()) for m in re.finditer(r'\S+(?:[ \t]\S+)*',line)]

def clean(s): return re.sub(r'\s+',' ',s).strip()

def parse(text, digest):
    pages = text.split("\f")
    if len(pages) < 560 or "HORIZONTE 2030" not in pages[0] or "ANEXO I" not in pages[102]:
        raise ValueError("Unexpected document; use the approved November 2026 560-page PDF")
    groups,records,issues=[],[],[]
    last_group=None
    seen=collections.Counter()
    for page in range(121,513):
        if page in (303,304): continue
        lines=pages[page-1].splitlines()
        gmatch=next((GROUP.match(l) for l in lines[:12] if GROUP.match(l)),None)
        no=next((PAGE_NO.search(l) for l in lines[:4] if PAGE_NO.search(l)),None)
        if not no:
            issues.append((page,"missing fiche marker"));continue
        ordinal,total=map(int,no.groups())
        if gmatch:
            gid=clean(gmatch[1])
            gi=next(i for i,l in enumerate(lines[:12]) if GROUP.match(l))
        elif page==224 and last_group and ordinal==total:
            gid=last_group["id"];gi=3 # blank repeated ID on original page
        else:
            issues.append((page,"missing group"));continue
        if ordinal==1:
            heading=[clean(l) for l in lines[gi+1:] if l.strip()][:3]
            # Third heading is usually Description; subtitles only when it isn't.
            heading=[h for h in heading if not h.startswith(("Descripción","Motivación","Alternativas"))]
            category=heading[0]; title=" — ".join(heading[1:])
            block="red_partida" if gid.startswith("RdP_") else ("posterior_2030" if gid.startswith(">") else "nueva_h2030")
            last_group={"id":gid,"block":block,"category":category,"title":title,"pages":[page,page]}
            groups.append(last_group)
        elif not last_group or gid!=last_group["id"] or page!=last_group["pages"][1]+1:
            issues.append((page,"unexpected group continuation",gid));continue
        else: last_group["pages"][1]=page
        start=next((i for i,l in enumerate(lines) if "Listado de detalle de" in l),None)
        if start is None: continue
        header=None; pending=None
        def emit(name, f, line_no):
            forecast=f.pop("forecast")
            stage="pes_reportada" if forecast=="PES" else ("posterior_2030" if forecast.startswith(">") or last_group["block"]=="posterior_2030" else ("red_partida" if last_group["block"]=="red_partida" else "aprobada"))
            key=gid+"|"+header[0]+"|"+name+"|"+json.dumps(f,sort_keys=True,ensure_ascii=False)+"|"+forecast
            seen[key]+=1
            id="h2030-"+hashlib.sha256((key+"|"+str(seen[key])).encode()).hexdigest()[:20]
            kv=[int(v) for m in VOLTAGE.finditer(name) for v in m[1].split("/")]
            records.append({"id":id,"group_id":gid,"category":header[0],"name":name,
                "voltage_kv":list(dict.fromkeys(kv)),"estimated_year":int(forecast) if forecast.isdigit() else None,
                "stage":stage,"forecast_raw":forecast,"fields":f,"page":page,"line":line_no})
        for idx,l in enumerate(lines[start:],start+1):
            t=cells(l)
            if not t: continue
            if t[-1][0]=="Prev.":
                if pending: issues.append((page,idx,"unpaired cells",pending));pending=None
                # Header includes optional sidebar and exact official category name.
                t=[x for x in t if x[0] not in ("Listado de detalle de","actuaciones","(continuación)")]
                if len(t)<2 or any(x[0] not in COLS for x in t[1:]):
                    issues.append((page,idx,"unrecognized header",t));header=None;continue
                header=(re.sub(r'\s+\(cont\.\)$','',t[0][0]),t[0][1],[(COLS[x[0]],x[1],x[2]) for x in t[1:]])
                continue
            if any(x[0]=="Notas:" for x in t) or l.strip().startswith("< Anterior"):
                if pending: issues.append((page,idx,"unpaired cells",pending));pending=None
                header=None;continue
            if not header: continue
            t=[x for x in t if x[1]>=header[1]-3 and x[0] not in ("actuaciones","(continuación)")]
            if not t: continue
            # Text extracted with separately aligned name occasionally passes on adjacent row.
            if YEAR.fullmatch(clean(t[-1][0])):
                forecast=clean(t[-1][0]); t=t[:-1]
                # Source cell columns separated by one space on this row.
                if page==373:
                    fixed=[]
                    for v,left,right in t:
                        if v=="Conv. ApD-AP-AEF":
                            fixed.extend([("Conv.",left,left+5),("ApD-AP-AEF",left+6,right)])
                        else:fixed.append((v,left,right))
                    t=fixed
                cols=header[2][:-1]
                f={"forecast":forecast}
                name=None
                if t and t[0][1]<cols[0][1]-15 and not re.fullmatch(r"[\d.,+-]+",t[0][0]):
                    name=clean(t.pop(0)[0])
                # Assign all present cells to closest column with monotonic order.
                # Missing MVA values are missing, not zero; headers centered, numbers right aligned.
                import itertools
                # Some official renovation/transformer rows include unlabeled
                # MVA values preceding their explicitly labeled columns. Preserve
                # verbatim separately, never reinterpret as labeled capacity.
                if page==223 and header[0]=="Equipos autonomía 24h" and len(t)==3 and t[1][0]=="-":
                    f["unlabelled_values"]=[t.pop(1)[0]]
                if len(t)>len(cols):
                    extra=t[:len(t)-len(cols)]
                    if not all(re.fullmatch(r'\d[\d.,]*',v[0]) for v in extra) or extra[-1][2]>=cols[0][2]:
                        issues.append((page,idx,"too many cells",t,cols));continue
                    f["unlabelled_values"]=[v[0] for v in extra]
                    t=t[len(extra):]
                cand=[]
                for seq in itertools.combinations(range(len(cols)),len(t)):
                    score=0
                    for i,(val,left,right) in zip(seq,t):
                        key,cl,cr=cols[i]
                        if key in NUMERIC and not re.fullmatch(r'[+-]?(?:\d[\d.,]*|-)\s*',val): score+=3000
                        if key not in NUMERIC and re.fullmatch(r'\d[\d.,]*',val):score+=3000
                        score+=abs((left+right)/2-(cl+cr)/2)
                    cand.append((score,seq))
                seq=min(cand)[1] if cand else []
                for key,_,_ in cols:f[key]=None
                for i,(val,_,_) in zip(seq,t):f[cols[i][0]]=clean(val)
                if name:
                    if pending: issues.append((page,idx,"unpaired preceding split",pending));pending=None
                    emit(name,f,idx)
                else:
                    if pending: issues.append((page,idx,"double split",pending));pending=None
                    pending=(f,idx)
            elif pending and len(t)==1 and t[0][1]<header[2][0][1]-15:
                emit(clean(t[0][0]),pending[0],pending[1]);pending=None
            else:
                # Any unhandled detail-row content must be checked, not discarded.
                issues.append((page,idx,"unparsed detail line",l.strip()[:200]))
        if pending:issues.append((page,"end-page split",pending))
    # Independent row count: every schedule-bearing detail line is represented,
    # including blank-name split rows. Do not silently drop a source row.
    schedule_rows=sum(1 for p in pages[120:512] if "Listado de detalle de" in p
        for line in p.split("Listado de detalle de",1)[1].splitlines()
        if re.search(r'\s{2,}(?:PES|>?\s*20[2-3]\d)\s*$',line))
    if schedule_rows!=len(records): issues.append(("row count",schedule_rows,len(records)))
    return {"schema_version":1,"source":{"title":"Planificación de la Red de Transporte de Energía Eléctrica Horizonte 2030 (Anexo I)","url":URL,"boe":BOE,"approved":"2026-11-20","published":"2026-11-26","consulted":"2026-12-28","pdf_sha256":digest,"pages":[121,512]},"groups":groups,"records":records},issues

if __name__=="__main__":
    ap=argparse.ArgumentParser()
    ap.add_argument("pdf",type=Path)
    ap.add_argument("--output",type=Path)
    args=ap.parse_args()
    digest=hashlib.sha256(args.pdf.read_bytes()).hexdigest()
    text=subprocess.check_output(["pdftotext","-layout",str(args.pdf),"-"],text=True)
    data,issues=parse(text,digest)
    print(f"{len(data['groups'])} fichas, {len(data['records'])} filas; {len(issues)} incidencias")
    if issues:
        for i in issues: print(i)
        raise SystemExit(1)
    if args.output:
        content=(json.dumps(data,ensure_ascii=False,separators=(',',':'))+"\n").encode()
        args.output.write_bytes(gzip.compress(content,mtime=0) if args.output.suffix==".gz" else content)
