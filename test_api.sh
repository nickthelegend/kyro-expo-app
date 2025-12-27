#!/bin/bash
echo "=== Testing KyraQuest API ==="
echo ""
echo "1. Health Check:"
curl -s http://localhost:8001/api/health | python3 -m json.tool
echo ""
echo ""
echo "2. Root Endpoint:"
curl -s http://localhost:8001/api/ | python3 -m json.tool
echo ""
echo ""
echo "3. Get Quests (should be empty initially):"
curl -s http://localhost:8001/api/quests | python3 -m json.tool | head -10
echo ""
echo "=== API Tests Complete ==="
