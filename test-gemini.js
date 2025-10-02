// 测试Gemini API连接的独立脚本
import fetch from 'node-fetch';

const API_KEY = 'AIzaSyAygmfYjOckQc-Ds6f5yKOfffsIgKZA_Cs';

async function testGeminiAPI() {
  console.log('🧪 Testing Gemini API connection...');
  
  const models = [
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-pro'
  ];
  
  for (const model of models) {
    console.log(`\n📡 Testing model: ${model}`);
    
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Hello, please introduce yourself briefly."
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 100,
          }
        }),
        timeout: 10000
      });

      console.log(`Status: ${response.status}`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
          const reply = data.candidates[0].content.parts[0].text;
          console.log(`✅ SUCCESS with ${model}!`);
          console.log(`Response: ${reply.substring(0, 100)}...`);
          return { model, success: true, reply };
        } else {
          console.log(`❌ Unexpected response structure from ${model}`);
          console.log('Response:', JSON.stringify(data, null, 2));
        }
      } else {
        const errorText = await response.text();
        console.log(`❌ HTTP Error ${response.status} with ${model}`);
        console.log('Error:', errorText);
      }
    } catch (error) {
      console.log(`❌ Network Error with ${model}:`, error.message);
    }
  }
  
  console.log('\n❌ All models failed. Using fallback response.');
  return { model: 'fallback', success: false, reply: null };
}

// 测试API Key有效性
async function testAPIKey() {
  console.log('\n🔑 Testing API Key validity...');
  
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`, {
      timeout: 10000
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API Key is valid!');
      console.log('Available models:');
      data.models.forEach(model => {
        console.log(`  - ${model.name}`);
      });
      return true;
    } else {
      console.log('❌ API Key validation failed:', response.status);
      const errorText = await response.text();
      console.log('Error:', errorText);
      return false;
    }
  } catch (error) {
    console.log('❌ API Key validation error:', error.message);
    return false;
  }
}

// 运行测试
async function runTests() {
  console.log('🚀 Starting Gemini API Tests\n');
  
  // 测试API Key
  const keyValid = await testAPIKey();
  
  if (keyValid) {
    // 测试API调用
    const result = await testGeminiAPI();
    
    if (result.success) {
      console.log(`\n🎉 SUCCESS! Working model: ${result.model}`);
    } else {
      console.log('\n💡 Recommendation: Use fallback responses for now');
    }
  } else {
    console.log('\n❌ API Key is invalid or expired');
  }
}

runTests().catch(console.error);
