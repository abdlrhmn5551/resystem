#!/bin/bash
# ReSystem: Start All Services

echo "🚀 Starting ReSystem Platform..."

# Get the absolute path of the script directory
ROOT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Function to kill background processes on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all services..."
    kill $BACKEND_PID $REVERB_PID $DASHBOARD_PID $POS_PID
    exit
}
trap cleanup SIGINT

# 1. Start Backend
echo "📦 Preparing Backend..."
cd "$ROOT_DIR/resystem-back"
php artisan migrate > /dev/null 2>&1
php artisan serve --host=0.0.0.0 --port=8000 &
BACKEND_PID=$!
echo "✅ Backend started on http://$(ipconfig getifaddr en0):8000 (accessible on local network)"

echo "📡 Starting WebSockets (Reverb)..."
php artisan reverb:start --host=0.0.0.0 --port=8080 &
REVERB_PID=$!
echo "✅ Reverb started on port 8080"

# 2. Start Dashboard
echo "💻 Starting Dashboard..."
cd "$ROOT_DIR/resystem-front"
npx vite --host --port 5173 &
DASHBOARD_PID=$!
echo "✅ Dashboard started on http://$(ipconfig getifaddr en0):5173 (accessible on local network)"

# 3. Start POS
echo "🏧 Starting POS Desktop..."
cd "$ROOT_DIR/pos-desktop"
npm run dev &
POS_PID=$!
echo "✅ POS Desktop started on http://localhost:5174"

echo "---"
echo "Mission Control: All services are running."
echo "Press Ctrl+C to stop everything."

# Keep the script running to catch SIGINT
wait
