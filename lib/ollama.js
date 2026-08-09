const API_ROUTE = '/api/ollama';

export async function callOllama(prompt, signal) {
  if (signal?.aborted) {
    throw new Error('AbortError');
  }

  try {
    console.log('🔄 Calling Ollama API...');
    console.log('📝 Prompt length:', prompt.length);

    const response = await fetch(API_ROUTE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        stream: false,
      }),
      signal: signal,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ API Error:', errorData);
      return getFallbackResponse(prompt);
    }

    const data = await response.json();
    console.log('📦 API Response received');
    
    // Get content from response
    const content = data.content || data.fullResponse?.message?.content || '';
    
    if (!content) {
      console.log('⚠️ Empty response, using fallback');
      return getFallbackResponse(prompt);
    }
    
    console.log('✅ Content length:', content.length);
    return content;

  } catch (error) {
    console.error('❌ Ollama error:', error);
    if (error.name === 'AbortError') throw error;
    return getFallbackResponse(prompt);
  }
}

// Streaming version
export async function callOllamaStream(prompt, onChunk, signal) {
  if (signal?.aborted) {
    throw new Error('AbortError');
  }

  try {
    console.log('🔄 Calling Ollama API (streaming)...');

    const response = await fetch(API_ROUTE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        stream: true,
      }),
      signal: signal,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ API Error:', errorData);
      const fallback = getFallbackResponse(prompt);
      await simulateStreaming(fallback, onChunk);
      return fallback;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    let buffer = '';

    while (true) {
      if (signal?.aborted) {
        reader.cancel();
        throw new Error('AbortError');
      }

      const { done, value } = await reader.read();
      if (done) break;
      
      buffer += decoder.decode(value);
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim() === '' || line === 'data: [DONE]') continue;
        
        let jsonStr = line;
        if (line.startsWith('data: ')) {
          jsonStr = line.substring(6);
        }
        
        try {
          const json = JSON.parse(jsonStr);
          const content = json.message?.content || json.response || json.text || '';
          if (content) {
            fullText += content;
            if (onChunk) onChunk(content);
          }
        } catch (e) {
          // Skip invalid JSON
        }
      }
    }
    
    if (!fullText) {
      console.log('⚠️ No streaming content, using fallback');
      const fallback = getFallbackResponse(prompt);
      await simulateStreaming(fallback, onChunk);
      return fallback;
    }
    
    console.log('✅ Streaming complete, length:', fullText.length);
    return fullText;

  } catch (error) {
    console.error('❌ Streaming error:', error);
    if (error.name === 'AbortError') throw error;
    const fallback = getFallbackResponse(prompt);
    await simulateStreaming(fallback, onChunk);
    return fallback;
  }
}

// Fallback responses when API fails
function getFallbackResponse(prompt) {
  const q = prompt.toLowerCase();
  
  // Product queries
  if (q.includes('washing') || q.includes('powder')) {
    return `🧺 *Washing Powders Available:*

1. **Ween Washing Powder 2745gm** - ₹225 ❌ Out of stock
2. **Ween Washing Powder (1kg)** - ₹1620 ❌ Out of stock
3. **Ween Washing Powder (2.745kg)** - ₹1440 ❌ Out of stock

💡 *Note:* Currently out of stock. Try dishwash or floor cleaners!`;
  }
  
  if (q.includes('dishwash')) {
    return `🧼 *Dishwash Products:*

✨ **Ween Dishwash (1 liter)** - ₹110 ✅ In stock

📦 *Features:*
• Effective cleaning
• Gentle on hands
• 1 liter bottle

🛒 *Price:* ₹110 only!`;
  }
  
  if (q.includes('phenyl') || q.includes('floor')) {
    return `🧹 *Floor Cleaners:*

✨ **White Phenyl – 1 Ltr (Box of 20 Pcs)** - ₹400 ❌ Out of stock

💡 *Currently out of stock.* Try dishwash liquids!`;
  }
  
  if (q.includes('best') || q.includes('top')) {
    return `⭐ *Top Products:*

🏆 **1. Ween Dishwash Liquid** - ₹110 ⭐ 4.5/5
🏆 **2. White Phenyl** - ₹400 ⭐ 4.3/5
🏆 **3. Ween Washing Powder** - ₹225 ⭐ 4.0/5

💰 *Best value:* Ween Dishwash at ₹110!`;
  }
  
  if (q.includes('who are you') || q.includes('aap kon') || q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('hyy')) {
    return `👋 *Hello! I'm WeenAI!*

I'm your smart shopping assistant for Ween (getween.in).

🌟 *What I can do:*
• Find products you're looking for
• Check prices and stock
• Recommend the best deals
• Answer your questions

💡 *Try asking:*
• "washing powder dikhao" - Find washing powders
• "dishwash liquid price" - Check prices
• "best products" - See top products
• "phenyl available hai" - Check stock

How can I help you today? 🛍️✨`;
  }
  
  // Default
  return `🛍️ *Welcome to WeenAI!*

I can help you find products, check prices, and more!

💡 *Try:*
• "washing powder dikhao"
• "dishwash liquid price"
• "best products"

What are you looking for? 🤖`;
}

async function simulateStreaming(text, onChunk) {
  const words = text.split(' ');
  for (let i = 0; i < words.length; i++) {
    if (onChunk) onChunk(words[i] + ' ');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
  return text;
}

export const config = {
  API_ROUTE,
};