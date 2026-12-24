cd /tmp/claude-0/s/093223728576/scratchpad/reel; rm -f $1/f/t_*.jpg; timeout 100 node kit/shoot2.cjs $1 t $2 2>&1 | sort -u | head; python3 - $1 "$2" <<'P'
import sys;from PIL import Image
d=sys.argv[1];ts=sys.argv[2].split();c=10;s=Image.new('RGB',(262*c,466*((len(ts)+c-1)//c)),(255,120,0))
for i,t in enumerate(ts):
    try:s.paste(Image.open(f'{d}/f/t_{t}.jpg').resize((259,461)),(i%c*262,i//c*466))
    except Exception as x:print(x)
s.save(d+'/c.png')
P
