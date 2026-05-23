#!/bin/bash
cd /home/team/shared/fairtrip/backend
echo "Running seed..."
node seed.js
echo "Seed done"
echo "Starting server..."
node server.js &
sleep 2
echo "Server started"
curl -s http://localhost:3000/ | head -3
echo ""
echo "Done!"