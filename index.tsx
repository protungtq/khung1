import React, { useState, useRef, useEffect, ChangeEvent, MouseEvent, TouchEvent } from "react";
import { createRoot } from "react-dom/client";

// --- Types ---
interface Frame {
  id: string;
  src: string;
  name: string;
}

interface Position {
  x: number;
  y: number;
}

// --- Default Frames (SVG Data URIs) ---
const DEFAULT_FRAMES: Frame[] = [
  {
    id: "default-1",
    name: "Tròn cổ điển",
    src: `data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNTAwIDUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxtYXNrIGlkPSJjaXJjbGUtbWFzayI+CiAgICAgIDxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IndoaXRlIi8+CiAgICAgIDxjaXJjbGUgY3g9IjI1MCIgY3k9IjI1MCIgcj0iMjQwIiBmaWxsPSJibGFjayIvPgogICAgPC9tYXNrPgogIDwvZGVmcz4KICA8cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ3aGl0ZSIgbWFzaz0idXJsKCNjaXJjbGUtbWFzaykiLz4KICA8Y2lyY2xlIGN4PSIyNTAiIGN5PSIyNTAiIHI9IjI0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjM0I4MkY2IiBzdHJva2Utd2lkdGg9IjIwIi8+Cjwvc3ZnPg==`
  },
  {
    id: "default-2",
    name: "Viền Vàng",
    src: `data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNTAwIDUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8cmVjdCB4PSIyMCIgeT0iMjAiIHdpZHRoPSI0NjAiIGhlaWdodD0iNDYwIiBmaWxsPSJub25lIiBzdHJva2U9IiNGNTk1MDAiIHN0cm9rZS13aWR0aD0iNDAiIHJ4PSI0MCIvPgogIDxyZWN0IHg9IjQwIiB5PSI0MCIgd2lkdGg9IjQyMCIgaGVpZ2h0PSI0MjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI0ZGRTI2OCIgc3Ryb2tlLXdpZHRoPSIxMCIgcng9IjMwIiBzdHJva2UtZGFzaGFycmF5PSIyMCAxMCIvPgo8L3N2Zz4=`
  },
  {
    id: "default-3",
    name: "Thiên nhiên",
    src: `data:image/svg+xml;base64,PHN2ZyB2aWV3Qm94PSIwIDAgNTAwIDUwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZCIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+CiAgICAgIDxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMxMGI5ODE7c3RvcC1vcGFjaXR5OjEiIC8+CiAgICAgIDxzdG9wIG9mZnNldD0iMTAwJSIgc3R5bGU9InN0b3AtY29sb3I6IzM0ZDM5OTtzdG9wLW9wYWNpdHk6MSIgLz4KICAgIDwvbGluZWFyR3JhZGllbnQ+CiAgPC9kZWZzPgogIDxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjgwIiBmaWxsPSJ1cmwoI2dyYWQpIiBvcGFjaXR5PSIwLjgiLz4KICA8Y2lyY2xlIGN4PSI0NTAiIGN5PSI1MCIgcj0iODAiIGZpbGw9InVybCgjZ3JhZCkiIG9wYWNpdHk9IjAuOCIvPgogIDxjaXJjbGUgY3g9IjUwIiBjeT0iNDUwIiByPSI4MCIgZmlsbD0idXJsKCNncmFkKSIgb3BhY2l0eT0iMC44Ii8+CiAgPGNpcmNsZSBjeD0iNDUwIiBjeT0iNDUwIiByPSI4MCIgZmlsbD0idXJsKCNncmFkKSIgb3BhY2l0eT0iMC44Ii8+Cjwvc3ZnPg==`
  }
];

const App = () => {
  // --- State ---
  const [isAdmin, setIsAdmin] = useState(false);
  const [frames, setFrames] = useState<Frame[]>(DEFAULT_FRAMES);
  const [selectedFrameId, setSelectedFrameId] = useState<string>(DEFAULT_FRAMES[0].id);
  const [userImageSrc, setUserImageSrc] = useState<string | null>(null);
  
  // Transformation State
  const [scale, setScale] = useState<number>(1);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  
  // Dragging State
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Position>({ x: 0, y: 0 });

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const frameInputRef = useRef<HTMLInputElement>(null);

  // Constants
  const CANVAS_SIZE = 500;

  // --- Effects ---

  // Main Drawing Loop
  useEffect(() => {
    drawCanvas();
  }, [userImageSrc, selectedFrameId, frames, scale, position]);

  const drawCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    
    // Fill white background (optional, prevents transparency in output if png)
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 1. Draw User Image
    if (userImageSrc) {
      const img = new Image();
      img.src = userImageSrc;
      await new Promise((resolve) => { img.onload = resolve; });

      ctx.save();
      // Translate to center to scale from center
      ctx.translate(CANVAS_SIZE / 2 + position.x, CANVAS_SIZE / 2 + position.y);
      ctx.scale(scale, scale);
      
      // Draw image centered
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();
    } else {
      // Placeholder text
      ctx.fillStyle = "#9CA3AF";
      ctx.font = "bold 20px Inter";
      ctx.textAlign = "center";
      ctx.fillText("Tải ảnh của bạn lên", CANVAS_SIZE / 2, CANVAS_SIZE / 2);
    }

    // 2. Draw Frame
    const currentFrame = frames.find(f => f.id === selectedFrameId);
    if (currentFrame) {
      const frameImg = new Image();
      frameImg.src = currentFrame.src;
      await new Promise((resolve) => { frameImg.onload = resolve; });
      ctx.drawImage(frameImg, 0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }
  };

  // --- Handlers ---

  const handleUserImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUserImageSrc(event.target.result as string);
          // Reset position and scale for new image
          setScale(1);
          setPosition({ x: 0, y: 0 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFrameUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const newFrame: Frame = {
            id: Date.now().toString(),
            name: `Khung ${frames.length + 1}`,
            src: event.target.result as string
          };
          setFrames([...frames, newFrame]);
          setSelectedFrameId(newFrame.id);
        }
      };
      reader.readAsDataURL(file);
    }
    // Clear input
    if (frameInputRef.current) frameInputRef.current.value = "";
  };

  const handleDeleteFrame = (id: string, e: MouseEvent) => {
    e.stopPropagation(); // Prevent selection
    const newFrames = frames.filter(f => f.id !== id);
    setFrames(newFrames);
    if (selectedFrameId === id && newFrames.length > 0) {
      setSelectedFrameId(newFrames[0].id);
    } else if (newFrames.length === 0) {
      setSelectedFrameId("");
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const link = document.createElement("a");
      link.download = `avatar-frame-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    }
  };

  // --- Canvas Interaction (Drag) ---

  const handleMouseDown = (e: MouseEvent | TouchEvent) => {
    if (!userImageSrc) return;
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
    setDragStart({ x: clientX - position.x, y: clientY - position.y });
  };

  const handleMouseMove = (e: MouseEvent | TouchEvent) => {
    if (!isDragging || !userImageSrc) return;
    e.preventDefault();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
    
    setPosition({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
              <i className="fa-solid fa-crop-simple text-xl"></i>
            </div>
            <h1 className="text-xl font-bold text-gray-800 hidden sm:block">Trình Tạo Avatar</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <label className="flex items-center cursor-pointer gap-2 text-sm text-gray-600 select-none">
              <span>Admin</span>
              <div className={`relative w-10 h-6 rounded-full transition-colors duration-200 ease-in-out ${isAdmin ? 'bg-blue-600' : 'bg-gray-300'}`}>
                <input 
                  type="checkbox" 
                  className="hidden" 
                  checked={isAdmin} 
                  onChange={() => setIsAdmin(!isAdmin)} 
                />
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${isAdmin ? 'translate-x-5' : 'translate-x-1'}`}></div>
              </div>
            </label>
            <button 
              onClick={handleDownload}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-all flex items-center gap-2"
            >
              <i className="fa-solid fa-download"></i>
              <span className="hidden sm:inline">Tải về</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Controls & Upload */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Upload Section */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">1. Tải ảnh lên</h2>
              <div 
                className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <i className="fa-solid fa-cloud-arrow-up text-xl"></i>
                </div>
                <p className="text-sm font-medium text-gray-700">Nhấn để tải ảnh</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleUserImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>
            </div>

            {/* Adjustment Section */}
            <div className={`bg-white p-6 rounded-2xl shadow-sm border border-gray-100 transition-opacity ${!userImageSrc ? 'opacity-50 pointer-events-none' : ''}`}>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">2. Điều chỉnh</h2>
              
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium text-gray-600">Thu phóng</label>
                  <span className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-500">{Math.round(scale * 100)}%</span>
                </div>
                <input 
                  type="range" 
                  min="0.1" 
                  max="3" 
                  step="0.05" 
                  value={scale} 
                  onChange={(e) => setScale(parseFloat(e.target.value))} 
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>
              
              <div className="text-xs text-gray-500 flex items-center gap-2">
                <i className="fa-regular fa-hand-pointer"></i>
                Kéo thả ảnh trong khung để di chuyển
              </div>

              <div className="mt-4 flex justify-end">
                 <button 
                  onClick={() => { setScale(1); setPosition({x:0, y:0}); }}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Đặt lại
                </button>
              </div>
            </div>

             {/* Admin: Add Frame */}
             {isAdmin && (
              <div className="bg-yellow-50 p-6 rounded-2xl shadow-sm border border-yellow-200">
                <div className="flex justify-between items-center mb-4">
                   <h2 className="text-lg font-semibold text-yellow-800">Quản trị: Thêm Khung</h2>
                   <span className="bg-yellow-200 text-yellow-800 text-xs px-2 py-1 rounded font-bold">ADMIN</span>
                </div>
               
                <button 
                  onClick={() => frameInputRef.current?.click()}
                  className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-plus"></i>
                  Tải khung mới (PNG)
                </button>
                <input 
                  type="file" 
                  ref={frameInputRef} 
                  onChange={handleFrameUpload} 
                  accept="image/png,image/svg+xml" 
                  className="hidden" 
                />
                 <p className="text-xs text-yellow-700 mt-2">
                  * Khuyến nghị dùng ảnh PNG trong suốt, tỉ lệ 1:1.
                </p>
              </div>
            )}

          </div>

          {/* Center Column: Canvas */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 w-full text-left lg:text-center">Xem trước</h2>
            <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white bg-white">
              <div className="canvas-container">
                <canvas 
                  ref={canvasRef}
                  width={500}
                  height={500}
                  className={`max-w-full h-auto touch-none cursor-move ${!userImageSrc ? 'cursor-default' : ''}`}
                  style={{ width: '100%', maxWidth: '500px', aspectRatio: '1/1' }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onTouchStart={handleMouseDown}
                  onTouchMove={handleMouseMove}
                  onTouchEnd={handleMouseUp}
                />
              </div>
              {/* Overlay hint if no image */}
              {!userImageSrc && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="text-center p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm">
                    <p className="text-gray-500 font-medium">Chưa có ảnh</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right/Bottom Column: Frame Selection */}
          <div className="lg:col-span-3">
             <h2 className="text-lg font-semibold text-gray-800 mb-4">3. Chọn Khung</h2>
             <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 max-h-[600px] overflow-y-auto frame-scroll">
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
                  {frames.map((frame) => (
                    <div 
                      key={frame.id}
                      onClick={() => setSelectedFrameId(frame.id)}
                      className={`relative group cursor-pointer rounded-xl border-2 transition-all overflow-hidden p-1 ${
                        selectedFrameId === frame.id 
                          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200 ring-offset-1' 
                          : 'border-transparent hover:border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 relative">
                        {/* Preview Frame */}
                        <img 
                          src={frame.src} 
                          alt={frame.name} 
                          className="w-full h-full object-contain pointer-events-none" 
                        />
                        
                        {/* Checkmark for active */}
                        {selectedFrameId === frame.id && (
                          <div className="absolute top-2 right-2 bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-sm">
                            <i className="fa-solid fa-check text-xs"></i>
                          </div>
                        )}
                      </div>
                      <p className="text-center text-xs font-medium text-gray-600 mt-2 truncate px-2">
                        {frame.name}
                      </p>

                      {/* Admin Delete Button */}
                      {isAdmin && (
                        <button 
                          onClick={(e) => handleDeleteFrame(frame.id, e)}
                          className="absolute top-2 left-2 bg-red-500 hover:bg-red-600 text-white w-7 h-7 rounded-full flex items-center justify-center shadow-md transition-transform transform scale-0 group-hover:scale-100"
                          title="Xóa khung này"
                        >
                          <i className="fa-solid fa-trash text-xs"></i>
                        </button>
                      )}
                    </div>
                  ))}
                  
                  {frames.length === 0 && (
                    <div className="col-span-2 text-center py-8 text-gray-400 text-sm">
                      Chưa có khung nào.
                    </div>
                  )}
                </div>
             </div>
          </div>

        </div>
      </main>
      
      {/* Footer */}
      <footer className="text-center text-gray-400 text-sm py-8">
        &copy; {new Date().getFullYear()} Avatar Frame Creator
      </footer>
    </div>
  );
};

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
