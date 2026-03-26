/**
 * 工具函数集合
 * 提供通用的辅助函数
 */

import { Yao, YaoValue } from '@/types';

/**
 * 延迟函数
 * @param ms 毫秒数
 * @returns Promise
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 生成唯一ID
 * @returns 唯一标识符
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 格式化日期时间
 * @param date 日期对象或时间戳
 * @param format 格式模板
 * @returns 格式化字符串
 */
export function formatDateTime(
  date: Date | number = new Date(),
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string {
  const d = typeof date === 'number' ? new Date(date) : date;
  
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hour = String(d.getHours()).padStart(2, '0');
  const minute = String(d.getMinutes()).padStart(2, '0');
  const second = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second);
}

/**
 * 将爻数组转换为可视化字符串
 * @param yaos 六爻数组
 * @returns 可视化字符串
 */
export function yaosToVisualString(yaos: Yao[]): string {
  const symbols = ['⚋', '⚊']; // 阴爻、阳爻
  const lines: string[] = [];
  
  // 从上往下显示
  for (let i = 5; i >= 0; i--) {
    const yao = yaos[i];
    const symbol = symbols[yao.value];
    const moving = yao.isMoving ? ' ○' : '';
    lines.push(`${symbol}${moving}`);
  }
  
  return lines.join('\n');
}

/**
 * 将六爻数组转换为简短表示
 * 例如：[1,0,1,1,0,0] 表示为 "101100"
 * @param yaos 六爻数组
 * @returns 二进制字符串（从下到上）
 */
export function yaosToBinaryString(yaos: Yao[]): string {
  return yaos.map(y => y.value).join('');
}

/**
 * 将二进制字符串转换为爻数组
 * @param binary 6位二进制字符串
 * @returns 六爻数组（从下到上）
 */
export function binaryStringToYaos(binary: string): Yao[] {
  if (binary.length !== 6 || !/^[01]+$/.test(binary)) {
    throw new Error('输入必须是6位二进制字符串');
  }
  
  return binary.split('').map((bit, index) => ({
    position: index + 1,
    value: parseInt(bit) as YaoValue,
    isMoving: false,
  }));
}

/**
 * 深拷贝对象
 * @param obj 原始对象
 * @returns 拷贝后的对象
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * 截断文本
 * @param text 原文本
 * @param maxLength 最大长度
 * @param suffix 后缀
 * @returns 截断后的文本
 */
export function truncateText(
  text: string,
  maxLength: number,
  suffix: string = '...'
): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + suffix;
}

/**
 * 防抖函数
 * @param fn 原函数
 * @param delay 延迟毫秒
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * 节流函数
 * @param fn 原函数
 * @param limit 限制毫秒
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
