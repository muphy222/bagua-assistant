/**
 * 八卦规则引擎 - 起卦与计算模块
 * 
 * 功能：
 * - 随机起卦
 * - 时间起卦
 * - 数字起卦
 * - 动爻生成
 * - 六爻数组操作
 */

import { Yao, YaoValue, SixYao, DivinationMethod, DivinationRequest } from '@/types';

// ============================================
// 常量定义
// ============================================

/** 大衍之数五十 */
export const DAYAN_NUMBER = 50;

/** 其用四十有九 */
export const DAYAN_USE = 49;

/** 爻的最小值（老阴） */
export const YAO_MIN = 6;

/** 爻的最大值（老阳） */
export const YAO_MAX = 9;

/** 少阴数值 */
export const YAO_YIN = 8;

/** 少阳数值 */
export const YAO_YANG = 7;

/** 老阴数值（动爻） */
export const YAO_OLD_YIN = 6;

/** 老阳数值（动爻） */
export const YAO_OLD_YANG = 9;

// ============================================
// 基础工具函数
// ============================================

/**
 * 生成指定范围内的随机整数
 * @param min 最小值（包含）
 * @param max 最大值（包含）
 * @returns 随机整数
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * 将数字转换为爻（根据大衍之数规则）
 * 
 * 规则：
 * - 6：老阴（阴动爻）-> 0，动爻
 * - 7：少阳 -> 1，静爻
 * - 8：少阴 -> 0，静爻
 * - 9：老阳（阳动爻）-> 1，动爻
 * 
 * @param num 数字（6-9）
 * @returns Yao对象
 */
export function numberToYao(num: number): { value: YaoValue; isMoving: boolean } {
  switch (num) {
    case 6: // 老阴
      return { value: 0, isMoving: true };
    case 7: // 少阳
      return { value: 1, isMoving: false };
    case 8: // 少阴
      return { value: 0, isMoving: false };
    case 9: // 老阳
      return { value: 1, isMoving: true };
    default:
      throw new Error(`无效的爻数值: ${num}，必须是6-9之间`);
  }
}

/**
 * 将爻值转换为数字表示
 * @param value 爻值
 * @param isMoving 是否动爻
 * @returns 数字（6-9）
 */
export function yaoToNumber(value: YaoValue, isMoving: boolean): number {
  if (value === 1) {
    return isMoving ? YAO_OLD_YANG : YAO_YANG; // 9 或 7
  } else {
    return isMoving ? YAO_OLD_YIN : YAO_YIN; // 6 或 8
  }
}

// ============================================
// 起卦函数
// ============================================

/**
 * 模拟大衍之数起卦法（三变成爻）
 * 
 * 传统方法：
 * 1. 将49根蓍草随机分成两份
 * 2. 挂一（取出一根）
 * 3. 揲四（每四根一数）
 * 4. 归奇（将余数放在一起）
 * 5. 重复三次得到一爻
 * 
 * 简化模拟：直接生成6-9的随机数，但保持概率分布：
 * - 老阴(6)：1/16
 * - 少阳(7)：5/16
 * - 少阴(8)：7/16
 * - 老阳(9)：3/16
 * 
 * @returns 爻数值（6-9）
 */
export function generateYaoByDayan(): number {
  // 模拟大衍之数的概率分布
  const rand = Math.random();
  if (rand < 1/16) return YAO_OLD_YIN;      // 6: 老阴
  if (rand < 6/16) return YAO_YANG;          // 7: 少阳
  if (rand < 13/16) return YAO_YIN;          // 8: 少阴
  return YAO_OLD_YANG;                       // 9: 老阳
}

/**
 * 生成单爻（随机方式）
 * @param position 爻位（1-6）
 * @returns Yao对象
 */
export function generateSingleYao(position: number): Yao {
  const num = generateYaoByDayan();
  const { value, isMoving } = numberToYao(num);
  return {
    position,
    value,
    isMoving,
  };
}

/**
 * 随机起卦 - 生成六爻
 * 使用大衍之数模拟算法
 * 
 * @returns 六爻数组（从下到上，索引0是初爻）
 */
export function generateRandomHexagram(): Yao[] {
  const yaos: Yao[] = [];
  for (let i = 1; i <= 6; i++) {
    yaos.push(generateSingleYao(i));
  }
  return yaos;
}

/**
 * 时间起卦法
 * 
 * 规则：
 * - 上卦 = (年 + 月 + 日) % 8，余数为0取8
 * - 下卦 = (年 + 月 + 日 + 时) % 8，余数为0取8
 * - 动爻 = (年 + 月 + 日 + 时) % 6，余数为0取6
 * 
 * @param timestamp 时间戳（毫秒）
 * @returns 六爻数组
 */
export function generateHexagramByTime(timestamp: number): Yao[] {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours();
  
  // 计算上卦（先天八卦序）
  const upperNum = ((year + month + day) % 8) || 8;
  // 计算下卦
  const lowerNum = ((year + month + day + hour) % 8) || 8;
  // 计算动爻
  const movingYao = ((year + month + day + hour) % 6) || 6;
  
  // 将卦数转换为二进制（先天八卦：乾1=111，坤8=000）
  const upperBinary = decimalToBinary(upperNum, 3);
  const lowerBinary = decimalToBinary(lowerNum, 3);
  
  // 组合成六爻（下卦在前，上卦在后）
  const fullBinary = lowerBinary + upperBinary;
  
  // 转换为Yao数组
  const yaos: Yao[] = [];
  for (let i = 0; i < 6; i++) {
    const position = i + 1;
    const isMoving = position === movingYao;
    yaos.push({
      position,
      value: parseInt(fullBinary[5 - i]) as YaoValue, // 从下到上
      isMoving,
    });
  }
  
  return yaos;
}

/**
 * 数字起卦法
 * 
 * @param numbers 输入数字数组
 * @returns 六爻数组
 */
export function generateHexagramByNumbers(numbers: number[]): Yao[] {
  if (numbers.length < 2) {
    throw new Error('数字起卦至少需要2个数字');
  }
  
  // 第一个数字定上卦
  const upperNum = (numbers[0] % 8) || 8;
  // 第二个数字定下卦
  const lowerNum = (numbers[1] % 8) || 8;
  // 所有数字之和定动爻
  const sum = numbers.reduce((a, b) => a + b, 0);
  const movingYao = (sum % 6) || 6;
  
  const upperBinary = decimalToBinary(upperNum, 3);
  const lowerBinary = decimalToBinary(lowerNum, 3);
  const fullBinary = lowerBinary + upperBinary;
  
  const yaos: Yao[] = [];
  for (let i = 0; i < 6; i++) {
    const position = i + 1;
    const isMoving = position === movingYao;
    yaos.push({
      position,
      value: parseInt(fullBinary[5 - i]) as YaoValue,
      isMoving,
    });
  }
  
  return yaos;
}

/**
 * 根据请求类型生成六爻
 * @param request 起卦请求
 * @returns 六爻数组
 */
export function generateHexagramByRequest(request: DivinationRequest): Yao[] {
  switch (request.method) {
    case 'random':
      return generateRandomHexagram();
    
    case 'manual':
      if (!request.manualYaos || request.manualYaos.length !== 6) {
        throw new Error('手动起卦需要提供完整的六爻数据');
      }
      return request.manualYaos;
    
    case 'time':
      return generateHexagramByTime(request.timestamp || Date.now());
    
    case 'number':
      return generateHexagramByNumbers(request.seed ? [request.seed] : [Date.now()]);
    
    default:
      return generateRandomHexagram();
  }
}

// ============================================
// 爻操作工具
// ============================================

/**
 * 获取动爻位置列表
 * @param yaos 六爻数组
 * @returns 动爻位置数组（1-6）
 */
export function getMovingYaoPositions(yaos: Yao[]): number[] {
  return yaos
    .filter(yao => yao.isMoving)
    .map(yao => yao.position)
    .sort((a, b) => a - b);
}

/**
 * 判断是否有动爻
 * @param yaos 六爻数组
 * @returns 是否有动爻
 */
export function hasMovingYao(yaos: Yao[]): boolean {
  return yaos.some(yao => yao.isMoving);
}

/**
 * 获取动爻数量
 * @param yaos 六爻数组
 * @returns 动爻数量
 */
export function getMovingYaoCount(yaos: Yao[]): number {
  return yaos.filter(yao => yao.isMoving).length;
}

/**
 * 切换爻的阴阳
 * @param yao 原爻
 * @returns 切换后的爻
 */
export function toggleYaoValue(yao: Yao): Yao {
  return {
    ...yao,
    value: (yao.value === 1 ? 0 : 1) as YaoValue,
  };
}

/**
 * 切换爻的动静状态
 * @param yao 原爻
 * @returns 切换后的爻
 */
export function toggleYaoMoving(yao: Yao): Yao {
  return {
    ...yao,
    isMoving: !yao.isMoving,
  };
}

// ============================================
// 辅助函数
// ============================================

/**
 * 十进制转二进制字符串
 * @param decimal 十进制数
 * @param bits 位数
 * @returns 二进制字符串
 */
function decimalToBinary(decimal: number, bits: number): string {
  // 先天八卦对应：1->111(乾), 2->110(兑), ..., 8->000(坤)
  const map: Record<number, string> = {
    1: '111', // 乾
    2: '110', // 兑
    3: '101', // 离
    4: '100', // 震
    5: '011', // 巽
    6: '010', // 坎
    7: '001', // 艮
    8: '000', // 坤
  };
  return map[decimal] || '000';
}

/**
 * 六爻数组转换为二进制字符串
 * @param yaos 六爻数组
 * @returns 6位二进制字符串（上卦在前，下卦在后）
 */
export function yaosToBinary(yaos: Yao[]): string {
  // 数组是从下到上，需要反转得到从上到下
  return yaos
    .slice()
    .reverse()
    .map(yao => yao.value)
    .join('');
}

/**
 * 二进制字符串转换为六爻数组
 * @param binary 6位二进制字符串
 * @returns 六爻数组
 */
export function binaryToYaos(binary: string): Yao[] {
  if (binary.length !== 6) {
    throw new Error('二进制字符串必须是6位');
  }
  
  return binary
    .split('')
    .reverse() // 从下到上
    .map((bit, index) => ({
      position: index + 1,
      value: parseInt(bit) as YaoValue,
      isMoving: false,
    }));
}

/**
 * 打印六爻信息（用于调试）
 * @param yaos 六爻数组
 * @returns 格式化字符串
 */
export function printYaos(yaos: Yao[]): string {
  const lines: string[] = [];
  // 从上往下打印
  for (let i = 5; i >= 0; i--) {
    const yao = yaos[i];
    const symbol = yao.value === 1 ? '⚊' : '⚋'; // 阳爻或阴爻
    const moving = yao.isMoving ? ' (动)' : '';
    lines.push(`${yao.position}爻: ${symbol}${moving}`);
  }
  return lines.join('\n');
}
