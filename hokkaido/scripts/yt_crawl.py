import sys, re, json, requests, urllib.parse
H={"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64)","Accept-Language":"ko-KR,ko;q=0.9"}
def search(q,n=4):
    url="https://www.youtube.com/results?search_query="+urllib.parse.quote(q)
    r=requests.get(url,headers=H,timeout=20)
    m=re.search(r'var ytInitialData = ({.*?});</script>',r.text)
    if not m: print(q,"| PARSE FAIL"); return
    d=json.loads(m.group(1))
    out=[]
    def walk(o):
        if isinstance(o,dict):
            if 'videoRenderer' in o:
                v=o['videoRenderer']
                try:
                    vid=v['videoId']
                    title=''.join(t.get('text','') for t in v['title']['runs'])
                    views=v.get('viewCountText',{}).get('simpleText','?')
                    length=v.get('lengthText',{}).get('simpleText','?')
                    out.append((vid,views,length,title[:60]))
                except: pass
            for x in o.values(): walk(x)
        elif isinstance(o,list):
            for x in o: walk(x)
    walk(d)
    print("###",q)
    for vid,views,length,title in out[:n]:
        print(f"{vid} | {views} | {length} | {title}")
for q in sys.argv[1:]: search(q)
