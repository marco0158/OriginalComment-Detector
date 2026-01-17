import React from 'react';
import { Columns, ArrowRightLeft, Calendar, FileText } from 'lucide-react';
import { getColumnLetter } from '../utils/excelHelper';

interface Props {
  headers: string[];
  contentColIndex: number;
  timeColIndex: number;
  resultColIndex: number;
  setContentCol: (idx: number) => void;
  setTimeCol: (idx: number) => void;
  setResultCol: (idx: number) => void;
  disabled: boolean;
}

const Step3Columns: React.FC<Props> = ({
  headers,
  contentColIndex,
  timeColIndex,
  resultColIndex,
  setContentCol,
  setTimeCol,
  setResultCol,
  disabled
}) => {
  
  const renderSelect = (
    label: string, 
    icon: React.ReactNode, 
    value: number, 
    onChange: (val: number) => void,
    description: string
  ) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
        {icon} {label}
      </label>
      <select 
        value={value} 
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white"
        disabled={headers.length === 0}
      >
        <option value={-1} disabled>-- 选择列 --</option>
        {headers.map((header, idx) => (
          <option key={idx} value={idx}>
            {getColumnLetter(idx)}: {header || `(Column ${idx + 1})`}
          </option>
        ))}
        {label === '结果列' && <option value={headers.length}>[新建] 自动创建列 "原创非雷同"</option>}
      </select>
      <p className="text-xs text-slate-500 mt-1">{description}</p>
    </div>
  );

  return (
    <div className={`bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all border border-slate-200 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
        <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">3</span>
        配置列信息
      </h2>
      
      <div className="space-y-2">
        {renderSelect(
          "内容列 (检测目标)", 
          <FileText size={16} className="text-blue-500"/>, 
          contentColIndex, 
          setContentCol,
          "用于比对文本相似度的主要内容列。"
        )}

        {renderSelect(
          "时间列 (用于排序)", 
          <Calendar size={16} className="text-green-500"/>, 
          timeColIndex, 
          setTimeCol,
          "确保使用标准时间格式，系统将保留最早/最新版本。"
        )}

        {renderSelect(
          "结果列 (标注状态)", 
          <ArrowRightLeft size={16} className="text-purple-500"/>, 
          resultColIndex, 
          setResultCol,
          "选择现有空列或新建列来写入 '原创' 或 '重复' 标记。"
        )}
      </div>

      {headers.length === 0 && (
         <div className="bg-yellow-50 text-yellow-700 text-xs p-3 rounded mt-2">
           请先加载 Excel 文件以获取列列表。
         </div>
      )}
    </div>
  );
};

export default Step3Columns;
