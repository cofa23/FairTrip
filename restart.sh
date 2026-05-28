#!/bin/bash
pkill -f "node server.js" 2>/dev/null
sleep 1
cd /home/team/shared/fairtrip/backend
rm -f fairtrip.db
node seed.js
echo "---SEED DONE---"
node server.js &
sleep 2
curl -s http://localhost:3000/ | head -5
echo "---SERVER OK---"