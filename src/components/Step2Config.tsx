
import React, { useState } from 'react';
import { Sliders, XCircle, Type, Eraser } from 'lucide-react';

interface Props {
  threshold: number;
  setThreshold: (val: number) => void;
  excludedTexts: string[];
  setExcludedTexts: (texts: string[]) => void;
  disabled: boolean;
}

const Step2Config: React.FC<Props> = ({ 
  threshold, 
  setThreshold, 
  excludedTexts, 
  setExcludedTexts,
  disabled 
}) => {
  const [showExcludeModal, setShowExcludeModal] = useState(false);
  const [tempText, setTempText] = useState("");

  const handleOpenModal = () => {
    setTempText(excludedTexts.join('\n'));
    setShowExcludeModal(true);
  };

  const handleSaveExcluded = () => {
    const lines = tempText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);
    setExcludedTexts(lines);
    setShowExcludeModal(false);
  };

  return (
    <div className={`bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
        <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">2</span>
        设置检测参数
      </h2>

      <div className="space-y-6">
        {/* Threshold Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-slate-700">雷同度阈值</label>
            <span className={`text-sm font-bold ${threshold >= 90 ? 'text-red-600' : 'text-blue-600'}`}>
              {threshold}%
            </span>
          </div>
          <input 
            type="range" 
            min="50" 
            max="100" 
            step="1"
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-1">
            <span>50% (宽松)</span>
            <span>70% (中等)</span>
            <span>95% (严格)</span>
          </div>
        </div>

        {/* Exclude Text */}
        <div>
           <label className="text-sm font-medium text-slate-700 mb-2 block flex items-center gap-2">
             <Eraser size={16} className="text-slate-500"/>
             排除干扰文案 (不参与计算)
           </label>
           <button 
             onClick={handleOpenModal}
             className="w-full py-3 px-4 border border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 flex items-center justify-between gap-2 transition-colors text-sm"
           >
             <div className="flex items-center gap-2">
                <Type size={16} />
                <span>{excludedTexts.length > 0 ? `已设置 ${excludedTexts.length} 条排除规则` : '设置排除关键词/固定文案...'}</span>
             </div>
             <span className="text-blue-600 text-xs font-medium">点击编辑</span>
           </button>
           {excludedTexts.length > 0 && (
             <div className="mt-2 flex flex-wrap gap-1">
               {excludedTexts.slice(0, 3).map((t, i) => (
                 <span key={i} className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-600 text-xs border border-slate-200 max-w-[150px] truncate">
                   {t}
                 </span>
               ))}
               {excludedTexts.length > 3 && (
                 <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-500 text-xs">
                   +{excludedTexts.length - 3}
                 </span>
               )}
             </div>
           )}
        </div>
      </div>

      {/* Modal for Setting Excluded Text */}
      {showExcludeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg flex flex-col m-4">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-semibold text-lg text-slate-800">设置排除文案</h3>
              <button onClick={() => setShowExcludeModal(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-6">
              <p className="text-sm text-slate-500 mb-3">
                输入需要忽略的固定文案（如话题标签、固定开头/结尾、免责声明等）。<br/>
                <span className="text-orange-600">每行输入一条</span>，检测时会自动剔除这些内容后再进行比对。
              </p>
              <textarea
                value={tempText}
                onChange={(e) => setTempText(e.target.value)}
                placeholder={"#每日话题\n请关注我的频道\n转载请注明出处\n..."}
                className="w-full h-48 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-mono text-sm resize-none"
              />
            </div>
            
            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl flex justify-end gap-3">
              <button 
                onClick={() => setShowExcludeModal(false)}
                className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200 transition-colors font-medium text-sm"
              >
                取消
              </button>
              <button 
                onClick={handleSaveExcluded}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm"
              >
                保存设置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step2Config;
