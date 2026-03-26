/**
 * Kimi API 客户端封装
 * 
 * 使用 OpenAI SDK 兼容方式调用 Moonshot API
 * 文档：https://platform.moonshot.cn/docs/api-reference
 */

import OpenAI from 'openai';

// ============================================
// 配置
// ============================================

/** API Key */
const API_KEY = process.env.MOONSHOT_API_KEY || '';

/** Base URL */
const BASE_URL = process.env.MOONSHOT_BASE_URL || 'https://api.moonshot.cn/v1';

/** 模型名称 */
const MODEL = process.env.MOONSHOT_MODEL || 'kimi-k2.5';

/** 是否已配置 API */
export const isKimiConfigured = (): boolean => {
  return !!API_KEY && API_KEY.length > 0;
};

// ============================================
// OpenAI 客户端
// ============================================

let openai: OpenAI | null = null;

function getClient(): OpenAI {
  if (!openai) {
    openai = new OpenAI({
      apiKey: API_KEY,
      baseURL: BASE_URL,
    });
  }
  return openai;
}

// ============================================
// 类型定义
// ============================================

export interface KimiInterpretRequest {
  /** 用户问题 */
  userQuestion: string;
  /** 本卦名称 */
  hexagramName: string;
  /** 变卦名称（无则为空） */
  changedHexagramName: string;
  /** 动爻位置数组 */
  movingLines: number[];
  /** 卦辞 */
  guaCi: string;
  /** 爻辞（可选） */
  yaoCi?: string;
  /** 白话解释 */
  plainExplanation: string;
  /** 问题类别 */
  category?: string;
}

export interface KimiInterpretResponse {
  /** 当前局势分析 */
  situation: string;
  /** 矛盾/关键点 */
  contradiction: string;
  /** 行动建议 */
  advice: string;
  /** 应避免什么 */
  avoid: string;
  /** 一句话总结 */
  summary: string;
}

// ============================================
// API 调用
// ============================================

/**
 * 调用 Kimi API 生成卦象解读
 * @param request 请求参数
 * @returns 解读结果
 */
export async function interpretWithKimi(
  request: KimiInterpretRequest
): Promise<KimiInterpretResponse> {
  // 检查是否配置了 API Key
  if (!isKimiConfigured()) {
    throw new Error('Kimi API 未配置，请设置 MOONSHOT_API_KEY 环境变量');
  }

  const client = getClient();

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: getSystemPrompt(),
        },
        {
          role: 'user',
          content: formatUserPrompt(request),
        },
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error('Kimi API 返回内容为空');
    }

    return parseResponse(content);
  } catch (error) {
    console.error('Kimi API 调用失败:', error);
    throw error;
  }
}

// ============================================
// Prompt 模板
// ============================================

function getSystemPrompt(): string {
  return `你是一位通晓《周易》的现代学者，擅长用理性、克制的语言解读卦象。

你的解读风格：
1. 懂易经，但表达现代——不用文言术语堆砌，用当代人能懂的语言
2. 不神叨——不说"必然""注定""天命"，用"倾向""趋势""可能性"
3. 不绝对化——承认不确定性，给出多种可能性的分析
4. 先讲局势，再讲建议——先分析当前处于什么状态，再说该怎么办
5. 语气克制、理性——像一位经验丰富的顾问，而不是先知

解读结构：
- situation: 当前局势——客观描述问卦者所处的状态和面临的形势
- contradiction: 核心矛盾——指出问题的关键点和纠结之处
- advice: 行动建议——具体、可操作的建议（不是"顺其自然"这种空话）
- avoid: 应避免——提醒什么做法不妥，有什么风险
- summary: 一句话总结——用一句话概括核心信息

注意：
- 每个部分控制在 100-150 字左右
- 不要过度解读，基于卦象本身的信息
- 对用户的具体问题给出针对性建议，不要泛泛而谈`;
}

function formatUserPrompt(request: KimiInterpretRequest): string {
  const {
    userQuestion,
    hexagramName,
    changedHexagramName,
    movingLines,
    guaCi,
    yaoCi,
    plainExplanation,
    category,
  } = request;

  const hasChanged = changedHexagramName && changedHexagramName !== hexagramName;
  const movingLinesText = movingLines.length > 0 
    ? movingLines.join('、') + '爻动'
    : '静卦（无动爻）';

  return `用户问题：${userQuestion}
${category ? `问题类别：${category}` : ''}

卦象信息：
- 本卦：${hexagramName}
${hasChanged ? `- 变卦：${changedHexagramName}` : ''}
- 动爻：${movingLinesText}
- 卦辞：${guaCi}
${yaoCi ? `- 爻辞：${yaoCi}` : ''}

卦象基本含义：${plainExplanation}

请根据以上信息，为用户提供现代白话解读。`;
}

// ============================================
// 响应解析
// ============================================

function parseResponse(content: string): KimiInterpretResponse {
  const result: Partial<KimiInterpretResponse> = {};

  // 尝试解析 JSON 格式
  try {
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        situation: parsed.situation || parsed.局势 || '',
        contradiction: parsed.contradiction || parsed.矛盾 || '',
        advice: parsed.advice || parsed.建议 || '',
        avoid: parsed.avoid || parsed.避免 || '',
        summary: parsed.summary || parsed.总结 || '',
      };
    }
  } catch {
    // JSON 解析失败，继续用正则解析
  }

  // 用正则提取各个部分
  const situationMatch = content.match(/(?:当前局势|局势|situation)[：:]\s*([\s\S]*?)(?=\n\s*(?:核心矛盾|矛盾|contradiction|行动建议|建议|advice|应避免|避免|avoid|一句话总结|总结|summary)|$)/i);
  const contradictionMatch = content.match(/(?:核心矛盾|矛盾|contradiction)[：:]\s*([\s\S]*?)(?=\n\s*(?:行动建议|建议|advice|应避免|避免|avoid|一句话总结|总结|summary)|$)/i);
  const adviceMatch = content.match(/(?:行动建议|建议|advice)[：:]\s*([\s\S]*?)(?=\n\s*(?:应避免|避免|avoid|一句话总结|总结|summary)|$)/i);
  const avoidMatch = content.match(/(?:应避免|避免|avoid)[：:]\s*([\s\S]*?)(?=\n\s*(?:一句话总结|总结|summary)|$)/i);
  const summaryMatch = content.match(/(?:一句话总结|总结|summary)[：:]\s*([\s\S]*?)$/i);

  return {
    situation: situationMatch ? situationMatch[1].trim() : extractSection(content, 0),
    contradiction: contradictionMatch ? contradictionMatch[1].trim() : extractSection(content, 1),
    advice: adviceMatch ? adviceMatch[1].trim() : extractSection(content, 2),
    avoid: avoidMatch ? avoidMatch[1].trim() : extractSection(content, 3),
    summary: summaryMatch ? summaryMatch[1].trim() : extractLastSentence(content),
  };
}

/**
 * 提取文本段落
 */
function extractSection(content: string, index: number): string {
  const sections = content.split(/\n\s*\n/).filter(s => s.trim());
  return sections[index] || '';
}

/**
 * 提取最后一句话
 */
function extractLastSentence(content: string): string {
  const sentences = content.split(/[。！？.!?]/).filter(s => s.trim());
  return sentences[sentences.length - 1] || '';
}

// ============================================
// Mock 数据（用于演示）
// ============================================

/**
 * 生成 Mock 解读数据
 */
export function generateMockInterpretation(
  hexagramName: string,
  userQuestion: string
): KimiInterpretResponse {
  const mockData: Record<string, KimiInterpretResponse> = {
    '乾为天': {
      situation: '你正处于一个充满能量和机遇的阶段，如同天空般广阔，有无限的可能性。但也可能面临动力过剩、方向不够聚焦的问题。',
      contradiction: '渴望快速前进与需要稳扎稳打之间的张力。你可能急于看到结果，但有些事情需要时间沉淀。',
      advice: '保持积极主动的态度，但要设定清晰的阶段性目标。将大目标分解为可执行的小步骤，每完成一步再推进下一步。',
      avoid: '避免盲目冒进、过度自信。不要因为势头好就忽视风险评估，也不要因为急于求成而透支精力。',
      summary: '天行健，君子以自强不息——保持积极进取，但要有节奏感。',
    },
    '坤为地': {
      situation: '当前处于需要耐心积累的阶段，如同大地承载万物，需要包容和等待。不是大展拳脚的时候，而是扎实基础的时期。',
      contradiction: '想要主动出击与需要顺势而为的矛盾。有时退让不是软弱，而是为了更好地前进。',
      advice: '采取守势，专注于完善内功。支持他人的同时提升自己，在协作中寻找机会，不要强行出头。',
      avoid: '避免固执己见、逆势而为。当前不宜做大的变革或冒险，也不要因为暂时的停滞而焦虑。',
      summary: '地势坤，君子以厚德载物——以柔克刚，厚积薄发。',
    },
    '水雷屯': {
      situation: '处于初创阶段，如同种子刚发芽，充满希望但也面临诸多困难。资源有限，需要精打细算，步步为营。',
      contradiction: '理想远大与现实条件不足之间的差距。渴望快速成长，但基础尚不牢固。',
      advice: '先求生存，再谋发展。集中资源解决最紧迫的问题，建立稳定的现金流或基本盘，不要贪多求全。',
      avoid: '避免过早扩张、分散精力。不要在没有验证模式之前就大规模投入，也不要因为困难而轻易放弃。',
      summary: '万事开头难，稳扎稳打，静待时机成熟。',
    },
    '地天泰': {
      situation: '处于和谐顺畅的阶段，天时地利人和，各方面条件都比较有利。是推进计划、拓展关系的好时机。',
      contradiction: '顺境中容易放松警惕，或者因为过于顺利而忽视了潜在的风险。',
      advice: '把握机会积极进取，但要保持清醒。在顺境中多做积累和准备，为可能的挑战储备资源。',
      avoid: '避免骄傲自满、大意失荆州。泰极否来，顺境不会一直持续，要有危机意识。',
      summary: '时来天地皆同力，乘势而上，但也要居安思危。',
    },
    '天地否': {
      situation: '处于阻滞不通的阶段，事情进展不顺，可能遇到阻力或误解。如同天地不交，沟通不畅。',
      contradiction: '想要突破现状与力量不足之间的矛盾。强行推进可能会适得其反。',
      advice: '退一步海阔天空。暂时收敛锋芒，专注于内部调整和积累。等待时机转变，不要硬碰硬。',
      avoid: '避免强行突破、逆势而为。当前不宜做重大决策或改变，也不要因为挫折而自我否定。',
      summary: '否极泰来，保存实力，等待转机。',
    },
  };

  // 返回特定卦象的 mock 数据，或生成通用数据
  return mockData[hexagramName] || {
    situation: `关于「${userQuestion}」，目前处于一个需要审慎观察的阶段。事情的发展趋势尚未完全明朗，建议保持耐心，收集更多信息后再做判断。`,
    contradiction: '内心渴望明确答案与现实复杂多变之间的矛盾。想要快速决策，但条件尚不成熟。',
    advice: '保持开放心态，不要过早下结论。多听取不同意见，从多个角度分析问题。在小范围内试水，验证假设后再扩大行动。',
    avoid: '避免冲动决策、一意孤行。不要因为焦虑而盲目行动，也不要因为他人压力而违背本意。',
    summary: '审时度势，谋定而后动，保持灵活应变的心态。',
  };
}
