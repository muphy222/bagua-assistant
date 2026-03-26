'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { HexagramInfo, ChangedHexagram, HexagramAdvice } from '@/types';
import { getInterpretation } from '@/lib/interpretations';
import { getTempResult, clearTempResult, formatFullTime } from '@/lib/storage';
import HexagramDisplay from '@/components/HexagramDisplay';
import ResultCard from '@/components/ResultCard';
import Link from 'next/link';

// AI 解读类型
interface AIInterpretation {
  situation: string;
  contradiction: string;
  advice: string;
  avoid: string;
  summary: string;
  _mock?: boolean;
  _message?: string;
}

// 结果内容组件
function ResultContent() {
  const router = useRouter();
  
  const [data, setData] = useState<{
    question: string;
    time: string;
    mainHex: HexagramInfo;
    changedHex: ChangedHexagram | null;
  } | null>(null);
  
  const [interpretation, setInterpretation] = useState<{
    summary: string;
    detail: string;
    advice: HexagramAdvice;
  } | null>(null);

  // AI 解读状态
  const [aiInterpretation, setAiInterpretation] = useState<AIInterpretation | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 从临时存储获取解卦数据
    const tempResult = getTempResult();
    
    if (tempResult) {
      setData(tempResult);
      
      // 获取本地解释
      const interp = getInterpretation(tempResult.mainHex.hexagram.name);
      setInterpretation({
        summary: interp.summary,
        detail: interp.detail,
        advice: interp.advice,
      });

      // 调用 AI 解读
      fetchAIInterpretation(tempResult);
      
      // 清除临时结果
      clearTempResult();
    }
    
    setLoading(false);
  }, []);

  // 调用 AI 解读 API
  const fetchAIInterpretation = async (resultData: {
    question: string;
    mainHex: HexagramInfo;
    changedHex: ChangedHexagram | null;
  }) => {
    setAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch('/api/interpret', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userQuestion: resultData.question,
          hexagramName: resultData.mainHex.hexagram.name,
          changedHexagramName: resultData.changedHex?.hexagram.name || '',
          movingLines: resultData.mainHex.yaos.filter(y => y.isMoving).map(y => y.position),
          guaCi: resultData.mainHex.hexagram.guaCi,
          plainExplanation: getInterpretation(resultData.mainHex.hexagram.name).summary,
        }),
      });

      if (!response.ok) {
        throw new Error('AI 解读请求失败');
      }

      const data = await response.json();
      setAiInterpretation(data);
    } catch (error) {
      console.error('AI 解读失败:', error);
      setAiError('AI 解读服务暂时不可用');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-ink-200 border-t-cinnabar-500 rounded-full mx-auto mb-4"></div>
          <p className="text-ink-500">正在解卦...</p>
        </div>
      </div>
    );
  }

  if (!data || !interpretation) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-ink-500 mb-4">暂无解卦数据</p>
          <Link href="/" className="btn-primary inline-block">
            返回首页起卦
          </Link>
        </div>
      </div>
    );
  }

  const { question, time, mainHex, changedHex } = data;
  const movingYaos = mainHex.yaos.filter(y => y.isMoving);

  return (
    <div className="space-y-6">
      {/* 基本信息卡片 */}
      <ResultCard 
        title="起卦信息" 
        icon="📋" 
        variant="default"
      >
        <div className="space-y-3">
          <div>
            <span className="text-xs text-ink-400 block mb-1">您的问题</span>
            <p className="text-ink-800 font-medium text-lg">{question}</p>
          </div>
          <div className="flex items-center gap-6 text-sm text-ink-500">
            <span>起卦时间：{formatFullTime(time)}</span>
            <span>动爻数量：{movingYaos.length} 个</span>
          </div>
        </div>
      </ResultCard>

      {/* 卦象展示区域 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* 本卦 */}
        <ResultCard 
          title="本卦（主卦）" 
          icon="☯️" 
          variant="primary"
        >
          <HexagramDisplay
            yaos={mainHex.yaos}
            hexagram={mainHex.hexagram}
            trigrams={{
              upper: mainHex.upperTrigram,
              lower: mainHex.lowerTrigram,
            }}
            showLabels={true}
            highlightMoving={true}
            size="md"
            showWuxing={true}
          />
        </ResultCard>

        {/* 之卦 */}
        {changedHex ? (
          <ResultCard 
            title="之卦（变卦）" 
            icon="🔄" 
            variant="success"
          >
            <HexagramDisplay
              yaos={changedHex.yaos}
              hexagram={changedHex.hexagram}
              trigrams={{
                upper: changedHex.upperTrigram,
                lower: changedHex.lowerTrigram,
              }}
              showLabels={true}
              highlightMoving={false}
              size="md"
              showWuxing={true}
              changeHint={`${movingYaos.map(y => `第${y.position}爻`).join('、')} 阴阳互变`}
            />
          </ResultCard>
        ) : (
          <ResultCard 
            title="之卦（变卦）" 
            icon="🔄" 
            variant="default"
          >
            <div className="text-center py-8 text-ink-400">
              <div className="text-4xl mb-3">⚪</div>
              <p>静卦无动爻</p>
              <p className="text-sm mt-1">本卦即为主卦，无需变卦</p>
            </div>
          </ResultCard>
        )}
      </div>

      {/* 卦辞解释 */}
      <ResultCard 
        title="卦辞原文" 
        icon="📜" 
        variant="default"
        collapsible={true}
        defaultExpanded={false}
      >
        <div className="text-center py-4">
          <p className="font-serif-zh text-xl text-ink-800 leading-relaxed">
            「{mainHex.hexagram.guaCi}」
          </p>
          <p className="text-sm text-ink-400 mt-3">
            ——《周易》{mainHex.hexagram.name}
          </p>
        </div>
      </ResultCard>

      {/* AI 现代解读 */}
      <ResultCard 
        title="AI 现代解读" 
        icon="🤖" 
        variant="info"
        headerExtra={
          aiLoading ? (
            <span className="flex items-center gap-1 text-xs text-blue-500">
              <svg className="animate-spin w-3 h-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              生成中...
            </span>
          ) : aiInterpretation?._mock ? (
            <span className="text-xs text-ink-400">演示数据</span>
          ) : null
        }
      >
        {aiLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin w-10 h-10 border-4 border-blue-200 border-t-blue-500 rounded-full mx-auto mb-3"></div>
            <p className="text-sm text-ink-400">AI 正在分析卦象...</p>
          </div>
        ) : aiError ? (
          <div className="text-center py-6">
            <p className="text-sm text-ink-500 mb-3">{aiError}</p>
            <button 
              onClick={() => fetchAIInterpretation(data)}
              className="text-sm text-blue-600 hover:text-blue-700 underline"
            >
              重试
            </button>
          </div>
        ) : aiInterpretation ? (
          <div className="space-y-5">
            {/* 使用演示数据提示 */}
            {aiInterpretation._mock && aiInterpretation._message && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">
                💡 {aiInterpretation._message}
              </div>
            )}

            {/* 当前局势 */}
            <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100">
              <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                <span>🎯</span>
                <span>当前局势</span>
              </h4>
              <p className="text-sm text-ink-600 leading-relaxed">
                {aiInterpretation.situation}
              </p>
            </div>

            {/* 核心矛盾 */}
            <div className="bg-purple-50/50 rounded-lg p-4 border border-purple-100">
              <h4 className="font-medium text-purple-800 mb-2 flex items-center gap-2">
                <span>⚡</span>
                <span>核心矛盾</span>
              </h4>
              <p className="text-sm text-ink-600 leading-relaxed">
                {aiInterpretation.contradiction}
              </p>
            </div>

            {/* 行动建议 */}
            <div className="bg-jade-50/50 rounded-lg p-4 border border-jade-100">
              <h4 className="font-medium text-jade-800 mb-2 flex items-center gap-2">
                <span>✅</span>
                <span>行动建议</span>
              </h4>
              <p className="text-sm text-ink-600 leading-relaxed">
                {aiInterpretation.advice}
              </p>
            </div>

            {/* 应避免 */}
            <div className="bg-cinnabar-50/50 rounded-lg p-4 border border-cinnabar-100">
              <h4 className="font-medium text-cinnabar-800 mb-2 flex items-center gap-2">
                <span>⚠️</span>
                <span>应避免</span>
              </h4>
              <p className="text-sm text-ink-600 leading-relaxed">
                {aiInterpretation.avoid}
              </p>
            </div>

            {/* 一句话总结 */}
            <div className="bg-gold-50/50 rounded-lg p-4 border border-gold-100">
              <h4 className="font-medium text-gold-800 mb-2 flex items-center gap-2">
                <span>💡</span>
                <span>一句话总结</span>
              </h4>
              <p className="text-sm text-ink-700 font-medium leading-relaxed">
                「{aiInterpretation.summary}」
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-sm text-ink-400">AI 解读加载失败</p>
          </div>
        )}
      </ResultCard>

      {/* 传统白话解释 */}
      <ResultCard 
        title="传统白话解释" 
        icon="📖" 
        variant="default"
        collapsible={true}
        defaultExpanded={false}
      >
        <div className="space-y-4">
          <div className="bg-ink-50/50 rounded-lg p-4">
            <span className="text-xs text-ink-500 block mb-1">核心含义</span>
            <p className="text-ink-700">{interpretation.summary}</p>
          </div>
          <p className="text-ink-600 leading-relaxed text-sm">
            {interpretation.detail}
          </p>
        </div>
      </ResultCard>

      {/* 各方面建议 */}
      <ResultCard 
        title="各方面建议" 
        icon="🎯" 
        variant="success"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          {/* 事业 */}
          <div className="bg-jade-50/50 rounded-lg p-4 border border-jade-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">💼</span>
              <span className="font-medium text-jade-800">事业建议</span>
            </div>
            <p className="text-sm text-ink-600 leading-relaxed">
              {interpretation.advice.career}
            </p>
          </div>

          {/* 感情 */}
          <div className="bg-pink-50/50 rounded-lg p-4 border border-pink-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">💕</span>
              <span className="font-medium text-pink-800">感情建议</span>
            </div>
            <p className="text-sm text-ink-600 leading-relaxed">
              {interpretation.advice.relationship}
            </p>
          </div>

          {/* 财运 */}
          <div className="bg-gold-50/50 rounded-lg p-4 border border-gold-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">💰</span>
              <span className="font-medium text-gold-800">财运建议</span>
            </div>
            <p className="text-sm text-ink-600 leading-relaxed">
              {interpretation.advice.wealth}
            </p>
          </div>

          {/* 决策 */}
          <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🤔</span>
              <span className="font-medium text-blue-800">决策建议</span>
            </div>
            <p className="text-sm text-ink-600 leading-relaxed">
              {interpretation.advice.decision}
            </p>
          </div>
        </div>
      </ResultCard>

      {/* 风险提示 */}
      <ResultCard 
        title="风险提示" 
        icon="⚠️" 
        variant="danger"
      >
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-cinnabar-100 flex items-center justify-center text-cinnabar-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <div>
            <p className="text-sm text-ink-700 leading-relaxed">
              {interpretation.advice.risk}
            </p>
            <p className="text-xs text-ink-400 mt-3">
              温馨提示：解卦结果仅供参考，人生决策还需结合实际情况，理性判断。
            </p>
          </div>
        </div>
      </ResultCard>

      {/* 底部操作 */}
      <div className="flex justify-center gap-4 pt-6">
        <Link 
          href="/" 
          className="btn-primary"
        >
          再起一卦
        </Link>
        <button 
          onClick={() => window.print()}
          className="btn-secondary"
        >
          打印/保存结果
        </button>
      </div>
    </div>
  );
}

// 加载中组件
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-4 border-ink-200 border-t-cinnabar-500 rounded-full mx-auto mb-4"></div>
        <p className="text-ink-500">加载中...</p>
      </div>
    </div>
  );
}

// 主页面组件
export default function ResultPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#faf9f7] to-[#f5f3f0]">
      {/* 顶部装饰线 */}
      <div className="h-1 bg-gradient-to-r from-transparent via-ink-300 to-transparent" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回重新起卦
          </Link>
        </div>

        {/* 页面标题 */}
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="h-px w-12 bg-ink-300" />
            <span className="mx-4 text-ink-400 text-sm tracking-[0.3em]">解卦结果</span>
            <div className="h-px w-12 bg-ink-300" />
          </div>
          <h1 className="font-serif-zh text-3xl sm:text-4xl font-semibold text-ink-900 tracking-[0.1em]">
            八卦解卦详情
          </h1>
        </header>

        <Suspense fallback={<LoadingFallback />}>
          <ResultContent />
        </Suspense>

        {/* 底部说明 */}
        <footer className="mt-16 pt-8 border-t border-ink-200 text-center">
          <p className="text-xs text-ink-400 leading-relaxed">
            本工具仅供文化研究使用，旨在传承和弘扬中华传统文化<br />
            八卦解卦是中国古代哲学思想的体现，请理性看待
          </p>
        </footer>
      </div>
    </main>
  );
}
