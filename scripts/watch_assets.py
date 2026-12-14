"""Build the account index and small first-frame covers outside the reader."""
import sys, json, time, pathlib, hashlib, io, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps

HOSTS={'img.hhbboo.com','mmbiz.qpic.cn','img2.jintiankansha.me','mmecoa.qpic.cn','wechat2rss.bestblogs.dev','findermp.video.qq.com'}
def allowed(url):
    p=urllib.parse.urlsplit(url)
    return p.scheme=='https' and p.hostname in HOSTS and not p.username and p.port in (None,443)
class Redirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not allowed(newurl): raise ValueError('untrusted redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)
def thumb(pair):
    out,url=pair
    try:
        if not allowed(url):return
        fetch=urllib.request.build_opener(Redirect())
        with fetch.open(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=8) as response:
            header=response.read(6)
            # A single GIF frame is sufficient. Do not fetch the animation tail.
            data=header+response.read(1_000_000 if header in (b'GIF89a',b'GIF87a') else 5_999_995)
        if len(data)>6_000_000:return
        with Image.open(io.BytesIO(data),formats=['JPEG','PNG','GIF','WEBP']) as im:
            if im.width*im.height>18000000:return
            im.thumbnail((420,240))
            if im.width<64 or im.height<30:return
            ImageOps.exif_transpose(im).convert('RGBA').save(out,'WEBP',quality=74,method=4)
    except Exception:
        return
def build(root,out,limit):
    manifest=json.loads((root/'reader/manifest.json').read_text())
    feeds={a['id']:a for a in manifest['feeds'] if a.get('sourceKind')=='official'}
    out.mkdir(exist_ok=True,parents=True)
    records=[];todo={};allcovers={};seen=set()
    for chunk in manifest['chunks']:
        for a in json.loads((root/chunk['path']).read_text())['items']:
            pub=a.get('date_published') or a.get('date_modified')
            if not pub:continue
            co=feeds.get(a['sourceId'])
            if co:
                records.append([a['sourceId'],a['id'],pub,a['title'],a.get('url')])
            key=(a['sourceId'],pub[:10],a['title'])
            if key in seen:continue
            seen.add(key)
            url=a.get('image') or ''
            if not url or not (co or any(n in a['title'] for n in ('腾讯','字节','阿里','美团','小红书','豆包','抖音'))):continue
            if len(allcovers)>=240:continue
            name=hashlib.sha256(url.encode()).hexdigest()[:24]+'.webp'
            target=out/name;allcovers[a['id']]=name
            if not target.exists():todo[target]=url
    # Keep slots for fresh covers and rotate older retries past dead URLs.
    jobs=list(todo.items())
    if len(jobs)>limit:
        head=limit//2
        tail=jobs[head:]
        start=(int(time.time()//1200)*(limit-head))%len(tail)
        jobs=jobs[:head]+(tail[start:]+tail[:start])[:limit-head]
    with ThreadPoolExecutor(6) as executor:
        list(executor.map(thumb,jobs))
    covers={k:v for k,v in allcovers.items() if (out/v).is_file()}
    for p in out.glob('*.webp'):
        if len(p.stem)==24 and p.name not in covers.values():p.unlink()
    (out/'covers.json').write_text(json.dumps(covers,separators=(',',':')))
    (out/'accounts.json').write_text(json.dumps({'feeds':{k:[v['company'],v['name']] for k,v in feeds.items()},'rows':records},ensure_ascii=False,separators=(',',':')))
    print(len(records),'account records',len(covers),'covers',sum(p.stat().st_size for p in out.glob('*.webp')),'bytes')
if __name__=='__main__':
    build(pathlib.Path(sys.argv[1]),pathlib.Path(sys.argv[2]),int(sys.argv[3]))
