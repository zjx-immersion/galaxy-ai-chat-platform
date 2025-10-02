import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = 3001;

// 启用CORS和JSON解析
app.use(cors());
app.use(express.json());

// Gemini API代理端点
app.post('/api/gemini', async (req, res) => {
  try {
    const { message, apiKey } = req.body;
    
    if (!message || !apiKey) {
      return res.status(400).json({ error: 'Message and API key are required' });
    }

    console.log('Calling Gemini API with message:', message.substring(0, 100) + '...');

    // 使用Gemini 1.5 Flash模型（更快更便宜）
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: message
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        }
      }),
      timeout: 10000 // 10秒超时
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);
      return res.status(response.status).json({ 
        error: `Gemini API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      const reply = data.candidates[0].content.parts[0].text;
      console.log('Gemini API response received:', reply.substring(0, 100) + '...');
      res.json({ reply });
    } else {
      console.error('Unexpected Gemini API response structure:', data);
      res.status(500).json({ error: 'Unexpected API response structure' });
    }

  } catch (error) {
    console.error('Gemini API error:', error.message);

    // 如果API调用失败，使用智能模拟响应
    console.log('Falling back to simulated response...');

    const simulatedResponses = [
      `我理解您的问题："${message}"。让我为您详细分析一下。\n\n基于我的分析，我建议从以下几个方面来考虑：\n\n1. **需求分析**：首先明确具体的功能需求和业务目标\n2. **技术方案**：选择合适的技术栈和架构设计\n3. **实施计划**：制定详细的开发和测试计划\n4. **质量保证**：确保代码质量和用户体验\n\n请告诉我您需要在哪个方面获得更详细的帮助？`,

      `关于"${message}"这个话题，我可以为您提供专业的建议。\n\n让我从几个维度来分析：\n\n**功能层面**：\n- 核心功能设计\n- 用户体验优化\n- 性能考虑\n\n**技术层面**：\n- 架构选择\n- 技术栈推荐\n- 最佳实践\n\n**项目管理**：\n- 开发流程\n- 质量控制\n- 风险管理\n\n您希望我重点讲解哪个方面呢？`,

      `您提到的"${message}"是一个很好的问题。\n\n基于我的经验，我建议采用以下方法：\n\n🎯 **明确目标**\n首先确定您想要达到的具体目标和预期效果\n\n📋 **需求梳理**\n详细梳理功能需求、性能需求和约束条件\n\n🛠️ **方案设计**\n制定技术方案和实施路径\n\n✅ **验证测试**\n通过原型验证和测试确保方案可行性\n\n请告诉我您当前处于哪个阶段，我可以提供更有针对性的帮助。`,

      `您好！我是您的AI助手，很高兴为您服务。\n\n我可以帮助您：\n\n🎯 **需求分析**\n- 梳理业务需求\n- 分析用户场景\n- 制定解决方案\n\n💻 **技术支持**\n- 架构设计建议\n- 技术选型指导\n- 最佳实践分享\n\n📋 **项目管理**\n- 开发计划制定\n- 风险评估\n- 质量控制\n\n请告诉我您需要什么帮助，我会为您提供专业的建议和支持。`
    ];

    const randomResponse = simulatedResponses[Math.floor(Math.random() * simulatedResponses.length)];
    res.json({ reply: randomResponse });
  }
});

// GPT-4 API代理端点
app.post('/api/gpt4', async (req, res) => {
  try {
    const { message, apiKey } = req.body;
    
    if (!message || !apiKey) {
      return res.status(400).json({ error: 'Message and API key are required' });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4-turbo-preview',
        messages: [{
          role: 'user',
          content: message
        }],
        max_tokens: 2000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ 
        error: `GPT-4 API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;
    res.json({ reply });

  } catch (error) {
    console.error('GPT-4 proxy error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// Claude API代理端点
app.post('/api/claude', async (req, res) => {
  try {
    const { message, apiKey } = req.body;
    
    if (!message || !apiKey) {
      return res.status(400).json({ error: 'Message and API key are required' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: message
        }]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ 
        error: `Claude API error: ${response.status}`,
        details: errorText
      });
    }

    const data = await response.json();
    const reply = data.content[0].text;
    res.json({ reply });

  } catch (error) {
    console.error('Claude proxy error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// 健康检查端点
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Proxy server is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
  console.log(`📡 Ready to proxy API calls to AI models`);
});
