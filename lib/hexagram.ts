/**
 * 八卦规则引擎 - 卦象处理模块
 * 
 * 功能：
 * - 八卦/六十四卦数据加载
 * - 卦象识别
 * - 变卦（之卦）计算
 * - 互卦计算
 * - 错卦计算
 * - 综卦计算
 * - 五行生克分析
 */

import trigramsData from '@/data/trigrams.json';
import hexagramsData from '@/data/hexagrams.json';
import {
  Yao,
  YaoValue,
  Trigram,
  TrigramName,
  Hexagram,
  HexagramInfo,
  ChangedHexagram,
  WuXing,
} from '@/types';
import { yaosToBinary, toggleYaoValue } from './divination';

// ============================================
// 数据加载
// ============================================

/** 八卦数据映射表（以二进制为key） */
export const TRIGRAM_MAP: Record<string, Trigram> = {};

/** 八卦数据映射表（以卦名为key） */
export const TRIGRAM_BY_NAME: Record<string, Trigram> = {};

/** 六十四卦数据映射表（以二进制为key） */
export const HEXAGRAM_MAP: Record<string, Hexagram> = {};

/** 六十四卦数据映射表（以卦名为key） */
export const HEXAGRAM_BY_NAME: Record<string, Hexagram> = {};

/** 初始化数据映射表 */
function initDataMaps() {
  // 加载八卦数据
  trigramsData.trigrams.forEach((trigram: any) => {
    TRIGRAM_MAP[trigram.binary] = trigram as Trigram;
    TRIGRAM_BY_NAME[trigram.name as TrigramName] = trigram as Trigram;
  });

  // 加载六十四卦数据
  hexagramsData.hexagrams.forEach((hexagram: any) => {
    HEXAGRAM_MAP[hexagram.binary] = hexagram as Hexagram;
    HEXAGRAM_BY_NAME[hexagram.name] = hexagram as Hexagram;
  });
}

// 立即初始化
initDataMaps();

// ============================================
// 八卦查询
// ============================================

/**
 * 根据二进制编码获取八卦
 * @param binary 3位二进制字符串
 * @returns 八卦数据
 */
export function getTrigramByBinary(binary: string): Trigram {
  const trigram = TRIGRAM_MAP[binary];
  if (!trigram) {
    throw new Error(`未找到二进制编码为 ${binary} 的八卦`);
  }
  return trigram;
}

/**
 * 根据卦名获取八卦
 * @param name 八卦名称
 * @returns 八卦数据
 */
export function getTrigramByName(name: TrigramName): Trigram {
  const trigram = TRIGRAM_BY_NAME[name];
  if (!trigram) {
    throw new Error(`未找到名为 ${name} 的八卦`);
  }
  return trigram;
}

/**
 * 根据十进制数获取八卦（先天八卦序：乾1...坤8）
 * @param decimal 0-7（乾=7，坤=0）
 * @returns 八卦数据
 */
export function getTrigramByDecimal(decimal: number): Trigram {
  const binaryMap: Record<number, string> = {
    7: '111', // 乾
    6: '110', // 兑
    5: '101', // 离
    4: '100', // 震
    3: '011', // 巽
    2: '010', // 坎
    1: '001', // 艮
    0: '000', // 坤
  };
  const binary = binaryMap[decimal];
  if (!binary) {
    throw new Error(`无效的八卦十进制值: ${decimal}，必须是0-7`);
  }
  return getTrigramByBinary(binary);
}

/**
 * 从六爻中提取上卦（后三位）
 * @param yaos 六爻数组
 * @returns 上卦数据
 */
export function getUpperTrigram(yaos: Yao[]): Trigram {
  // 上卦是数组的后三位（4,5,6爻）
  const binary = yaos
    .slice(3, 6)
    .map(y => y.value)
    .reverse() // 转换为从上到下
    .join('');
  return getTrigramByBinary(binary);
}

/**
 * 从六爻中提取下卦（前三位）
 * @param yaos 六爻数组
 * @returns 下卦数据
 */
export function getLowerTrigram(yaos: Yao[]): Trigram {
  // 下卦是数组的前三位（1,2,3爻）
  const binary = yaos
    .slice(0, 3)
    .map(y => y.value)
    .reverse() // 转换为从上到下
    .join('');
  return getTrigramByBinary(binary);
}

// ============================================
// 六十四卦查询
// ============================================

/**
 * 根据二进制编码获取六十四卦
 * @param binary 6位二进制字符串
 * @returns 六十四卦数据
 */
export function getHexagramByBinary(binary: string): Hexagram {
  const hexagram = HEXAGRAM_MAP[binary];
  if (!hexagram) {
    throw new Error(`未找到二进制编码为 ${binary} 的六十四卦`);
  }
  return hexagram;
}

/**
 * 根据卦名获取六十四卦
 * @param name 卦名
 * @returns 六十四卦数据
 */
export function getHexagramByName(name: string): Hexagram {
  const hexagram = HEXAGRAM_BY_NAME[name];
  if (!hexagram) {
    throw new Error(`未找到名为 ${name} 的六十四卦`);
  }
  return hexagram;
}

/**
 * 根据六爻识别六十四卦
 * @param yaos 六爻数组
 * @returns 六十四卦数据
 */
export function getHexagramByYaos(yaos: Yao[]): Hexagram {
  const binary = yaosToBinary(yaos);
  return getHexagramByBinary(binary);
}

/**
 * 构建完整的卦象信息
 * @param yaos 六爻数组
 * @returns 完整卦象信息
 */
export function buildHexagramInfo(yaos: Yao[]): HexagramInfo {
  const hexagram = getHexagramByYaos(yaos);
  const upperTrigram = getUpperTrigram(yaos);
  const lowerTrigram = getLowerTrigram(yaos);
  const movingYaos = yaos
    .filter(y => y.isMoving)
    .map(y => y.position)
    .sort((a, b) => a - b);

  return {
    hexagram,
    upperTrigram,
    lowerTrigram,
    yaos,
    movingYaos,
  };
}

// ============================================
// 变卦计算
// ============================================

/**
 * 计算变卦（之卦）
 * 规则：动爻阴阳互变，阳变阴，阴变阳
 * 
 * @param yaos 原六爻
 * @returns 变卦信息
 */
export function calculateChangedHexagram(yaos: Yao[]): ChangedHexagram | null {
  // 检查是否有动爻
  const hasMoving = yaos.some(y => y.isMoving);
  if (!hasMoving) {
    return null;
  }

  // 动爻变阴阳
  const changedYaos: Yao[] = yaos.map(yao => {
    if (yao.isMoving) {
      return {
        ...toggleYaoValue(yao),
        isMoving: false, // 变卦后动爻变为静爻
      };
    }
    return { ...yao, isMoving: false };
  });

  const hexagram = getHexagramByYaos(changedYaos);
  const upperTrigram = getUpperTrigram(changedYaos);
  const lowerTrigram = getLowerTrigram(changedYaos);

  return {
    hexagram,
    upperTrigram,
    lowerTrigram,
    yaos: changedYaos,
  };
}

// ============================================
// 互卦计算
// ============================================

/**
 * 计算互卦
 * 规则：取本卦的2、3、4爻为下互卦，3、4、5爻为上互卦
 * 
 * @param yaos 原六爻
 * @returns 互卦信息
 */
export function calculateHuHexagram(yaos: Yao[]): HexagramInfo {
  // 提取互卦六爻
  // 互卦的下卦 = 本卦的2,3,4爻（索引1,2,3）
  // 互卦的上卦 = 本卦的3,4,5爻（索引2,3,4）
  const huYaos: Yao[] = [
    // 下互卦（初、二、三爻）
    { position: 1, value: yaos[1].value, isMoving: false },
    { position: 2, value: yaos[2].value, isMoving: false },
    { position: 3, value: yaos[3].value, isMoving: false },
    // 上互卦（四、五、上爻）
    { position: 4, value: yaos[2].value, isMoving: false },
    { position: 5, value: yaos[3].value, isMoving: false },
    { position: 6, value: yaos[4].value, isMoving: false },
  ];

  return buildHexagramInfo(huYaos);
}

// ============================================
// 错卦计算
// ============================================

/**
 * 计算错卦
 * 规则：六爻全部阴阳互变
 * 
 * @param yaos 原六爻
 * @returns 错卦信息
 */
export function calculateCuoHexagram(yaos: Yao[]): HexagramInfo {
  const cuoYaos: Yao[] = yaos.map(yao => ({
    ...toggleYaoValue(yao),
    isMoving: false,
  }));

  return buildHexagramInfo(cuoYaos);
}

// ============================================
// 综卦计算（反卦）
// ============================================

/**
 * 计算综卦
 * 规则：六爻顺序完全颠倒，初爻变上爻，上爻变初爻
 * 
 * @param yaos 原六爻
 * @returns 综卦信息
 */
export function calculateZongHexagram(yaos: Yao[]): HexagramInfo {
  const zongYaos: Yao[] = yaos
    .slice()
    .reverse()
    .map((yao, index) => ({
      ...yao,
      position: index + 1,
      isMoving: false,
    }));

  return buildHexagramInfo(zongYaos);
}

// ============================================
// 五行生克分析
// ============================================

/** 五行相生关系 */
export const WUXING_SHENG: Record<WuXing, WuXing> = {
  '金': '水',
  '水': '木',
  '木': '火',
  '火': '土',
  '土': '金',
};

/** 五行相克关系 */
export const WUXING_KE: Record<WuXing, WuXing> = {
  '金': '木',
  '木': '土',
  '土': '水',
  '水': '火',
  '火': '金',
};

/**
 * 判断五行关系
 * @param element1 第一个五行
 * @param element2 第二个五行
 * @returns 关系描述
 */
export function analyzeWuxingRelation(
  element1: WuXing,
  element2: WuXing
): {
  relation: '生' | '克' | '比和';
  description: string;
} {
  if (element1 === element2) {
    return { relation: '比和', description: `${element1}与${element2}比和` };
  }
  if (WUXING_SHENG[element1] === element2) {
    return { relation: '生', description: `${element1}生${element2}` };
  }
  if (WUXING_KE[element1] === element2) {
    return { relation: '克', description: `${element1}克${element2}` };
  }
  // 反向关系
  if (WUXING_SHENG[element2] === element1) {
    return { relation: '生', description: `${element2}生${element1}` };
  }
  if (WUXING_KE[element2] === element1) {
    return { relation: '克', description: `${element2}克${element1}` };
  }
  return { relation: '比和', description: '无明显生克' };
}

/**
 * 分析卦的五行关系
 * @param upper 上卦
 * @param lower 下卦
 * @returns 五行关系分析
 */
export function analyzeHexagramWuxing(
  upper: Trigram,
  lower: Trigram
): {
  upperElement: WuXing;
  lowerElement: WuXing;
  bodyElement: WuXing;
  useElement: WuXing;
  relation: string;
} {
  // 体用之分：无动爻者为体，有动爻者为用
  // 简化处理：下卦为体，上卦为用
  const bodyElement = lower.element as WuXing;
  const useElement = upper.element as WuXing;
  
  const { description } = analyzeWuxingRelation(bodyElement, useElement);

  return {
    upperElement: upper.element as WuXing,
    lowerElement: lower.element as WuXing,
    bodyElement,
    useElement,
    relation: description,
  };
}

// ============================================
// 工具函数
// ============================================

/**
 * 获取所有六十四卦
 * @returns 六十四卦数组
 */
export function getAllHexagrams(): Hexagram[] {
  return hexagramsData.hexagrams as Hexagram[];
}

/**
 * 获取所有八卦
 * @returns 八卦数组
 */
export function getAllTrigrams(): Trigram[] {
  return trigramsData.trigrams as Trigram[];
}

/**
 * 搜索卦象（按名称或描述）
 * @param keyword 关键词
 * @returns 匹配的卦象列表
 */
export function searchHexagrams(keyword: string): Hexagram[] {
  return hexagramsData.hexagrams.filter(
    (h: any) =>
      h.name.includes(keyword) ||
      h.description.includes(keyword) ||
      h.guaCi.includes(keyword)
  ) as Hexagram[];
}

/**
 * 格式化卦象信息为字符串（用于调试）
 * @param info 卦象信息
 * @returns 格式化字符串
 */
export function formatHexagramInfo(info: HexagramInfo): string {
  const lines = [
    `【${info.hexagram.name}】`,
    `卦辞：${info.hexagram.guaCi}`,
    `上卦：${info.upperTrigram.name}（${info.upperTrigram.nature}，${info.upperTrigram.element}）`,
    `下卦：${info.lowerTrigram.name}（${info.lowerTrigram.nature}，${info.lowerTrigram.element}）`,
    `动爻：${info.movingYaos.length > 0 ? info.movingYaos.join('、') + '爻' : '无'}`,
  ];
  return lines.join('\n');
}
