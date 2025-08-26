import { useRef, useState, useEffect } from "react";
import "./App.css";

const OUTER_SIZES = [
  { name: "1080px", size: 1080 },
  { name: "2160px", size: 2160 },
];

const ASPECT_RATIOS = [
  { name: "Square 1:1", w: 1, h: 1 },
  { name: "Portrait 4:5", w: 4, h: 5 },
  { name: "Landscape 1.91:1", w: 1.91, h: 1 },
];

function App() {
  const [imgElement, setImgElement] = useState(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [canvasSize, setCanvasSize] = useState(1080);
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [bgColor, setBgColor] = useState("#ffffff");

  const canvasRef = useRef(null);

  const drawCanvas = () => {
    if (!imgElement) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const canvasWidth = canvasSize;
    const canvasHeight = Math.round(canvasSize * (aspectRatio.h / aspectRatio.w));

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    const scale = Math.min(canvasWidth / imgElement.width, canvasHeight / imgElement.height) * zoom;
    const w = imgElement.width * scale;
    const h = imgElement.height * scale;
    const x = (canvasWidth - w) / 2;
    const y = (canvasHeight - h) / 2;

    ctx.drawImage(imgElement, x, y, w, h);
  };

  useEffect(() => {
    drawCanvas();
  }, [imgElement, zoom, canvasSize, aspectRatio, bgColor]);

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.src = ev.target.result;
      img.onload = () => {
        setImgElement(img);
        setImgSize({ w: img.width, h: img.height });
      };
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    drawCanvas();
    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = `insta-box-${canvasSize}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.95);
    link.click();
  };

  const previewScale = 300 / canvasSize;
  const previewWidth = canvasSize * previewScale;
  const previewHeight = Math.round(canvasSize * (aspectRatio.h / aspectRatio.w) * previewScale);

  return (
    <div className="app-container">
      <h1 className="title">Instagram Box Generator</h1>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleUpload}
        className="file-input"
      />

      <div
        className="canvas-preview"
        style={{ width: previewWidth, height: previewHeight }}
      >
        <canvas
          ref={canvasRef}
          style={{ width: previewWidth, height: previewHeight }}
        />
      </div>

      {imgSize.w > 0 && <p className="image-size">Uploaded image size: {imgSize.w}×{imgSize.h}</p>}

      <div className="size-buttons">
        {OUTER_SIZES.map((size) => (
          <button
            key={size.name}
            onClick={() => setCanvasSize(size.size)}
            className={`size-button ${canvasSize === size.size ? "selected" : ""}`}
          >
            {size.name}
          </button>
        ))}
      </div>

      <div className="aspect-buttons">
        {ASPECT_RATIOS.map((ratio) => (
          <button
            key={ratio.name}
            onClick={() => setAspectRatio(ratio)}
            className={`aspect-button ${aspectRatio.name === ratio.name ? "selected" : ""}`}
          >
            {ratio.name}
          </button>
        ))}
      </div>

      <div className="controls-card">
        <div className="control">
          <label>Zoom: {zoom.toFixed(2)}x</label>
          <input
            type="range"
            min="0.2"
            max="3"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="slider"
          />
        </div>

        <div className="control">
          <label>Background Color:</label>
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="color-picker"
          />
        </div>
      </div>

      <button onClick={handleDownload} className="download-button">
        Download JPG
      </button>

      <footer className="footer">
        <img src="images/logo.png" alt="Logo" className="footer-logo" />
      </footer>
    </div>
  );
}

export default App;
