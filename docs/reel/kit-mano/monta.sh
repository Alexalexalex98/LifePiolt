cd /tmp/claude-0/s/093223728576/scratchpad/reel/$1; D=$(cat dur.txt); N=$(python3 -c "print(round($D*30))")
ffmpeg -y -v error -framerate 30 -i f/%04d.jpg -i mix.wav -frames:v $N -t $D -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5 -ar 44100 -c:a aac -b:a 192k -movflags +faststart ../$2.mp4
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 ../$2.mp4
ffmpeg -i ../$2.mp4 -af volumedetect -f null - 2>&1 | grep -E "mean_vol|max_vol"
ffmpeg -y -v error -i ../$2.mp4 -vf "fps=1.35,scale=200:-1,tile=9x3" -frames:v 1 foglio.png
