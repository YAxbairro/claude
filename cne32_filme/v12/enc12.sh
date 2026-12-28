O="-pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart"; X=../cne32/CNE_32anos_filme_v12
ffmpeg -v error -y -framerate 25 -i f16/%04d.jpg -i ../snd/sv12.wav -i ../snd/guia12.wav -filter_complex "[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,split=3[a][b][d];[d]scale=1280:720[e]" \
 -map "[a]" -map 1:a -c:v libx264 -preset veryfast -crf 16 -g 25 -c:a aac -b:a 320k $O ${X}_SEM_VOZ_maxima.mp4 \
 -map "[b]" -map 1:a -c:v libx264 -preset faster -b:v 3900k -maxrate 8000k -bufsize 16M -g 25 -c:a aac -b:a 256k $O ${X}_SEM_VOZ.mp4 \
 -map "[e]" -map 2:a -c:v libx264 -preset veryfast -crf 25 -c:a aac -b:a 192k $O ${X}_guia_com_voz_original.mp4
