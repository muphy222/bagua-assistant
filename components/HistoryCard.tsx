'use client';

import { HistoryRecord } from '@/types';
import { formatHistoryTime } from '@/lib/storage';

interface HistoryCardProps {
  /** 历史记录 */
  record: HistoryRecord;
  /** 点击回调 */
  onClick?: () => void;
  /** 删除回调 */
  onDelete?: (e: React.MouseEvent) => void;
}

/**
 * 历史记录卡片组件
 * 用于在历史记录列表中展示单个记录
 */
export default function HistoryCard({ record, onClick, onDelete }: HistoryCardProps) {
  // 获取起卦方式显示文本
  const getMethodText = (method: string) => {
    const map: Record<string, string> = {
      random: '随机起卦',
      manual: '手动输入',
      time: '时间起卦',
      number: '数字起卦',
    };
    return map[method] || '随机起卦';
  };

  return (
    <div 
      className="
        bg-white rounded-xl border border-ink-100 p-5
        hover:shadow-zen-hover hover:border-ink-200
        transition-all duration-200 cursor-pointer
        group
      "
      onClick={onClick}
    >
      {/* 头部：时间和操作 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-400">
            {formatHistoryTime(record.createdAt)}
          </span>
          <span className="text-xs text-ink-300">·</span>
          <span className="text-xs text-ink-400">
            {getMethodText(record.method)}
          </span>
        </div>
        
        {/* 删除按钮 */}
        {onDelete && (
          <button
            className="
              opacity-0 group-hover:opacity-100
              p-1.5 text-ink-400 hover:text-cinnabar-600
              hover:bg-cinnabar-50 rounded-full
              transition-all duration-200
            "
            onClick={onDelete}
            title="删除记录"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>

      {/* 问题 */}
      <h3 className="font-medium text-ink-800 mb-4 line-clamp-2">
        {record.question}
      </h3>

      {/* 卦象信息 */}
      <div className="flex items-center gap-4">
        {/* 六爻缩略图 */}
        <div className="flex flex-col-reverse gap-0.5">
          {record.yaos.slice().reverse().map((yao, idx) => (
            <div
              key={idx}
              className={`
                w-8 h-1 rounded-sm
                ${yao.value === 1 
                  ? 'bg-ink-800' 
                  : 'bg-gradient-to-r from-ink-800 via-ink-800 via-40% via-transparent via-60% to-ink-800 to-60%'
                }
                ${yao.isMoving ? 'ring-1 ring-cinnabar-500' : ''}
              `}
            />
          ))}
        </div>

        {/* 卦名 */}
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-serif-zh font-semibold text-ink-800">
              {record.mainHexagramName}
            </span>
            {record.changedHexagramName && (
              <>
                <svg className="w-4 h-4 text-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
                <span className="font-serif-zh font-semibold text-jade-700">
                  {record.changedHexagramName}
                </span>
              </>
            )}
          </div>
          
          {/* 动爻信息 */}
          {record.movingYaos.length > 0 && (
            <p className="text-xs text-ink-400 mt-1">
              动爻：{record.movingYaos.join('、')}爻
            </p>
          )}
        </div>

        {/* 箭头图标 */}
        <svg 
          className="w-5 h-5 text-ink-300 group-hover:text-ink-500 transition-colors" 
          fill="none" 
          viewBox="0 0 24 24" 
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </div>
  );
}
