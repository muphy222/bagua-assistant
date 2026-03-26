/**
 * AI 解读 API 路由
 * 
 * POST /api/interpret
 * 
 * 调用 Kimi API 生成现代白话解读
 * 如未配置 API Key，返回 mock 数据
 */

import { NextRequest, NextResponse } from 'next/server';
import { 
  interpretWithKimi, 
  isKimiConfigured, 
  generateMockInterpretation,
  KimiInterpretRequest 
} from '@/lib/kimi';

/**
 * POST 请求处理
 */
export async function POST(request: NextRequest) {
  try {
    // 解析请求体
    const body = await request.json();
    
    // 验证必要参数
    const requiredFields = ['userQuestion', 'hexagramName', 'guaCi', 'plainExplanation'];
    const missingFields = requiredFields.filter(field => !body[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          error: '缺少必要参数', 
          missing: missingFields 
        },
        { status: 400 }
      );
    }

    // 构建请求参数
    const interpretRequest: KimiInterpretRequest = {
      userQuestion: body.userQuestion,
      hexagramName: body.hexagramName,
      changedHexagramName: body.changedHexagramName || '',
      movingLines: body.movingLines || [],
      guaCi: body.guaCi,
      yaoCi: body.yaoCi || '',
      plainExplanation: body.plainExplanation,
      category: body.category || '',
    };

    // 检查是否配置了 Kimi API
    if (!isKimiConfigured()) {
      console.log('Kimi API 未配置，返回 mock 数据');
      
      // 模拟延迟，让用户体验更真实
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockResult = generateMockInterpretation(
        interpretRequest.hexagramName,
        interpretRequest.userQuestion
      );
      
      return NextResponse.json({
        ...mockResult,
        _mock: true,
        _message: '当前使用演示数据，如需真实 AI 解读，请配置 MOONSHOT_API_KEY',
      });
    }

    // 调用 Kimi API
    const result = await interpretWithKimi(interpretRequest);
    
    return NextResponse.json({
      ...result,
      _mock: false,
    });

  } catch (error) {
    console.error('AI 解读 API 错误:', error);
    
    // 判断错误类型
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    
    // 如果是 Kimi API 调用失败，返回 mock 数据作为降级
    if (errorMessage.includes('Kimi') || errorMessage.includes('API')) {
      console.log('Kimi API 调用失败，降级使用 mock 数据');
      
      try {
        const body = await request.clone().json();
        const mockResult = generateMockInterpretation(
          body.hexagramName || '未知',
          body.userQuestion || ''
        );
        
        return NextResponse.json({
          ...mockResult,
          _mock: true,
          _fallback: true,
          _message: 'AI 服务暂时不可用，已返回演示数据',
        });
      } catch {
        // 无法解析请求体，返回通用 mock 数据
        return NextResponse.json({
          situation: '当前处于需要审慎观察的阶段，事情的发展趋势尚未完全明朗。',
          contradiction: '内心渴望明确答案与现实复杂多变之间的矛盾。',
          advice: '保持开放心态，不要过早下结论。多听取不同意见，从多个角度分析问题。',
          avoid: '避免冲动决策、一意孤行。不要因为焦虑而盲目行动。',
          summary: '审时度势，谋定而后动。',
          _mock: true,
          _fallback: true,
        });
      }
    }
    
    return NextResponse.json(
      { 
        error: '服务器错误',
        message: errorMessage,
      },
      { status: 500 }
    );
  }
}

/**
 * GET 请求处理
 * 用于检查 API 状态
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    kimiConfigured: isKimiConfigured(),
    message: isKimiConfigured() 
      ? 'Kimi API 已配置' 
      : 'Kimi API 未配置，将使用演示数据',
  });
}
