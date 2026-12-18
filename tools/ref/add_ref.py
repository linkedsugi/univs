#!/usr/bin/env python3
"""대학 AI 교육 참고자료실(univs.mindcanvas.co.kr/ref)에 자료 하나를 추가한다.

  python3 tools/ref/add_ref.py 파일.pdf|파일.mp4 --topic 3 --title "제목" --desc "한 줄 설명" --date 20261218 [--vtt 자막.srt]

하는 일
  PDF : 모든 쪽 하단 가운데에 「제작 주식회사 마인드캔버스 (MindCanvas) · © YYYY MindCanvas. All rights reserved.」를 찍고
        작성자·저작권 메타데이터를 넣어 ref/files/tN-NN.pdf 로 저장, 1쪽 썸네일 생성
  영상: 오른쪽 위에 로고+「© YYYY MindCanvas」(tools/ref/video-mark.png)를 새겨 다시 인코딩(faststart)해
        ref/files/tN-NN.mp4 로 저장, 정지화면 썸네일 생성, .srt 가 있으면 .vtt 로 바꿔 자막 연결
  data.js 에 항목을 추가하고 index.html 의 캐시 버전(?v=)을 올린다. 학교·과정 이름은 넣지 않는다.
필요: python3(pypdf, reportlab, Pillow), pdftoppm, pdfinfo, ffmpeg, ffprobe, node, npm(Pretendard 폰트 자동 내려받기)
"""
import argparse, datetime, io, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
REF = os.path.join(REPO, 'ref')
YEAR = datetime.date.today().year
FONT_DIR = '/tmp/pretendard-font'
FONT = FONT_DIR + '/package/dist/public/static/alternative/Pretendard-Regular.ttf'


def font():
    if not os.path.exists(FONT):
        os.makedirs(FONT_DIR, exist_ok=True)
        subprocess.run('npm pack pretendard@1.3.9 >/dev/null 2>&1 && tar xzf pretendard-1.3.9.tgz', shell=True, cwd=FONT_DIR, check=True)
    return FONT


def load_data():
    s = open(os.path.join(REF, 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def save_data(d):
    open(os.path.join(REF, 'data.js'), 'w', encoding='utf-8').write(
        '/* 대학 AI 교육 참고자료실 · 데이터 · © %d MindCanvas */\nwindow.REF = %s;\n' % (YEAR, json.dumps(d, ensure_ascii=False)))


def next_id(d, topic):
    nums = [int(i['id'].split('-')[1]) for i in d['items'] if i['topic'] == topic]
    for f in os.listdir(os.path.join(REF, 'files')):  # 예전에 쓴 번호도 피함
        m = re.match(r't%d-(\d\d)\.' % topic, f)
        if m: nums.append(int(m.group(1)))
    return 't%d-%02d' % (topic, max(nums + [0]) + 1)


def stamp_pdf(src, dst):
    from pypdf import PdfReader, PdfWriter, Transformation
    from reportlab.pdfgen import canvas
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    pdfmetrics.registerFont(TTFont('Pt', font()))
    txt = '제작 주식회사 마인드캔버스 (MindCanvas)  ·  © %d MindCanvas. All rights reserved.' % YEAR

    def overlay(w, h):
        b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(w, h))
        fs = max(5.5, min(9, w * 0.0105)); tw = pdfmetrics.stringWidth(txt, 'Pt', fs)
        pad = fs * 0.55; bh = fs + pad * 1.2; y = fs * 0.45
        c.setFillColorRGB(1, 1, 1, alpha=0.82)
        c.roundRect((w - tw) / 2 - pad, y, tw + 2 * pad, bh, bh / 2, stroke=0, fill=1)
        c.setFillColorRGB(0.137, 0.204, 0.333); c.setFont('Pt', fs)
        c.drawCentredString(w / 2, y + pad * 0.75, txt)
        c.save(); b.seek(0); return PdfReader(b).pages[0]

    r = PdfReader(src); w = PdfWriter()
    for p in r.pages:
        if (p.get('/Rotate') or 0) % 360: p.transfer_rotation_to_content()
        mb = p.mediabox
        p.merge_transformed_page(overlay(float(mb.width), float(mb.height)),
                                 Transformation().translate(float(mb.left), float(mb.bottom)))
        w.add_page(p)
    meta = dict(r.metadata or {})
    meta.update({'/Author': '주식회사 마인드캔버스 (MindCanvas)', '/Producer': 'MindCanvas',
                 '/Copyright': '© %d MindCanvas. All rights reserved.' % YEAR})
    w.add_metadata(meta); w.compress_identical_objects()
    with open(dst, 'wb') as f: w.write(f)
    return len(r.pages)


def mark_video(src, dst):
    W = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width',
                            '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.strip())
    ww, m = W * 16 // 100, W * 15 // 1000
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', src, '-i', os.path.join(HERE, 'video-mark.png'),
                    '-filter_complex', f'[1]scale={ww}:-1,format=rgba,colorchannelmixer=aa=0.9[w];[0][w]overlay=W-w-{m}:{m}',
                    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'copy',
                    '-movflags', '+faststart', '-metadata', f'copyright=© {YEAR} MindCanvas. All rights reserved.',
                    '-metadata', 'artist=주식회사 마인드캔버스 (MindCanvas)', dst], check=True)
    return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', dst],
                                      capture_output=True, text=True).stdout))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('file'); ap.add_argument('--topic', type=int, required=True)
    ap.add_argument('--title', required=True); ap.add_argument('--desc', required=True)
    ap.add_argument('--date', required=True, help='YYYYMMDD, 날짜를 모르면 YYYYMM')
    ap.add_argument('--vtt', help='자막 .srt 또는 .vtt')
    a = ap.parse_args()
    d = load_data()
    if not 1 <= a.topic <= len(d['topics']):
        sys.exit('topic 은 1~%d (%s)' % (len(d['topics']), ', '.join(t[1] for t in d['topics'])))
    ext = os.path.splitext(a.file)[1].lower()
    sid = next_id(d, a.topic)
    out = os.path.join(REF, 'files', sid + ext); thumb = os.path.join(REF, 'thumbs', sid + '.jpg')
    it = dict(id=sid, topic=a.topic, title=a.title, desc=a.desc, date=a.date)
    if ext == '.pdf':
        it['type'] = 'pdf'; it['pages'] = stamp_pdf(a.file, out)
        subprocess.run(['pdftoppm', '-f', '1', '-l', '1', '-scale-to', '640', '-jpeg', '-jpegopt', 'quality=82',
                        '-singlefile', out, thumb[:-4]], check=True)
    elif ext in ('.mp4', '.mov', '.m4v'):
        out = out[:-len(ext)] + '.mp4'
        it['type'] = 'video'; it['duration'] = mark_video(a.file, out)
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(min(it['duration'] * 0.3, 40)), '-i', out,
                        '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '4', thumb], check=True)
        if a.vtt:
            s = open(a.vtt, encoding='utf-8').read().replace('\r', '')
            if not s.startswith('WEBVTT'):
                s = 'WEBVTT\n\n' + re.sub(r'(\d\d:\d\d:\d\d),(\d\d\d)', r'\1.\2', s)
            open(os.path.join(REF, 'files', sid + '.vtt'), 'w', encoding='utf-8').write(s)
            it['vtt'] = 'files/%s.vtt' % sid
    else:
        sys.exit('PDF 또는 MP4만 올릴 수 있습니다')
    it['url'] = 'files/' + os.path.basename(out); it['thumb'] = 'thumbs/%s.jpg' % sid
    it['size'] = os.path.getsize(out)
    it['dl'] = '%s_%s%s' % (a.date, re.sub(r'[\\/:*?"<>|\s]', '', a.title), os.path.splitext(out)[1])
    d['items'].append(it); save_data(d)
    p = os.path.join(REF, 'index.html'); s = open(p, encoding='utf-8').read()
    s = re.sub(r'\?v=[0-9a-z]+', '?v=' + datetime.datetime.now().strftime('%Y%m%d%H%M'), s)
    open(p, 'w', encoding='utf-8').write(s)
    print('추가:', sid, it['type'], it['title'], '→', it['url'])


if __name__ == '__main__':
    main()
