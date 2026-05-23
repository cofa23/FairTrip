#!/bin/bash
cd /home/team/shared/fairtrip
echo "=== Git check ===" 
which git 2>&1
git --version 2>&1
echo "=== Init repo ==="
git init 2>&1
echo "=== Create .gitignore ==="
cat > .gitignore << 'EOF'
node_modules/
*.db
.env
.DS_Store
EOF
echo "=== Add files ==="
git add -A 2>&1
echo "=== Status ==="
git status 2>&1