export function Header() {
  return (
    <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg">
          V
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">声韵世界</h1>
          <p className="text-sm text-gray-500">基于火山引擎语音合成大模型</p>
        </div>
      </div>
    </header>
  );
}
