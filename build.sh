cd /home/claude/work && python3 - <<'P'
import re
h=open('head.html').read();V=re.search(r'버전 ([0-9.\-]+)',h).group(1);h=h.replace('src="rooms.js"','src="rooms.js?v='+V+'"').replace('src="rooms-aidream.js"','src="rooms-aidream.js?v='+V+'"'); d=open('data.json').read(); a=open('app.js').read()
open('index.html','w').write(h+'<script>\nconst DATA='+d+';\n'+a+'\n</script>\n<script type="module">import {createSchoolAvatar,avatarNames} from "./school-avatars.js?v='+V+'";window.SchoolAvatars={createSchoolAvatar,avatarNames};window.dispatchEvent(new Event("schoolavatars"));</script>\n</body>\n</html>\n')
P
