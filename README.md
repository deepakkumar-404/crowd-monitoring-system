# AI-Based Real-Time Crowd Monitoring and Capacity Control System

This project is a **web-based AI dashboard** for monitoring crowd density in real time using a webcam and face detection (OpenCV + MediaPipe).

The system:

- Detects faces from a live camera feed
- Counts the number of people
- Compares it with a configurable **maximum capacity**
- Displays the current **crowd status**: SAFE / WARNING / DANGER

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: FastAPI (Python)
- **AI / CV**: OpenCV + MediaPipe (face detection)

## Frontend - Getting Started

```bash
cd crowd
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

## Backend - Getting Started

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The backend exposes:

- `GET /api/status` – current people count, max capacity, and status
- `POST /api/capacity/{value}` – update max capacity
- `POST /api/reset` – reset counters
- `GET /api/video` – MJPEG video stream with face bounding boxes
- `WS /ws/status` – optional WebSocket for real-time status updates

### Wiring Detection to the UI

Currently, the React dashboard:

- Starts the local webcam in the browser
- Shows a modern, dark, glassmorphism dashboard
- Implements all UI controls and status logic

To fully connect detection:

- Use `img` with `src="http://localhost:8000/api/video"` for the server-side camera
- Or periodically call `/api/status` (or use `/ws/status`) and pass the `people_count` into `onUpdateCount` in `CameraFeed`.

