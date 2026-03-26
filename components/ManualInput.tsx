'use client';

import { Yao, YaoValue } from '@/types';
import { useState, useEffect } from 'react';
import YaoDisplay from './YaoDisplay';

interface ManualInputProps {
  value: Yao[];
  onChange: (yaos: Yao[]) => void;
}

/**
 * 手动输入六爻组件
 * 允许用户手动设置每一爻的阴阳属性和动爻状态
 */
export default function ManualInput({ value, onChange }: ManualInputProps) {
  const [yaos, setYaos] = useState<Yao[]>(value);

  useEffect(() => {
    setYaos(value);
  }, [value]);

  /**
   * 切换爻的阴阳属性
   * 0（阴）↔ 1（阳）
   */
  const toggleYinYang = (index: number) => {
    const newYaos = [...yaos];
    newYaos[index] = {
      ...newYaos[index],
      value: (newYaos[index].value === 1 ? 0 : 1) as YaoValue,
    };
    setYaos(newYaos);
    onChange(newYaos);
  };

  /**
   * 切换爻的动静状态
   */
  const toggleMoving = (index: number) => {
    const newYaos = [...yaos];
    newYaos[index] = {
      ...newYaos[index],
      isMoving: !newYaos[index].isMoving,
    };
    setYaos(newYaos);
    onChange(newYaos);
  };

  /**
   * 重置为默认状态（全阳爻，无动爻）
   */
  const reset = () => {
    const defaultYaos: Yao[] = Array.from({ length: 6 }, (_, i) => ({
      position: i + 1,
      value: 1,
      isMoving: false,
    }));
    setYaos(defaultYaos);
    onChange(defaultYaos);
  };

  /**
   * 随机生成六爻
   */
  const randomize = () => {
    const randomYaos: Yao[] = Array.from({ length: 6 }, (_, i) => ({
      position: i + 1,
      value: (Math.random() > 0.5 ? 1 : 0) as YaoValue,
      isMoving: Math.random() > 0.75,
    }));
    setYaos(randomYaos);
    onChange(randomYaos);
  };

  const positionNames = ['上爻', '五爻', '四爻', '三爻', '二爻', '初爻'];

  return (
    <div className="bg-white rounded-lg border border-ink-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-serif-zh text-ink-800">手动设定六爻</h3>
        <div className="flex gap-2">
          <button
            onClick={randomize}
            className="px-3 py-1.5 text-sm text-ink-600 hover:text-ink-800 border border-ink-200 rounded hover:border-ink-400 transition-colors"
          >
            随机
          </button>
          <button
            onClick={reset}
            className="px-3 py-1.5 text-sm text-ink-600 hover:text-ink-800 border border-ink-200 rounded hover:border-ink-400 transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {yaos.map((yao, index) => (
          <div 
            key={yao.position}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-ink-50 transition-colors"
          >
            <span className="text-sm text-ink-500 w-12">{positionNames[index]}</span>
            
            <div className="flex items-center gap-4">
              {/* 爻显示 - 点击切换阴阳 */}
              <button
                onClick={() => toggleYinYang(index)}
                className="focus:outline-none"
                title="点击切换阴阳"
              >
                <YaoDisplay yao={yao} size="md" />
              </button>

              {/* 动爻开关 */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={yao.isMoving}
                  onChange={() => toggleMoving(index)}
                  className="w-4 h-4 rounded border-ink-300 text-cinnabar-600 focus:ring-cinnabar-500"
                />
                <span className={`text-sm ${yao.isMoving ? 'text-cinnabar-600' : 'text-ink-400'}`}>
                  动爻
                </span>
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-ink-100 text-xs text-ink-400">
        <p>提示：点击爻线可切换阴阳，勾选"动爻"标记变爻</p>
      </div>
    </div>
  );
}
