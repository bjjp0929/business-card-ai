from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import sys
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
font = sys.argv[2]
fixtures=[
 (0,['星彩實驗股份有限公司','林曉星','經理','Mail: star@example.test','TEL: 02-5550-0100']),
 (1,['주식회사 가상연구소','윤별하','팀장','Mail: moon@example.test','FAX: 02-5550-0200']),
 (2,['Fiction Lab LLC','Morgan Faux','Managcr','Mail: morgan@example.test','TEL: 202-555-0100']),
 (0,['株式会社 未来標本','佐藤 星乃','営業部','営業部長','Mail: hoshi@example.test','TEL: 03-5550-0300']),
 (3,['星光數位工作室','Starlight Design Studio','김별하','Creative Director','Mail: mixed@example.test','TEL: 02-5550-0400']),
]
for i,(index,lines) in enumerate(fixtures,1):
 img=Image.new('RGB',(1250,550),'white')
 draw=ImageDraw.Draw(img)
 for j,line in enumerate(lines):
  draw.text((68,55+j*75),line,font=ImageFont.truetype(font,46,index=index),fill='#222222')
 img.save(dest / f'fiction_{i}.png')
Path('/tmp/card-bench/fiction_6.png').write_bytes(b'invalid PNG test')
