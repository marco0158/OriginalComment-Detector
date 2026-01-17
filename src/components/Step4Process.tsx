import React from 'react';
import { Play, Download, Loader2, Save, CheckSquare } from 'lucide-react';
import { DetectionStatus, ProcessingStats } from '../types';

interface Props {
  status: DetectionStatus;
  stats: ProcessingStats;
  onStart: () => void;
  onSave: () => void;
  canStart: boolean;
}

const Step4Process: React.FC<Props> = ({ status, stats, onStart, onSave, canStart }) => {
  const isProcessing = status === DetectionStatus.PROCESSING;
  const isCompleted = status === DetectionStatus.COMPLETED;

  const formatTime = (ms: number | null) => {
    if (ms === null) return '--';
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const getProgress = () => {
    if (stats.totalRows === 0) return 0;
    return Math.min(100, Math.round((stats.processedRows / stats.totalRows) * 100));
  };

  return (
    <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200">
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
        <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">4</span>
        执行检测与保存
      </h2>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
          <p className="text-xs text-slate-500 uppercase font-semibold">总行数</p>
          <p className="text-2xl font-bold text-slate-800">{stats.totalRows || '--'}</p>
        </div>
        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
          <p className="text-xs text-slate-500 uppercase font-semibold">发现雷同</p>
          <p className="text-2xl font-bold text-red-600">{stats.duplicatesFound}</p>
        </div>
      </div>

      {isProcessing && (
        <div className="mb-6">
          <div className="flex justify-between text-sm text-slate-600 mb-1">
            <span>正在检测...</span>
            <span>{getProgress()}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-600 to-blue-500 h-2.5 rounded-full transition-all duration-300 ease-out" 
              style={{ width: `${getProgress()}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className="flex gap-3">
        {!isCompleted ? (
          <button
            onClick={onStart}
            disabled={!canStart || isProcessing}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-white transition-all ${
              !canStart || isProcessing
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
            }`}
          >
            {isProcessing ? <Loader2 className="animate-spin" /> : <Play size={20} />}
            {isProcessing ? '检测中...' : '开始检测'}
          </button>
        ) : (
          <div className="flex-1 flex gap-3">
             <button
              onClick={onStart}
              className="px-4 py-3 rounded-lg font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              重新检测
            </button>
            <button
              onClick={onSave}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg transition-all"
            >
              <Save size={20} />
              保存结果 (.xlsx)
            </button>
          </div>
        )}
      </div>

      {isCompleted && (
        <p className="text-center text-sm text-green-600 mt-3 flex items-center justify-center gap-1">
           <CheckSquare size={14} /> 检测完成！耗时 {formatTime(stats.endTime ? stats.endTime - (stats.startTime || 0) : 0)}
        </p>
      )}
    </div>
  );
};

export default Step4Process;
