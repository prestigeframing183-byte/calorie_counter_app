import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzePhoto } from "../api/analyze";

export default function Capture() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const [photo, setPhoto] = useState(null); // data URL
  const [cameraError, setCameraError] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | analyzing | error
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (photo) return;
    let cancelled = false;

    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setCameraError("Camera unavailable — use upload instead."));

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [photo]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    setPhoto(canvas.toDataURL("image/jpeg", 0.9));
    stopCamera();
  }

  function onFileSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    stopCamera();
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  }

  function retake() {
    setPhoto(null);
    setStatus("idle");
    setErrorMessage("");
  }

  async function confirmPhoto() {
    setStatus("analyzing");
    setErrorMessage("");
    try {
      const blob = await (await fetch(photo)).blob();
      const analysis = await analyzePhoto(blob);
      navigate("/confirm", { state: { image: photo, analysis } });
    } catch (err) {
      setStatus("error");
      setErrorMessage(err.message || "Something went wrong analyzing your photo.");
    }
  }

  return (
    <div className="app-shell flex flex-col bg-black">
      <header className="flex items-center justify-between px-5 pt-6">
        <button
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur"
          aria-label="Close"
        >
          ✕
        </button>
        <p className="font-medium text-white">Log food</p>
        <span className="w-9" />
      </header>

      <main className="relative mt-4 flex-1 overflow-hidden">
        {photo ? (
          <img src={photo} alt="Captured food" className="absolute inset-0 h-full w-full object-cover" />
        ) : cameraError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-8 text-center text-white/70">
            <p>{cameraError}</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {status === "analyzing" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 text-white">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
            <p className="font-medium">Analyzing your meal…</p>
          </div>
        )}
      </main>

      {status === "error" && (
        <p className="px-6 py-2 text-center text-sm text-red-400">{errorMessage}</p>
      )}

      <footer className="flex items-center justify-center gap-8 px-6 py-8">
        {photo ? (
          <>
            <button
              onClick={retake}
              disabled={status === "analyzing"}
              className="rounded-full bg-white/10 px-6 py-3 font-medium text-white disabled:opacity-40"
            >
              Retake
            </button>
            <button
              onClick={confirmPhoto}
              disabled={status === "analyzing"}
              className="rounded-full bg-brand-500 px-8 py-3 font-semibold text-white disabled:opacity-40"
            >
              Use photo
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label="Upload photo"
            >
              <UploadIcon />
            </button>
            <button
              onClick={capture}
              disabled={Boolean(cameraError)}
              className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-white/80 disabled:opacity-30"
              aria-label="Take photo"
            >
              <span className="h-12 w-12 rounded-full bg-white" />
            </button>
            <span className="h-12 w-12" />
          </>
        )}
      </footer>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onFileSelected}
      />
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 16V4M12 4 7 9M12 4l5 5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
