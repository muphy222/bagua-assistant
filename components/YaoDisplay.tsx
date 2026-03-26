'use client';

import { Yao } from '@/types';

interface YaoDisplayProps {
  yao: Yao;
  onClick?: () => void;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * 爻显示组件
 * 显示单个爻的图形表示（阳爻或阴爻）
 */
export default function YaoDisplay({ 
  yao, 
  onClick, 
  interactive = false,
  size = 'md' 
}: YaoDisplayProps) {
  const sizeClasses = {
    sm: { container: 'w-16 h-2', gap: 'gap-1' },
    md: { container: 'w-24 h-3', gap: 'gap-2' },
    lg: { container: 'w-32 h-4', gap: 'gap-3' },
  };

  const { container, gap } = sizeClasses[size];

  return (
    <div 
      className={`
        flex items-center justify-center
        ${interactive ? 'cursor-pointer hover:opacity-70 transition-opacity' : ''}
      `}
      onClick={onClick}
    >
      {yao.value === 1 ? (
        // 阳爻 — 实线（⚊）
        <div 
          className={`
            ${container} rounded-full bg-ink-800
            ${yao.isMoving ? 'ring-2 ring-cinnabar-500 ring-offset-2' : ''}
            transition-all duration-200
          `}
          title={`${yao.position}爻：阳${yao.isMoving ? '（动）' : ''}`}
        />
      ) : (
        // 阴爻 - - 断线（⚋）
        <div className={`flex ${gap} ${container}`}>
          <div 
            className={`
              flex-1 rounded-full bg-ink-800
              ${yao.isMoving ? 'ring-2 ring-cinnabar-500 ring-offset-2' : ''}
              transition-all duration-200
            `}
          />
          <div 
            className={`
              flex-1 rounded-full bg-ink-800
              ${yao.isMoving ? 'ring-2 ring-cinnabar-500 ring-offset-2' : ''}
              transition-all duration-200
            `}
          />
        </div>
      )}
    </div>
  );
}
