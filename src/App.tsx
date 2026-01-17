
import React, { useState, useCallback, useEffect } from 'react';
import Step1FileSelect from './components/Step1FileSelect';
import Step2Config from './components/Step2Config';
import Step3Columns from './components/Step3Columns';
import Step4Process from './components/Step4Process';
import LogPanel from './components/LogPanel';
import { AppState, DetectionStatus, LogEntry } from './types';
import { parseExcelFile, saveExcelFile, calculateSimilarity } from './utils/excelHelper';
import { ShieldCheck, WifiOff, CheckCircle, Circle, CircleDot } from 'lucide-react';
import * as XLSX from 'xlsx';

// Load xlsx
if (typeof window !== 'undefined') {
  (window as any).XLSX = XLSX;
}

const STORAGE_KEY = 'excel_hunter_prefs_v1';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    file: null,
    fileName: '',
    sheetName: null,
    status: DetectionStatus.IDLE,
    headers: [],
    rawData: [],
    threshold: 95,
    excludedTexts: [],
    contentColIndex: 4, // Default E (index 4)
    timeColIndex: 14, // Default O (index 14)
    resultColIndex: -1, // -1 implies create new
    resultColName: 'Duplicate Check',
    logs: [],
    stats: {
      totalRows: 0,
      processedRows: 0,
      duplicatesFound: 0,
      originalsFound: 0,
      startTime: null,
      endTime: null,
    }
  });

  // Load preferences from local storage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setState(prev => ({
          ...prev,
          threshold: parsed.threshold ?? 95,
          excludedTexts: parsed.excludedTexts ?? [],
          contentColIndex: parsed.contentColIndex ?? 4,
          timeColIndex: parsed.timeColIndex ?? 14,
        }));
      }
    } catch (e) {
      console.warn("Failed to load settings", e);
    }
  }, []);

  // Save preferences when they change
  useEffect(() => {
    if (state.status !== DetectionStatus.LOADING) {
      const prefs = {
        threshold: state.threshold,
        excludedTexts: state.excludedTexts,
        contentColIndex: state.contentColIndex,
        timeColIndex: state.timeColIndex
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    }
  }, [state.threshold, state.excludedTexts, state.contentColIndex, state.timeColIndex, state.status]);

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    setState(prev => ({
      ...prev,
      logs: [...prev.logs, {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        message,
        type
      }]
    }));
  }, []);

  const handleFileSelect = async (file: File) => {
    try {
      setState(prev => ({ ...prev, status: DetectionStatus.LOADING }));
      addLog(`正在读取文件: ${file.name} (本地处理)...`);
      
      const { headers, data, sheetName } = await parseExcelFile(file);
      
      addLog(`文件读取成功! 包含 ${data.length} 行数据`, 'success');
      
      // Auto-detect empty column for result
      const newResultCol = headers.length; 

      setState(prev => ({
        ...prev,
        file,
        fileName: file.name,
        sheetName,
        headers,
        rawData: data,
        resultColIndex: newResultCol,
        status: DetectionStatus.READY,
        stats: { ...prev.stats, totalRows: Math.max(0, data.length - 1) } // Minus header
      }));

    } catch (err: any) {
      addLog(`读取文件失败: ${err.message}`, 'error');
      setState(prev => ({ ...prev, status: DetectionStatus.IDLE }));
    }
  };

  const runDetection = async () => {
    if (state.status === DetectionStatus.PROCESSING) return;

    setState(prev => ({
      ...prev,
      status: DetectionStatus.PROCESSING,
      stats: {
        totalRows: prev.rawData.length - 1, // Exclude header
        processedRows: 0,
        duplicatesFound: 0,
        originalsFound: 0,
        startTime: Date.now(),
        endTime: null,
      }
    }));
    
    addLog('开始本地检测...', 'info');
    if (state.excludedTexts.length > 0) {
      addLog(`已启用排除规则，将忽略 ${state.excludedTexts.length} 组固定文案`, 'info');
    }

    // Use setTimeout to allow UI render before heavy processing
    setTimeout(async () => {
      try {
        const { rawData, contentColIndex, timeColIndex, resultColIndex, threshold, excludedTexts } = state;
        
        // Deep copy data to modify
        const outputData = [...rawData.map(row => [...row])];
        
        // Ensure header for result column exists
        const resultHeaderName = "原创非雷同";
        if (resultColIndex >= outputData[0].length) {
            outputData[0][resultColIndex] = resultHeaderName;
        } else {
            outputData[0][resultColIndex] = outputData[0][resultColIndex] || resultHeaderName;
        }

        const dataRows = outputData.slice(1); // Skip header
        
        // 1. Sort by Time (if valid) to prioritize "Original"
        const rowsWithIndex = dataRows.map((row, idx) => ({ row, originalIndex: idx }));
        
        // Try parse date
        rowsWithIndex.sort((a, b) => {
          const timeA = new Date(a.row[timeColIndex]).getTime();
          const timeB = new Date(b.row[timeColIndex]).getTime();
          if (!isNaN(timeA) && !isNaN(timeB)) {
             return timeA - timeB; // Ascending: Oldest first
          }
          return 0; // Keep original order if no date
        });

        // Helper to clean content
        const cleanContent = (text: string): string => {
          if (!text) return "";
          let cleaned = String(text);
          excludedTexts.forEach(exText => {
            if (exText) {
              // Replace all occurrences of the excluded text
              // split-join is a safe alternative to replaceAll for older environments/configs without regex escaping
              cleaned = cleaned.split(exText).join('');
            }
          });
          return cleaned;
        };

        const uniqueContents: { rawText: string, cleanText: string, rowIndex: number }[] = [];
        let dups = 0;
        let origs = 0;
        
        const BATCH_SIZE = 100;
        
        for (let i = 0; i < rowsWithIndex.length; i++) {
            const currentItem = rowsWithIndex[i];
            const rawText = String(currentItem.row[contentColIndex] || "");
            const processedText = cleanContent(rawText);
            
            // If content is empty after cleaning, mark as Empty/Skip
            if (!processedText.trim()) {
                currentItem.row[resultColIndex] = "空内容";
                continue;
            }

            let isDuplicate = false;
            let similarTo = -1;

            // Check against accepted originals
            for (let j = 0; j < uniqueContents.length; j++) {
                const comparison = uniqueContents[j];
                // Compare CLEANED texts
                const similarity = calculateSimilarity(processedText, comparison.cleanText);
                
                if (similarity >= threshold) {
                    isDuplicate = true;
                    similarTo = comparison.rowIndex; 
                    break;
                }
            }

            if (isDuplicate) {
                currentItem.row[resultColIndex] = "重复内容";
                dups++;
            } else {
                currentItem.row[resultColIndex] = "原创";
                uniqueContents.push({ rawText: rawText, cleanText: processedText, rowIndex: i });
                origs++;
            }

            // Update progress every batch
            if (i % BATCH_SIZE === 0) {
                setState(prev => ({
                    ...prev,
                    stats: {
                        ...prev.stats,
                        processedRows: i + 1,
                        duplicatesFound: dups,
                        originalsFound: origs
                    }
                }));
                // Yield to main thread
                await new Promise(r => setTimeout(r, 0));
            }
        }

        // Add header back
        const finalData = [outputData[0], ...rowsWithIndex.map(item => item.row)];

        setState(prev => ({
          ...prev,
          rawData: finalData,
          status: DetectionStatus.COMPLETED,
          stats: {
            ...prev.stats,
            processedRows: rowsWithIndex.length,
            duplicatesFound: dups,
            originalsFound: origs,
            endTime: Date.now()
          }
        }));
        
        addLog(`检测完成! 发现 ${dups} 条重复内容, ${origs} 条原创内容。`, 'success');

      } catch (err: any) {
        addLog(`检测过程中出错: ${err.message}`, 'error');
        setState(prev => ({ ...prev, status: DetectionStatus.READY }));
      }
    }, 100);
  };

  const handleSave = () => {
    if (!state.fileName) return;
    const namePart = state.fileName.substring(0, state.fileName.lastIndexOf('.'));
    const dateStr = new Date().toISOString().slice(0,19).replace(/[:T]/g, "-");
    const newName = `${namePart}_checked_${dateStr}.xlsx`;
    
    addLog(`正在保存结果至 ${newName}...`, 'info');
    saveExcelFile(state.rawData, newName);
    addLog(`文件已下载!`, 'success');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Top Bar */}
      <header className="bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/icon.png" alt="原创评论检测" className="w-8 h-8 rounded-lg object-cover" />
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">原创评论检测</h1>
              <p className="text-xs text-slate-500">Powered By Marco</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium bg-green-50 text-green-700 px-3 py-1.5 rounded-full border border-green-100 shadow-sm">
            <ShieldCheck size={14} />
            <span>离线安全模式已开启</span>
            <WifiOff size={14} className="ml-1 opacity-50"/>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Configuration Steps */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stepper Overview */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-slate-700">流程进度</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1 text-slate-600">
                  {state.fileName ? <CheckCircle size={16} className="text-green-600"/> : <CircleDot size={16} className="text-blue-600"/>}
                  <span>选择文件</span>
                </div>
                <div className="flex items-center gap-1 text-slate-600">
                  {state.status !== DetectionStatus.IDLE ? <CheckCircle size={16} className="text-green-600"/> : <Circle size={16} className="text-slate-400"/>}
                  <span>设置参数</span>
                </div>
                <div className="flex items-center gap-1 text-slate-600">
                  {state.headers.length > 0 ? <CheckCircle size={16} className="text-green-600"/> : <Circle size={16} className="text-slate-400"/>}
                  <span>配置列</span>
                </div>
                <div className="flex items-center gap-1 text-slate-600">
                  {state.status === DetectionStatus.COMPLETED ? <CheckCircle size={16} className="text-green-600"/> : <Circle size={16} className="text-slate-400"/>}
                  <span>检测与保存</span>
                </div>
              </div>
            </div>
          </div>
          <Step1FileSelect 
            onFileSelect={handleFileSelect} 
            fileName={state.fileName} 
          />
          
          <Step2Config 
            threshold={state.threshold}
            setThreshold={(val) => setState(s => ({...s, threshold: val}))}
            excludedTexts={state.excludedTexts}
            setExcludedTexts={(texts) => setState(s => ({...s, excludedTexts: texts}))}
            disabled={state.status === DetectionStatus.IDLE || state.status === DetectionStatus.LOADING}
          />
          
          <Step3Columns 
            headers={state.headers}
            contentColIndex={state.contentColIndex}
            timeColIndex={state.timeColIndex}
            resultColIndex={state.resultColIndex}
            setContentCol={(idx) => setState(s => ({...s, contentColIndex: idx}))}
            setTimeCol={(idx) => setState(s => ({...s, timeColIndex: idx}))}
            setResultCol={(idx) => setState(s => ({...s, resultColIndex: idx}))}
            disabled={state.status === DetectionStatus.IDLE || state.status === DetectionStatus.LOADING}
          />

          <Step4Process 
            status={state.status}
            stats={state.stats}
            onStart={runDetection}
            onSave={handleSave}
            canStart={state.status === DetectionStatus.READY || state.status === DetectionStatus.COMPLETED}
          />
        </div>

        {/* Right Column: Logs */}
        <div className="lg:col-span-1">
          <div className="sticky top-8">
             <LogPanel logs={state.logs} />
             
             <div className="mt-6 bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800">
               <h4 className="font-semibold mb-2">使用小贴士</h4>
               <ul className="list-disc list-inside space-y-1 text-blue-700/80">
                 <li>配置已自动保存，下次打开可直接使用。</li>
                 <li>高阈值 (95%+) 适合筛选几乎完全复制的内容。</li>
                 <li>检测前请确保时间列格式正确，否则无法正确判断原创顺序。</li>
                 <li>"排除干扰文案" 可以有效防止因固定格式（如统一结尾）导致的误判。</li>
               </ul>
             </div>
          </div>
        </div>

      </div>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/70 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-4 text-xs text-slate-500 flex justify-between">
          <span>原创评论检测 v1.0.0 · Powered By Marco</span>
          <span>© 2025</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
