from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import asyncio
import cv2
import mediapipe as mp
import threading
import time
from typing import Optional, Tuple
import joblib
model = joblib.load("model.pkl")

app = FastAPI(title="AI Crowd Monitoring Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CrowdState:
    def __init__(self) -> None:
        self.max_capacity: int = 20
        self.people_count: int = 0
        self.status: str = "SAFE"
        self.frame: Optional[bytes] = None
        self.frame_id: int = 0
        self._lock = threading.Lock()
        self._video_thread_lock = threading.Lock()
        self._video_thread: Optional[threading.Thread] = None

    def compute_status(self) -> None:
        try:
            density = 0
            if self.max_capacity > 0:
                density = self.people_count / self.max_capacity

            prediction = model.predict([[self.people_count, self.max_capacity, density]])
            self.status = prediction[0]

        except Exception as e:
            print("Prediction error:", e)
            self.status = "UNKNOWN"

    def update(self, people_count: int, frame: Optional[bytes] = None) -> None:
        with self._lock:
            self.people_count = people_count
            if frame is not None:
                self.frame = frame
                self.frame_id += 1
            self.compute_status()

    def set_capacity(self, capacity: int) -> None:
        with self._lock:
            self.max_capacity = max(0, capacity)
            self.compute_status()

    def reset(self) -> None:
        with self._lock:
            self.people_count = 0
            self.frame = None
            self.compute_status()

    def snapshot(self) -> dict:
        with self._lock:
            return {
                "max_capacity": self.max_capacity,
                "people_count": self.people_count,
                "status": self.status,
            }

    def get_frame(self) -> Tuple[int, Optional[bytes]]:
        with self._lock:
            return self.frame_id, self.frame


state = CrowdState()


def video_capture_loop() -> None:
    # Tuning knobs for speed/stability.
    # HOG people detection is CPU-heavy, so we deliberately process at a lower FPS.
    desired_width = 320
    desired_height = 240
    process_fps = 8.0
    detection_scale = 0.5  # downscale for detection, then scale boxes back up
    jpeg_quality = 60  # lower quality => smaller MJPEG payloads => less lag
    encode_params = [int(cv2.IMWRITE_JPEG_QUALITY), jpeg_quality]

    try:
        cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)  # better support on Windows
    except Exception:
        cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        print("Could not open camera.")
        return

    # Reduce camera resolution to speed up frame read + processing.
    try:
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, desired_width)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, desired_height)
        cap.set(cv2.CAP_PROP_FPS, process_fps)
        # Some backends support this; ignore if unsupported.
        cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    except Exception:
        pass

    # HOG-based people detector counts full persons (not just faces).
    mp_face = mp.solutions.face_detection
    face_detection = mp_face.FaceDetection(
        model_selection=1,
        min_detection_confidence=0.5
)

    try:
        next_process_time = time.monotonic()
        while True:
            ok, frame = cap.read()
            if not ok:
                time.sleep(0.1)
                continue

            # Throttle heavy detection work.
            now = time.monotonic()
            if now < next_process_time:
                continue
            next_process_time = now + (1.0 / process_fps)

            det_frame = frame
            scale_inv = 1.0
            if detection_scale and detection_scale != 1.0:
                det_frame = cv2.resize(
                    frame,
                    (0, 0),
                    fx=detection_scale,
                    fy=detection_scale,
                    interpolation=cv2.INTER_AREA,
                )
                scale_inv = 1.0 / float(detection_scale)

            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = face_detection.process(rgb_frame)

            people_count = 0

            if results.detections:
                for detection in results.detections:
                    people_count += 1

                    bbox = detection.location_data.relative_bounding_box
                    h, w, _ = frame.shape

                    x = int(bbox.xmin * w)
                    y = int(bbox.ymin * h)
                    width = int(bbox.width * w)
                    height = int(bbox.height * h)

                    cv2.rectangle(
                        frame,
                        (x, y),
                        (x + width, y + height),
                        (0, 255, 0),
                        2,
                    )
                    cv2.putText(
                        frame,
                        f'People: {people_count}',
                        (10, 30),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        1,
                        (0, 255, 0),
                        2
                    )
                # Scale boxes back up to match the original frame.
                if scale_inv != 1.0:
                    x = int(x * scale_inv)
                    y = int(y * scale_inv)
                    width = int(width * scale_inv)
                    height = int(height * scale_inv)
                cv2.rectangle(
                    frame,
                    (x, y),
                    (x + width, y + height),
                    (0, 255, 0),
                    2,
                )

            ret, jpeg = cv2.imencode(".jpg", frame, encode_params)
            if not ret:
                continue

            state.update(people_count=people_count, frame=jpeg.tobytes())
            # Minimal sleep prevents busy loop if the camera is fast.
            time.sleep(0.001)
    finally:
        cap.release()


@app.on_event("startup")
def start_video_thread() -> None:
    # Avoid starting multiple capture threads in the same process.
    with state._video_thread_lock:
        if state._video_thread and state._video_thread.is_alive():
            return
        t = threading.Thread(target=video_capture_loop, daemon=True)
        state._video_thread = t
        t.start()


@app.get("/api/status")
def get_status() -> dict:
    """
    Current crowd status:
    - people_count
    - max_capacity
    - status (SAFE / WARNING / DANGER)
    """
    return state.snapshot()


@app.post("/api/capacity/{value}")
def set_capacity(value: int) -> dict:
    state.set_capacity(value)
    return state.snapshot()


@app.post("/api/reset")
def reset_system() -> dict:
    state.reset()
    return state.snapshot()


def mjpeg_stream():
    # Only send when a new frame is available; this prevents unnecessary
    # retries and reduces jitter for the browser MJPEG decoder.
    last_sent_id = -1
    while True:
        frame_id, frame = state.get_frame()
        if frame is not None and frame_id != last_sent_id:
            last_sent_id = frame_id
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n" + frame + b"\r\n"
            )
        time.sleep(0.01)


@app.get("/api/video")
def video_feed():
    """
    MJPEG video stream with person bounding boxes.
    Use in frontend as <img src="http://localhost:8000/api/video" />.
    """
    return StreamingResponse(
        mjpeg_stream(),
        media_type="multipart/x-mixed-replace; boundary=frame",
    )


@app.websocket("/ws/status")
async def ws_status(websocket: WebSocket):
    await websocket.accept()
    try:
      # Simple push-style real-time status
        while True:
            await websocket.send_json(state.snapshot())
            await asyncio.sleep(0.5)
    except WebSocketDisconnect:
        return

