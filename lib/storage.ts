/**
 * 本地存储管理模块
 * 
 * 功能：
 * - 历史记录的增删改查
 * - localStorage 封装
 * - 数据版本管理
 * 
 * 注意：此模块仅在客户端运行，不要在服务端调用
 */

import { HistoryRecord, HistoryStorage, DivinationResult, HexagramInfo, ChangedHexagram, DivinationMethod, Yao } from '@/types';

// ============================================
// 常量配置
// ============================================

/** localStorage 存储键名 */
const STORAGE_KEY = 'bagua-assistant-history';

/** 数据版本号 */
const CURRENT_VERSION = 1;

/** 最大保存记录数 */
const MAX_RECORDS = 20;

// ============================================
// 客户端检测
// ============================================

/**
 * 检测是否在客户端环境
 */
function isClient(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

// ============================================
// 存储操作
// ============================================

/**
 * 获取存储数据
 * @returns 存储数据对象
 */
function getStorageData(): HistoryStorage {
  if (!isClient()) {
    return {
      version: CURRENT_VERSION,
      records: [],
      lastUpdated: new Date().toISOString(),
    };
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return {
        version: CURRENT_VERSION,
        records: [],
        lastUpdated: new Date().toISOString(),
      };
    }

    const parsed = JSON.parse(data) as HistoryStorage;
    
    // 版本检查与迁移
    if (parsed.version !== CURRENT_VERSION) {
      return migrateData(parsed);
    }

    return parsed;
  } catch (error) {
    console.error('读取历史记录失败:', error);
    return {
      version: CURRENT_VERSION,
      records: [],
      lastUpdated: new Date().toISOString(),
    };
  }
}

/**
 * 保存存储数据
 * @param data 存储数据对象
 */
function saveStorageData(data: HistoryStorage): void {
  if (!isClient()) return;

  try {
    data.lastUpdated = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('保存历史记录失败:', error);
  }
}

/**
 * 数据迁移（升级版本时使用）
 * @param oldData 旧版本数据
 * @returns 新版本数据
 */
function migrateData(oldData: HistoryStorage): HistoryStorage {
  // 目前版本为1，无需迁移
  return {
    version: CURRENT_VERSION,
    records: oldData.records || [],
    lastUpdated: new Date().toISOString(),
  };
}

// ============================================
// 历史记录操作
// ============================================

/**
 * 生成唯一ID
 * @returns 唯一标识符
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * 创建历史记录
 * @param question 用户问题
 * @param method 起卦方式
 * @param yaos 六爻数组
 * @param mainHex 本卦信息
 * @param changedHex 变卦信息
 * @returns 历史记录对象
 */
export function createHistoryRecord(
  question: string,
  method: DivinationMethod,
  yaos: Yao[],
  mainHex: HexagramInfo,
  changedHex: ChangedHexagram | null
): HistoryRecord {
  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    question,
    yaos,
    movingYaos: yaos.filter(y => y.isMoving).map(y => y.position),
    mainHexagramName: mainHex.hexagram.name,
    changedHexagramName: changedHex?.hexagram.name || null,
    method,
    fullResult: {
      mainHex,
      changedHex,
    },
  };
}

/**
 * 添加历史记录
 * @param record 历史记录
 * @returns 添加后的记录列表
 */
export function addHistoryRecord(record: HistoryRecord): HistoryRecord[] {
  const storage = getStorageData();
  
  // 新记录插入到开头
  storage.records.unshift(record);
  
  // 限制最大记录数
  if (storage.records.length > MAX_RECORDS) {
    storage.records = storage.records.slice(0, MAX_RECORDS);
  }
  
  saveStorageData(storage);
  return storage.records;
}

/**
 * 获取所有历史记录
 * @returns 历史记录列表
 */
export function getHistoryRecords(): HistoryRecord[] {
  const storage = getStorageData();
  return storage.records;
}

/**
 * 根据ID获取历史记录
 * @param id 记录ID
 * @returns 历史记录或null
 */
export function getHistoryRecordById(id: string): HistoryRecord | null {
  const storage = getStorageData();
  return storage.records.find(r => r.id === id) || null;
}

/**
 * 删除历史记录
 * @param id 记录ID
 * @returns 删除后的记录列表
 */
export function deleteHistoryRecord(id: string): HistoryRecord[] {
  const storage = getStorageData();
  storage.records = storage.records.filter(r => r.id !== id);
  saveStorageData(storage);
  return storage.records;
}

/**
 * 清空所有历史记录
 */
export function clearHistoryRecords(): void {
  const storage = getStorageData();
  storage.records = [];
  saveStorageData(storage);
}

/**
 * 获取历史记录数量
 * @returns 记录数量
 */
export function getHistoryCount(): number {
  const storage = getStorageData();
  return storage.records.length;
}

/**
 * 检查是否有历史记录
 * @returns 是否有记录
 */
export function hasHistoryRecords(): boolean {
  return getHistoryCount() > 0;
}

// ============================================
// 临时结果存储（用于页面间传递）
// ============================================

const TEMP_RESULT_KEY = 'bagua-assistant-temp-result';

/**
 * 保存临时结果（用于页面跳转）
 * @param data 结果数据
 */
export function saveTempResult(data: {
  question: string;
  time: string;
  mainHex: HexagramInfo;
  changedHex: ChangedHexagram | null;
}): void {
  if (!isClient()) return;
  
  try {
    localStorage.setItem(TEMP_RESULT_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('保存临时结果失败:', error);
  }
}

/**
 * 获取临时结果
 * @returns 结果数据或null
 */
export function getTempResult(): {
  question: string;
  time: string;
  mainHex: HexagramInfo;
  changedHex: ChangedHexagram | null;
} | null {
  if (!isClient()) return null;
  
  try {
    const data = localStorage.getItem(TEMP_RESULT_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('读取临时结果失败:', error);
    return null;
  }
}

/**
 * 清除临时结果
 */
export function clearTempResult(): void {
  if (!isClient()) return;
  
  try {
    localStorage.removeItem(TEMP_RESULT_KEY);
  } catch (error) {
    console.error('清除临时结果失败:', error);
  }
}

// ============================================
// 导出工具函数
// ============================================

/**
 * 格式化时间
 * @param isoString ISO时间字符串
 * @returns 格式化后的时间字符串
 */
export function formatHistoryTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  // 小于1小时显示"X分钟前"
  if (diff < 60 * 60 * 1000) {
    const minutes = Math.floor(diff / (60 * 1000));
    if (minutes < 1) return '刚刚';
    return `${minutes}分钟前`;
  }
  
  // 小于24小时显示"X小时前"
  if (diff < 24 * 60 * 60 * 1000) {
    const hours = Math.floor(diff / (60 * 60 * 1000));
    return `${hours}小时前`;
  }
  
  // 小于7天显示"X天前"
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    return `${days}天前`;
  }
  
  // 否则显示具体日期
  return date.toLocaleString('zh-CN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * 格式化完整时间
 * @param isoString ISO时间字符串
 * @returns 完整时间字符串
 */
export function formatFullTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
