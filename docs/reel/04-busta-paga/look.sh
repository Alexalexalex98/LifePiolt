cd /tmp/claude-0/s/093223728576/scratchpad/reel/r5e; timeout 90 node shoot.cjs t $1 2>&1 | sort -u | head -8; python3 -c "
from PIL import Image
ts='$1'.split();n=len(ts);c=(n+1)//2 if n>6 else n;s=Image.new('RGB',(306*c,544*((n+c-1)//c)),(128,128,128))
for i,t in enumerate(ts): s.paste(Image.open(f'f/t_{t}.jpg').resize((302,537)),(i%c*306,i//c*544))
s.save('c.png')"
