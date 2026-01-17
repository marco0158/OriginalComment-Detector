
import React from 'react';
import { Upload, FileSpreadsheet, ShieldCheck } from 'lucide-react';

interface Props {
  onFileSelect: (file: File) => void;
  fileName: string | null;
}

const Step1FileSelect: React.FC<Props> = ({ onFileSelect, fileName }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="bg-gradient-to-br from-white to-slate-50 p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow border border-slate-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center">
          <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm mr-2">1</span>
          选择 Excel 文件
        </h2>
        <div className="flex items-center gap-1 text-[10px] text-green-600 bg-green-50 px-2 py-1 rounded border border-green-100">
          <ShieldCheck size={12} />
          数据仅本地处理
        </div>
      </div>
      
      <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-lg p-8 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 transition-colors cursor-pointer relative group">
        <input 
          type="file" 
          accept=".xls,.xlsx" 
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        {fileName ? (
          <div className="flex flex-col items-center">
            <FileSpreadsheet className="w-12 h-12 text-green-600 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-slate-700 font-medium">{fileName}</p>
            <p className="text-slate-500 text-sm mt-1">点击更换文件</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Upload className="w-12 h-12 text-blue-500 mb-2 group-hover:scale-110 transition-transform" />
            <p className="text-slate-700 font-medium">点击浏览或拖拽文件至此</p>
            <p className="text-slate-400 text-sm mt-1">支持 .xls, .xlsx 格式</p>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-400 mt-2 text-center">
        注意：目前仅支持单次处理一个文件，请确保文件未被其他程序占用。
      </p>
    </div>
  );
};

export default Step1FileSelect;
