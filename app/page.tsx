'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DivinationMethod, Yao } from '@/types';
import { generateHexagramByRequest } from '@/lib/divination';
import { 
  buildHexagramInfo, 
  calculateChangedHexagram,
} from '@/lib/hexagram';
import { 
  createHistoryRecord, 
  addHistoryRecord,
  saveTempResult,
  hasHistoryRecords,
} from '@/lib/storage';
import HexagramDisplay from '@/components/HexagramDisplay';
import ManualInput from '@/components/ManualInput';

export default function Home() {
  const router = useRouter();
  
  // 表单状态
  const [question, setQuestion] = useState('');
  const [method, setMethod] = useState<DivinationMethod>('random');
  const [manualYaos, setManualYaos] = useState<Yao[]>(
    Array.from({ length: 6 }, (_, i) => ({
      position: i + 1,
      value: 1,
      isMoving: false,
    }))
  );
  const [isLoading, setIsLoading] = useState(false);
  const [hasHistory, setHasHistory] = useState(false);

  // 检查是否有历史记录
  useEffect(() => {
    setHasHistory(hasHistoryRecords());
  }, []);

  // 生成卦象并跳转到结果页
  const generateHexagram = async () => {
    if (!question.trim()) {
      alert('请输入您的问题');
      return;
    }

    setIsLoading(true);
    
    // 模拟起卦延迟，增加仪式感
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      // 1. 生成六爻
      const yaos = generateHexagramByRequest({
        question,
        method,
        manualYaos: method === 'manual' ? manualYaos : undefined,
        timestamp: Date.now(),
      });

      // 2. 识别本卦
      const mainHex = buildHexagramInfo(yaos);

      // 3. 计算变卦（之卦）
      const changedHex = calculateChangedHexagram(yaos);

      // 4. 保存到历史记录
      const record = createHistoryRecord(
        question,
        method,
        yaos,
        mainHex,
        changedHex
      );
      addHistoryRecord(record);

      // 5. 存储临时结果（用于结果页显示）
      saveTempResult({
        question,
        time: new Date().toISOString(),
        mainHex,
        changedHex,
      });

      // 6. 跳转到结果页
      router.push('/result');

    } catch (error) {
      console.error('起卦失败:', error);
      alert('起卦失败，请重试');
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#faf9f7] to-[#f5f3f0]">
      {/* 顶部装饰线 */}
      <div className="h-1 bg-gradient-to-r from-transparent via-ink-300 to-transparent" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* 标题区域 */}
        <header className="text-center mb-16">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="h-px w-12 bg-ink-300" />
            <span className="mx-4 text-ink-400 text-sm tracking-[0.3em]">易学智慧</span>
            <div className="h-px w-12 bg-ink-300" />
          </div>
          
          <h1 className="font-serif-zh text-4xl sm:text-5xl font-semibold text-ink-900 mb-4 tracking-[0.15em]">
            八卦解卦助手
          </h1>
          
          <p className="text-ink-500 text-base sm:text-lg max-w-md mx-auto leading-relaxed">
            基于传统易学文化，以现代方式呈现古老的智慧
          </p>
        </header>

        {/* 历史记录入口 */}
        {hasHistory && (
          <div className="max-w-2xl mx-auto mb-6">
            <Link 
              href="/history"
              className="flex items-center justify-between px-5 py-3 bg-white rounded-xl border border-ink-100 shadow-zen hover:shadow-zen-hover hover:border-ink-200 transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📜</span>
                <span className="text-ink-700">查看历史记录</span>
              </div>
              <svg 
                className="w-5 h-5 text-ink-300 group-hover:text-ink-500 transition-colors" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}

        {/* 主要内容区域 */}
        <div className="max-w-2xl mx-auto">
          {/* 问题输入 */}
          <section className="bg-white rounded-xl shadow-zen p-6 sm:p-8 mb-6">
            <label 
              htmlFor="question" 
              className="block text-sm font-medium text-ink-700 mb-3 tracking-wide"
            >
              您的问题
            </label>
            <textarea
              id="question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="请简要描述您想询问的事情，保持心诚则灵..."
              className="input-zen w-full h-32 resize-none"
            />
            <p className="mt-2 text-xs text-ink-400">
              建议：问题越具体，解卦越有针对性
            </p>
          </section>

          {/* 起卦方式选择 */}
          <section className="bg-white rounded-xl shadow-zen p-6 sm:p-8 mb-6">
            <h2 className="text-sm font-medium text-ink-700 mb-4 tracking-wide">
              起卦方式
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setMethod('random')}
                className={`option-card text-center ${method === 'random' ? 'selected' : ''}`}
              >
                <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-ink-50 flex items-center justify-center text-xl">
                  🎲
                </div>
                <h3 className="font-medium text-ink-800 mb-1">随机起卦</h3>
                <p className="text-xs text-ink-400">由系统随机生成</p>
              </button>

              <button
                onClick={() => setMethod('manual')}
                className={`option-card text-center ${method === 'manual' ? 'selected' : ''}`}
              >
                <div className="w-10 h-10 mx-auto mb-3 rounded-full bg-ink-50 flex items-center justify-center text-xl">
                  ✏️
                </div>
                <h3 className="font-medium text-ink-800 mb-1">手动输入</h3>
                <p className="text-xs text-ink-400">自定义六爻</p>
              </button>
            </div>
          </section>

          {/* 手动输入区域 */}
          {method === 'manual' && (
            <section className="mb-6 animate-fade-in">
              <ManualInput 
                value={manualYaos} 
                onChange={setManualYaos} 
              />
            </section>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-4">
            <button
              onClick={generateHexagram}
              disabled={!question.trim() || isLoading}
              className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  起卦中...
                </span>
              ) : (
                '开始解卦'
              )}
            </button>
          </div>

          {/* 功能说明 */}
          <div className="mt-12 grid sm:grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-ink-50 flex items-center justify-center text-2xl">
                📊
              </div>
              <h3 className="font-medium text-ink-800 mb-1">精准起卦</h3>
              <p className="text-xs text-ink-400">多种起卦方式，还原传统算法</p>
            </div>
            <div className="p-4">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-ink-50 flex items-center justify-center text-2xl">
                📖
              </div>
              <h3 className="font-medium text-ink-800 mb-1">详细解读</h3>
              <p className="text-xs text-ink-400">白话解释，通俗易懂</p>
            </div>
            <div className="p-4">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-ink-50 flex items-center justify-center text-2xl">
                🎯
              </div>
              <h3 className="font-medium text-ink-800 mb-1">实用建议</h3>
              <p className="text-xs text-ink-400">事业感情财运，全方位指导</p>
            </div>
          </div>
        </div>

        {/* 底部说明 */}
        <footer className="mt-20 pt-8 border-t border-ink-200 text-center">
          <p className="text-xs text-ink-400 leading-relaxed">
            本工具仅供文化研究使用，旨在传承和弘扬中华传统文化<br />
            八卦解卦是中国古代哲学思想的体现，请理性看待
          </p>
        </footer>
      </div>
    </main>
  );
}
