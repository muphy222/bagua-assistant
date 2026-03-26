'use client';

import { Yao, Hexagram, Trigram } from '@/types';
import YaoDisplay from './YaoDisplay';

interface HexagramDisplayProps {
  yaos: Yao[];
  hexagram?: Hexagram;
  trigrams?: {
    upper: Trigram;
    lower: Trigram;
  };
  showLabels?: boolean;
  interactive?: boolean;
  onYaoClick?: (index: number) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  /** 是否高亮动爻 */
  highlightMoving?: boolean;
  /** 标题 */
  title?: string;
  /** 副标题 */
  subtitle?: string;
  /** 是否显示卦辞 */
  showGuaCi?: boolean;
  /** 是否显示五行信息 */
  showWuxing?: boolean;
  /** 变爻提示 */
  changeHint?: string;
}

/**
 * 卦象显示组件
 * 显示完整的六爻卦象，包括六爻图形、卦名、卦辞等信息
 */
export default function HexagramDisplay({
  yaos,
  hexagram,
  trigrams,
  showLabels = false,
  interactive = false,
  onYaoClick,
  size = 'md',
  className = '',
  highlightMoving = true,
  title,
  subtitle,
  showGuaCi = false,
  showWuxing = false,
  changeHint,
}: HexagramDisplayProps) {
  // 爻的位置名称（从下到上）
  const positionNames = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

  // 获取动爻位置
  const movingPositions = yaos.filter(y => y.isMoving).map(y => y.position);

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* 标题区域 */}
      {(title || hexagram) && (
        <div className="mb-6 text-center">
          {title && (
            <span className="inline-block px-3 py-1 mb-3 text-xs font-medium text-cinnabar-600 bg-cinnabar-50 rounded-full">
              {title}
            </span>
          )}
          {hexagram && (
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-3xl font-serif-zh font-semibold text-ink-900">
                {hexagram.name}
              </span>
              {trigrams && (
                <span className="text-2xl text-ink-400">
                  {trigrams.upper.symbol}{trigrams.lower.symbol}
                </span>
              )}
            </div>
          )}
          {subtitle && (
            <p className="text-sm text-ink-500">{subtitle}</p>
          )}
          {changeHint && (
            <p className="mt-2 text-xs text-jade-600 bg-jade-50 px-3 py-1 rounded-full inline-block">
              {changeHint}
            </p>
          )}
        </div>
      )}

      {/* 六爻显示（从上到下显示，但数组是从下至上） */}
      <div className="flex flex-col gap-3">
        {yaos.map((yao, index) => (
          <div 
            key={yao.position} 
            className={`
              flex items-center gap-4 p-2 rounded-lg transition-colors
              ${highlightMoving && yao.isMoving ? 'bg-cinnabar-50/50' : ''}
            `}
          >
            {/* 位置标签 */}
            {showLabels && (
              <span className={`
                text-xs w-12 text-right
                ${yao.isMoving ? 'text-cinnabar-600 font-medium' : 'text-ink-400'}
              `}>
                {positionNames[5 - index]}
              </span>
            )}
            
            {/* 爻 */}
            <YaoDisplay
              yao={yao}
              size={size}
              interactive={interactive}
              onClick={() => onYaoClick?.(5 - index)}
            />

            {/* 动爻标记 */}
            {yao.isMoving && (
              <span className="text-xs text-cinnabar-600 font-medium px-2 py-0.5 bg-cinnabar-50 rounded">
                动
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 动爻位置汇总 */}
      {movingPositions.length > 0 && (
        <div className="mt-4 text-center">
          <span className="text-sm text-ink-500">
            动爻：
            <span className="text-cinnabar-600 font-medium">
              第{movingPositions.join('、')}爻
            </span>
          </span>
        </div>
      )}

      {/* 卦辞显示 */}
      {showGuaCi && hexagram && (
        <div className="mt-6 pt-6 border-t border-ink-100 w-full">
          <p className="text-center text-sm text-ink-600 leading-relaxed italic">
            「{hexagram.guaCi}」
          </p>
        </div>
      )}

      {/* 五行信息显示 */}
      {showWuxing && trigrams && (
        <div className="mt-4 pt-4 border-t border-ink-100 w-full">
          <div className="flex items-center justify-center gap-6 text-sm">
            <div className="text-center">
              <span className="text-xs text-ink-400 block">上卦</span>
              <span className="font-medium text-ink-700">
                {trigrams.upper.name}
              </span>
              <span className="text-xs text-ink-500 ml-1">
                ({trigrams.upper.nature}·{trigrams.upper.element})
              </span>
            </div>
            <div className="text-ink-300">|</div>
            <div className="text-center">
              <span className="text-xs text-ink-400 block">下卦</span>
              <span className="font-medium text-ink-700">
                {trigrams.lower.name}
              </span>
              <span className="text-xs text-ink-500 ml-1">
                ({trigrams.lower.nature}·{trigrams.lower.element})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 图例 */}
      <div className="mt-6 flex items-center gap-6 text-xs text-ink-400">
        <div className="flex items-center gap-2">
          <div className="w-8 h-1 rounded-full bg-ink-800" />
          <span>阳爻</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1 w-8">
            <div className="flex-1 h-1 rounded-full bg-ink-800" />
            <div className="flex-1 h-1 rounded-full bg-ink-800" />
          </div>
          <span>阴爻</span>
        </div>
        {highlightMoving && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-1 rounded-full bg-ink-800 ring-2 ring-cinnabar-500" />
            <span>动爻</span>
          </div>
        )}
      </div>
    </div>
  );
}
