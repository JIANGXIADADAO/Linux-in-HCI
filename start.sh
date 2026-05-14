#!/bin/bash
echo "=== Linux_in_HCI ==="
echo ""

# Start backend in background
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
cd ..

# Start frontend in foreground
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "Backend  : http://localhost:8000  (PID $BACKEND_PID)"
echo "Frontend : http://localhost:5173  (PID $FRONTEND_PID)"
echo ""
echo "Press Ctrl+C to stop both."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
