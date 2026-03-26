'use client';

import { useState } from 'react';

interface ResultCardProps {
  /** 卡片标题 */
  title: string;
  /** 卡片图标（emoji或字符串） */
  icon?: string;
  /** 卡片颜色主题 */
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  /** 是否可折叠 */
  collapsible?: boolean;
  /** 默认是否展开 */
  defaultExpanded?: boolean;
  /** 子元素 */
  children: React.ReactNode;
  /** 额外的CSS类 */
  className?: string;
  /** 标题右侧内容 */
  headerExtra?: React.ReactNode;
}

/**
 * 结果卡片组件
 * 用于解卦结果页的卡片式布局
 */
export default function ResultCard({
  title,
  icon,
  variant = 'default',
  collapsible = false,
  defaultExpanded = true,
  children,
  className = '',
  headerExtra,
}: ResultCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // 颜色主题配置
  const variantStyles = {
    default: {
      border: 'border-ink-100',
      bg: 'bg-white',
      title: 'text-ink-800',
      iconBg: 'bg-ink-50',
    },
    primary: {
      border: 'border-cinnabar-200',
      bg: 'bg-white',
      title: 'text-cinnabar-800',
      iconBg: 'bg-cinnabar-50',
    },
    success: {
      border: 'border-jade-200',
      bg: 'bg-white',
      title: 'text-jade-800',
      iconBg: 'bg-jade-50',
    },
    warning: {
      border: 'border-gold-200',
      bg: 'bg-white',
      title: 'text-gold-800',
      iconBg: 'bg-gold-50',
    },
    danger: {
      border: 'border-cinnabar-200',
      bg: 'bg-cinnabar-50/30',
      title: 'text-cinnabar-800',
      iconBg: 'bg-cinnabar-100',
    },
    info: {
      border: 'border-blue-200',
      bg: 'bg-white',
      title: 'text-blue-800',
      iconBg: 'bg-blue-50',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className={`
      rounded-xl border ${styles.border} ${styles.bg} shadow-zen
      overflow-hidden transition-all duration-300
      ${className}
    `}>
      {/* 卡片头部 */}
      <div 
        className={`
          flex items-center justify-between px-6 py-4
          border-b ${styles.border}
          ${collapsible ? 'cursor-pointer hover:bg-black/[0.02]' : ''}
        `}
        onClick={collapsible ? () => setIsExpanded(!isExpanded) : undefined}
      >
        <div className="flex items-center gap-3">
          {icon && (
            <div className={`
              w-10 h-10 rounded-lg ${styles.iconBg}
              flex items-center justify-center text-xl
            `}>
              {icon}
            </div>
          )}
          <h3 className={`font-serif-zh text-lg font-semibold ${styles.title}`}>
            {title}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {headerExtra}
          
          {collapsible && (
            <button
              className="p-1 text-ink-400 hover:text-ink-600 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
            >
              <svg 
                className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* 卡片内容 */}
      <div className={`
        transition-all duration-300 overflow-hidden
        ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}
      `}>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
