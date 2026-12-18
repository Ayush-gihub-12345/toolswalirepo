"use client";

import React, { useRef, useState, useEffect } from "react";

const VideoToScreenshot = () => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [videoSrc, setVideoSrc] = useState("");
  const [fileName, setFileName] = useState("");
  const [timestamp, setTimestamp] = useState(0);
  const [duration, setDuration] = useState(0);
  const [screenshot, setScreenshot] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  // Clean up the object URL when video changes / component unmounts
  useEffect(() => {
    return () => {
      if (videoSrc) URL.revokeObjectURL(videoSrc);
    };
  }, [videoSrc]);

  const loadFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file (mp4, webm, mov…).");
      return;
    }
    setError("");
    setScreenshot("");
    setFileName(file.name);
    setTimestamp(0);
    setDuration(0);
    setVideoSrc(URL.createObjectURL(file));
  };

  const handleFileChange = (e) => {
    loadFile(e.target.files?.[0]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    loadFile(e.dataTransfer.files?.[0]);
  };

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (v) {
      setDuration(v.duration || 0);
      // Seek to first frame so the preview shows something
      try {
        v.currentTime = 0;
      } catch {}
    }
  };

  // Live preview: when the user drags the slider, seek the video so they see the frame
  const handleSeek = (value) => {
    setTimestamp(value);
    setScreenshot("");
    const v = videoRef.current;
    if (v) {
      try {
        v.currentTime = value;
      } catch {}
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    if (!video.videoWidth || !video.videoHeight) {
      setError("Video is not ready yet. Wait a moment and try again.");
      return;
    }

    try {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      setScreenshot(dataUrl);
      setError("");
    } catch (err) {
      setError("Failed to capture screenshot. Try again.");
    }
  };

  const handleDownload = () => {
    if (!screenshot) return;
    const link = document.createElement("a");
    link.href = screenshot;
    link.download = fileName
      ? `${fileName.replace(/\.[^/.]+$/, "")}_frame_${timestamp.toFixed(1)}s.png`
      : "screenshot.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    setVideoSrc("");
    setFileName("");
    setTimestamp(0);
    setDuration(0);
    setScreenshot("");
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div
      className="video-to-screenshot"
      style={{ maxWidth: 720, margin: "0 auto" }}
    >
      {!videoSrc && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${dragging ? "#7c3aed" : "#cbd5e1"}`,
            borderRadius: 12,
            padding: "2.5rem 1rem",
            textAlign: "center",
            cursor: "pointer",
            background: dragging ? "#f5f3ff" : "#fafafa",
            transition: "all 0.15s",
          }}
        >
          <p style={{ margin: 0, fontWeight: 600, fontSize: "1.05rem" }}>
            Drop a video here, or click to choose
          </p>
          <p
            style={{
              margin: "0.5rem 0 0",
              color: "#64748b",
              fontSize: "0.9rem",
            }}
          >
            MP4, WebM, MOV — stays in your browser
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
        </div>
      )}

      {error && (
        <p
          style={{ color: "#dc2626", marginTop: "0.75rem", fontSize: "0.9rem" }}
        >
          {error}
        </p>
      )}

      {videoSrc && (
        <>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.5rem",
            }}
          >
            <span
              style={{
                fontSize: "0.9rem",
                color: "#475569",
                wordBreak: "break-all",
              }}
            >
              {fileName}
            </span>
            <button
              onClick={handleReset}
              style={{
                background: "none",
                border: "none",
                color: "#7c3aed",
                cursor: "pointer",
                fontSize: "0.9rem",
                textDecoration: "underline",
              }}
            >
              Choose another
            </button>
          </div>

          <video
            ref={videoRef}
            src={videoSrc}
            controls
            onLoadedMetadata={handleLoadedMetadata}
            style={{
              width: "100%",
              borderRadius: 10,
              background: "#000",
              display: "block",
            }}
          />

          <div style={{ marginTop: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.9rem",
                marginBottom: "0.25rem",
              }}
            >
              Choose frame: <strong>{timestamp.toFixed(2)}s</strong> /{" "}
              {duration.toFixed(2)}s
            </label>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.01}
              value={timestamp}
              onChange={(e) => handleSeek(Number(e.target.value))}
              style={{ width: "100%" }}
            />
          </div>

          <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem" }}>
            <button
              onClick={handleCapture}
              style={{
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                padding: "0.6rem 1.2rem",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
              }}
            >
              Capture frame
            </button>
            {screenshot && (
              <button
                onClick={handleDownload}
                style={{
                  background: "#16a34a",
                  color: "#fff",
                  border: "none",
                  padding: "0.6rem 1.2rem",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Download PNG
              </button>
            )}
          </div>
        </>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />

      {screenshot && (
        <div style={{ marginTop: "1.25rem" }}>
          <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem" }}>Preview</h3>
          <img
            src={screenshot}
            alt="Captured frame"
            style={{
              maxWidth: "100%",
              borderRadius: 8,
              border: "1px solid #e2e8f0",
              display: "block",
            }}
          />
        </div>
      )}
    </div>
  );
};

export default VideoToScreenshot;
