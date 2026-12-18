set -eu
file=$1
dest=$2
measure(){
ffmpeg -nostats -i "$1" -af "atrim=end=33,ebur128=peak=true:framelog=verbose" -f null - 2>&1 |awk '/^ +I:/{print $2}'
}
level=$(measure "$file")
gain=$(awk -v v="$level" 'BEGIN {print -18-v}')
ffmpeg -loglevel error -y -i "$file" -af "atrim=end=33,volume=${gain}dB" -ar 44100 -b:a 192k "$dest"
echo "$dest" $(measure "$dest")
