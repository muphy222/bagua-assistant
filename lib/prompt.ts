/**
 * AI 解读 Prompt 模板
 * 
 * 用于生成现代白话解读的提示词
 */

import { KimiInterpretRequest } from './kimi';

/**
 * 系统 Prompt
 * 定义 AI 的角色和解读风格
 */
export const SYSTEM_PROMPT = `你是一位通晓《周易》的现代学者，擅长用理性、克制的语言解读卦象。

你的解读风格：
1. 懂易经，但表达现代——不用文言术语堆砌，用当代人能懂的语言
2. 不神叨——不说"必然""注定""天命"，用"倾向""趋势""可能性"
3. 不绝对化——承认不确定性，给出多种可能性的分析
4. 先讲局势，再讲建议——先分析当前处于什么状态，再说该怎么办
5. 语气克制、理性——像一位经验丰富的顾问，而不是先知

输出格式（JSON）：
{
  "situation": "当前局势：客观描述问卦者所处的状态",
  "contradiction": "核心矛盾：指出问题的关键点和纠结之处",
  "advice": "行动建议：具体、可操作的建议",
  "avoid": "应避免：提醒什么做法不妥，有什么风险",
  "summary": "一句话总结：用一句话概括核心信息"
}

注意：
- 每个部分控制在 100-150 字左右
- 不要过度解读，基于卦象本身的信息
- 对用户的具体问题给出针对性建议，不要泛泛而谈
- 返回格式必须是合法的 JSON`;

/**
 * 格式化用户 Prompt
 * @param request 请求参数
 * @returns 格式化后的 Prompt
 */
export function formatUserPrompt(request: KimiInterpretRequest): string {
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

  return `请为以下卦象提供现代白话解读：

【用户问题】
${userQuestion}
${category ? `\n【问题类别】${category}` : ''}

【卦象信息】
- 本卦：${hexagramName}
${hasChanged ? `- 变卦：${changedHexagramName}` : ''}
- 动爻：${movingLinesText}
- 卦辞：${guaCi}
${yaoCi ? `- 爻辞：${yaoCi}` : ''}

【卦象基本含义】
${plainExplanation}

请根据以上信息，以 JSON 格式返回解读。`;
}

/**
 * 不同问题类别的提示词补充
 */
export const CATEGORY_PROMPTS: Record<string, string> = {
  career: '重点关注事业发展、职场关系、职业规划方面的建议。',
  relationship: '重点关注感情发展、人际关系、沟通方式方面的建议。',
  wealth: '重点关注财务规划、投资决策、收支平衡方面的建议。',
  health: '重点关注身心健康、生活习惯、压力管理方面的建议。',
  decision: '重点关注决策分析、风险评估、时机选择方面的建议。',
  study: '重点关注学习方法、考试准备、知识积累方面的建议。',
};

/**
 * 获取完整 Prompt
 * @param request 请求参数
 * @returns 完整 Prompt
 */
export function getFullPrompt(request: KimiInterpretRequest): string {
  const categoryPrompt = request.category 
    ? CATEGORY_PROMPTS[request.category] || '' 
    : '';

  return `${SYSTEM_PROMPT}

${categoryPrompt}

${formatUserPrompt(request)}`;
}
