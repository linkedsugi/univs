import docx,json,sys,re
from docx.oxml.ns import qn
d=docx.Document(sys.argv[1])
def cells(tr): return [ '\n'.join(''.join(x.text or '' for x in p.iter(qn('w:t'))) for p in tc.iter(qn('w:p'))).strip() for tc in tr.iter(qn('w:tc'))]
tabs=[[cells(tr) for tr in t._tbl.iter(qn('w:tr'))] for t in d.tables]
def find(h0):
    for t in tabs:
        if t[0][0].replace(' ','')==h0.replace(' ',''): return t
    raise Exception(h0)
out={}
out['glossary']=find('용어')[1:]
out['keys']=find('키')[1:]
out['goals']=[r[:2] for r in find('영역')[1:]]
cards=[]
for t in tabs:
    for r in t:
        if r[0].startswith('카드') and len(r)==2:
            m=re.match(r'카드\s*(\d+)\s*\n?(.*)',r[0],re.S)
            title,_,txt=r[1].partition('\n')
            # title like "한 문장 앱 (D1-1)"
            if not txt:
                mm=re.match(r'(.*?\))(.*)',r[1],re.S); title,txt=mm.group(1),mm.group(2)
            cards.append({'no':int(m.group(1)),'tool':m.group(2).strip(),'title':title.strip(),'text':txt.strip().strip('“”"')})
out['cards']=cards
out['stuck']=find('1단계')
out['map']=find('교시')[1:]
out['judge']=find('판단 질문')
out['ops']=find('점검')[1:]
out['ladder']=find('단계')[1:]
out['models']=find('구분')
out['changes']=find('바뀐 것')[1:]
paras=[''.join(x.text or '' for x in p._p.iter(qn('w:t'))) for p in d.paragraphs]
i=paras.index('create table questions (') if 'create table questions (' in paras else [k for k,p in enumerate(paras) if p.startswith('create table')][0]
sql=[]
for p in paras[i:]:
    if p.startswith('※'): break
    sql.append(p)
out['sql']='\n'.join(sql)
out['keyrules']=[p.replace('□','').strip() for p in paras if p.startswith('□')]
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
print({k:len(v) for k,v in out.items()})
for c in cards: print(c['no'],c['tool'],'|',c['title'],'|',c['text'][:40])
