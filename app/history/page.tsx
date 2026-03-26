'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { HistoryRecord } from '@/types';
import { 
  getHistoryRecords, 
  deleteHistoryRecord, 
  clearHistoryRecords,
  saveTempResult,
  getHistoryCount,
} from '@/lib/storage';
import HistoryCard from '@/components/HistoryCard';

// 加载中组件
function LoadingState() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="animate-spin w-10 h-10 border-4 border-ink-200 border-t-cinnabar-500 rounded-full mx-auto mb-4"></div>
        <p className="text-ink-400">加载中...</p>
      </div>
    </div>
  );
}

// 空状态组件
function EmptyState() {
  return (
    <div className="text-center py-20">
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ink-50 flex items-center justify-center text-4xl">
        📭
      </div>
      <h3 className="text-lg font-medium text-ink-700 mb-2">暂无历史记录</h3>
      <p className="text-sm text-ink-400 mb-6 max-w-xs mx-auto">
        您还没有进行过解卦，快去首页起一卦吧
      </p>
      <Link href="/" className="btn-primary inline-block">
        去起卦
      </Link>
    </div>
  );
}

// 历史记录列表组件
function HistoryList() {
  const router = useRouter();
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    // 加载历史记录
    const loadRecords = () => {
      const data = getHistoryRecords();
      setRecords(data);
      setLoading(false);
    };

    loadRecords();
  }, []);

  // 查看详情
  const handleViewDetail = (record: HistoryRecord) => {
    // 保存到临时存储
    saveTempResult({
      question: record.question,
      time: record.createdAt,
      mainHex: record.fullResult.mainHex,
      changedHex: record.fullResult.changedHex,
    });
    // 跳转到结果页
    router.push('/result');
  };

  // 删除单条记录
  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('确定要删除这条记录吗？')) {
      const newRecords = deleteHistoryRecord(id);
      setRecords(newRecords);
    }
  };

  // 清空所有记录
  const handleClearAll = () => {
    if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      clearHistoryRecords();
      setRecords([]);
      setShowClearConfirm(false);
    }
  };

  if (loading) {
    return <LoadingState />;
  }

  if (records.length === 0) {
    return <EmptyState />;
  }

  return (
    <>
      {/* 操作栏 */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-ink-500">
          共 <span className="font-medium text-ink-700">{records.length}</span> 条记录
          {records.length >= 20 && (
            <span className="text-ink-400 ml-2">（最多保存20条）</span>
          )}
        </p>
        
        <button
          onClick={() => setShowClearConfirm(true)}
          className="text-sm text-ink-400 hover:text-cinnabar-600 transition-colors"
        >
          清空记录
        </button>
      </div>

      {/* 记录列表 */}
      <div className="space-y-4">
        {records.map((record) => (
          <HistoryCard
            key={record.id}
            record={record}
            onClick={() => handleViewDetail(record)}
            onDelete={(e) => handleDelete(e, record.id)}
          />
        ))}
      </div>

      {/* 清空确认弹窗 */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="font-serif-zh text-lg font-semibold text-ink-800 mb-3">
              确认清空
            </h3>
            <p className="text-sm text-ink-500 mb-6">
              确定要清空所有历史记录吗？此操作不可恢复。
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={handleClearAll}
                className="btn-primary flex-1 bg-cinnabar-600 hover:bg-cinnabar-700"
              >
                确认清空
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// 主页面
export default function HistoryPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#faf9f7] to-[#f5f3f0]">
      {/* 顶部装饰线 */}
      <div className="h-1 bg-gradient-to-r from-transparent via-ink-300 to-transparent" />
      
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* 返回按钮 */}
        <div className="mb-6">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回首页
          </Link>
        </div>

        {/* 页面标题 */}
        <header className="text-center mb-10">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="h-px w-12 bg-ink-300" />
            <span className="mx-4 text-ink-400 text-sm tracking-[0.3em]">历史记录</span>
            <div className="h-px w-12 bg-ink-300" />
          </div>
          <h1 className="font-serif-zh text-3xl sm:text-4xl font-semibold text-ink-900 tracking-[0.1em]">
            解卦历史
          </h1>
          <p className="text-ink-500 mt-3 text-sm">
            查看您最近的解卦记录
          </p>
        </header>

        {/* 历史记录列表 */}
        <Suspense fallback={<LoadingState />}>
          <HistoryList />
        </Suspense>

        {/* 底部说明 */}
        <footer className="mt-16 pt-8 border-t border-ink-200 text-center">
          <p className="text-xs text-ink-400 leading-relaxed">
            历史记录仅保存在您的本地设备中<br />
            清除浏览器数据将导致记录丢失
          </p>
        </footer>
      </div>
    </main>
  );
}
