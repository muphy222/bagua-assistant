/**
 * 八卦解卦助手 - 类型定义文件
 * 
 * 数据规则：
 * - 爻：0=阴爻，1=阳爻
 * - 六爻数组：从下到上存储，索引0是初爻，索引5是上爻
 * - 上卦：数组后三位 [3,4,5]
 * - 下卦：数组前三位 [0,1,2]
 */

// ============================================
// 基础类型
// ============================================

/** 爻类型：0=阴爻，1=阳爻 */
export type YaoValue = 0 | 1;

/** 阴阳属性 */
export type YinYang = 'yin' | 'yang';

/** 五行属性 */
export type WuXing = '金' | '木' | '水' | '火' | '土';

/** 先天八卦名称 */
export type TrigramName = '乾' | '兑' | '离' | '震' | '巽' | '坎' | '艮' | '坤';

/** 起卦方式 */
export type DivinationMethod = 'random' | 'manual' | 'time' | 'number';

// ============================================
// 爻相关类型
// ============================================

/** 单爻数据结构 */
export interface Yao {
  /** 爻位：1-6，1为初爻，6为上爻 */
  position: number;
  /** 爻值：0=阴，1=阳 */
  value: YaoValue;
  /** 是否动爻 */
  isMoving: boolean;
}

/** 六爻数组类型（从下到上） */
export type SixYao = [Yao, Yao, Yao, Yao, Yao, Yao];

// ============================================
// 八卦类型
// ============================================

/** 八卦数据结构 */
export interface Trigram {
  /** 唯一标识 */
  id: string;
  /** 卦名 */
  name: TrigramName;
  /** 卦符 */
  symbol: string;
  /** 二进制编码（3位） */
  binary: string;
  /** 十进制值（0-7） */
  decimal: number;
  /** 自然象征 */
  nature: string;
  /** 五行属性 */
  element: WuXing;
  /** 基本属性 */
  attribute: string;
  /** 卦辞描述 */
  description: string;
}

// ============================================
// 六十四卦类型
// ============================================

/** 六十四卦数据结构 */
export interface Hexagram {
  /** 卦序（1-64） */
  id: string;
  /** 卦名 */
  name: string;
  /** 二进制编码（6位） */
  binary: string;
  /** 上卦名称 */
  upper: TrigramName;
  /** 下卦名称 */
  lower: TrigramName;
  /** 卦辞 */
  guaCi: string;
  /** 卦象描述 */
  description: string;
}

/** 完整卦象信息（包含解析结果） */
export interface HexagramInfo {
  /** 六十四卦数据 */
  hexagram: Hexagram;
  /** 上卦数据 */
  upperTrigram: Trigram;
  /** 下卦数据 */
  lowerTrigram: Trigram;
  /** 六爻数组 */
  yaos: Yao[];
  /** 动爻位置列表（1-6） */
  movingYaos: number[];
}

// ============================================
// 解卦相关类型
// ============================================

/** 解卦请求 */
export interface DivinationRequest {
  /** 用户问题 */
  question: string;
  /** 起卦方式 */
  method: DivinationMethod;
  /** 手动设定的六爻（手动模式时用） */
  manualYaos?: Yao[];
  /** 起卦时间（时间起卦时用） */
  timestamp?: number;
  /** 随机数种子（数字起卦时用） */
  seed?: number;
}

/** 变卦信息 */
export interface ChangedHexagram {
  /** 之卦（变卦） */
  hexagram: Hexagram;
  /** 变卦的上卦 */
  upperTrigram: Trigram;
  /** 变卦的下卦 */
  lowerTrigram: Trigram;
  /** 变卦的六爻 */
  yaos: Yao[];
}

/** 卦象解读建议 */
export interface HexagramAdvice {
  /** 事业建议 */
  career: string;
  /** 感情建议 */
  relationship: string;
  /** 财运建议 */
  wealth: string;
  /** 决策建议 */
  decision: string;
  /** 风险提示 */
  risk: string;
}

/** 完整解卦结果 */
export interface DivinationResult {
  /** 请求信息 */
  request: DivinationRequest;
  /** 本卦（主卦） */
  mainHexagram: HexagramInfo;
  /** 之卦（变卦），无动爻时为null */
  changedHexagram: ChangedHexagram | null;
  /** 互卦 */
  huHexagram: HexagramInfo | null;
  /** 错卦 */
  cuoHexagram: HexagramInfo | null;
  /** 综卦 */
  zongHexagram: HexagramInfo | null;
  /** 五行分析 */
  wuxingAnalysis: {
    upperElement: WuXing;
    lowerElement: WuXing;
    relation: string;
  };
  /** 生成时间 */
  generatedAt: string;
}

/** 解卦展示数据（用于结果页） */
export interface InterpretationData {
  /** 用户问题 */
  question: string;
  /** 起卦时间 */
  time: string;
  /** 本卦信息 */
  mainHex: HexagramInfo;
  /** 变卦信息 */
  changedHex: ChangedHexagram | null;
  /** 白话解释 */
  interpretation: {
    summary: string;
    detail: string;
  };
  /** 各方面建议 */
  advice: HexagramAdvice;
}

// ============================================
// 历史记录类型
// ============================================

/** 历史记录项 */
export interface HistoryRecord {
  /** 唯一ID */
  id: string;
  /** 创建时间 */
  createdAt: string;
  /** 用户问题 */
  question: string;
  /** 六爻数组 */
  yaos: Yao[];
  /** 动爻位置 */
  movingYaos: number[];
  /** 本卦名称 */
  mainHexagramName: string;
  /** 之卦名称（无动爻为null） */
  changedHexagramName: string | null;
  /** 起卦方式 */
  method: DivinationMethod;
  /** 完整结果数据 */
  fullResult: {
    mainHex: HexagramInfo;
    changedHex: ChangedHexagram | null;
  };
}

/** 历史记录列表 */
export type HistoryList = HistoryRecord[];

/** 历史记录存储数据结构 */
export interface HistoryStorage {
  /** 版本号 */
  version: number;
  /** 记录列表 */
  records: HistoryRecord[];
  /** 最后更新时间 */
  lastUpdated: string;
}

// ============================================
// 组件Props类型
// ============================================

/** 爻显示组件Props */
export interface YaoDisplayProps {
  yao: Yao;
  onClick?: () => void;
  interactive?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

/** 卦象显示组件Props */
export interface HexagramDisplayProps {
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

/** 结果卡片组件Props */
export interface ResultCardProps {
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

/** 历史记录卡片组件Props */
export interface HistoryCardProps {
  /** 历史记录 */
  record: HistoryRecord;
  /** 点击回调 */
  onClick?: () => void;
  /** 删除回调 */
  onDelete?: (e: React.MouseEvent) => void;
}

/** 手动输入组件Props */
export interface ManualInputProps {
  value: Yao[];
  onChange: (yaos: Yao[]) => void;
}
