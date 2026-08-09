import { callOllama, callOllamaStream } from './ollama';

// ============================================
// PRODUCT SEARCH ENGINE
// ============================================

function findProducts(query, allProducts) {
  if (!allProducts || allProducts.length === 0) return [];
  
  const q = query.toLowerCase().trim();
  if (!q) return [];
  
  const words = q.split(/\s+/).filter(w => w.length > 1);
  const ignoreWords = ['ka', 'ki', 'ke', 'ko', 'se', 'mein', 'hai', 'ho', 'hain', 'yeh', 'woh', 'kya', 'kyu', 'kaise', 'kahan', 'kab', 'kitna', 'kitne', 'aur', 'or', 'to', 'for', 'and', 'the', 'of', 'with', 'dikhao', 'dikhaye', 'batao', 'bataye', 'de', 'do', 'karo', 'price', 'rate', 'stock', 'available', 'best', 'top', 'popular', 'sasta', 'sabse', 'kon', 'konsa'];
  
  const searchWords = words.filter(w => !ignoreWords.includes(w) && w.length > 2);
  const finalWords = searchWords.length > 0 ? searchWords : words.filter(w => w.length > 1);
  
  const scored = allProducts.map((product) => {
    const name = (product.name || '').toLowerCase();
    const category = (product.category || '').toLowerCase();
    const description = (product.description || '').toLowerCase();
    let score = 0;
    
    if (name.includes(q)) score += 50;
    if (category.includes(q)) score += 40;
    if (description.includes(q)) score += 30;
    
    finalWords.forEach((word) => {
      if (name.includes(word)) {
        score += 20;
        if (name.split(' ').includes(word)) score += 15;
      }
      if (category.includes(word)) {
        score += 15;
        if (category.split(' ').includes(word)) score += 10;
      }
      if (description.includes(word)) score += 5;
    });
    
    // FIXED: Use 'stock' not 'stoc'
    if (product.stock && product.stock > 0) score += 3;
    if (product.rating) score += product.rating * 0.5;
    
    return { product, score };
  });
  
  return scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(item => item.product);
}

// ============================================
// BUILD CONTEXT FROM FIREBASE DATA
// ============================================

function buildProductContext(matchedProducts, allProducts) {
  let context = '';
  
  if (matchedProducts && matchedProducts.length > 0) {
    context = `\n📦 MATCHED PRODUCTS (${matchedProducts.length}):\n`;
    matchedProducts.forEach((p, i) => {
      // FIXED: Use 'stock' not 'stoc'
      const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
      context += `
${i+1}. ${p.name}
   Price: ₹${p.price}
   Stock: ${stockCount > 0 ? `${stockCount} units ✅` : 'Out of stock ❌'}
   Category: ${p.category || 'General'}
   ${p.rating ? `Rating: ${p.rating}/5` : ''}
   ${p.description ? `Description: ${p.description}` : ''}`;
    });
  } else {
    context = `\n📦 ALL PRODUCTS IN STORE (${allProducts.length} total):\n`;
    allProducts.forEach((p, i) => {
      const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
      context += `\n${i+1}. ${p.name} - ₹${p.price} ${stockCount > 0 ? '✅' : '❌'} ${p.category || ''}`;
    });
  }
  
  return context;
}

// ============================================
// CHECK IF GREETING/IDENTITY
// ============================================

function isPureGreeting(query) {
  const q = query.toLowerCase().trim();
  const pureGreetings = ['hello', 'hi', 'hey', 'hyy', 'namaste', 'namaskar', 'hola', 'good morning', 'good evening', 'good night', 'sup'];
  const identity = ['who are you', 'aap kon', 'what are you', 'introduce yourself', 'about you'];
  const thanks = ['thank', 'thanks', 'shukriya', 'dhanyavad'];
  const bye = ['bye', 'goodbye', 'tata', 'see you', 'later'];
  
  const productWords = ['washing', 'powder', 'dishwash', 'phenyl', 'liquid', 'soap', 'cleaner', 'floor', 'price', 'stock', 'best', 'top', 'sasta'];
  const hasProductWord = productWords.some(w => q.includes(w));
  
  if (hasProductWord) return false;
  
  if (pureGreetings.some(g => q === g || q.includes(g))) return 'greeting';
  if (identity.some(i => q === i || q.includes(i))) return 'identity';
  if (thanks.some(t => q === t || q.includes(t))) return 'thanks';
  if (bye.some(b => q === b || q.includes(b))) return 'bye';
  
  return false;
}

// ============================================
// MAIN AI FUNCTION
// ============================================

export async function getAIResponse(userMessage, allProducts, onStream, signal) {
  const query = userMessage.trim();
  const q = query.toLowerCase().trim();
  
  console.log('🤖 User Query:', query);
  console.log('📦 Products in DB:', allProducts?.length || 0);
  
  if (signal?.aborted) throw new Error('AbortError');
  
  if (!allProducts || allProducts.length === 0) {
    return {
      type: 'text',
      text: '⚠️ No products found in your store. Please add products to Firebase first!',
      products: []
    };
  }

  // Check for pure greetings
  const pureType = isPureGreeting(q);
  
  if (pureType === 'greeting') {
    const hour = new Date().getHours();
    let timeGreeting = '🌅 Good Morning';
    if (hour >= 12 && hour < 17) timeGreeting = '☀️ Good Afternoon';
    else if (hour >= 17) timeGreeting = '🌙 Good Evening';
    
    return {
      type: 'text',
      text: `${timeGreeting}! 👋\n\nI'm **WeenAI**, your shopping assistant.\n\n💡 *Try:*\n• "washing powder dikhao"\n• "dishwash liquid price"\n• "best products under ₹300"\n\nWhat are you looking for? 🛍️`,
      products: []
    };
  }
  
  if (pureType === 'identity') {
    return {
      type: 'text',
      text: `👋 *Hey! I'm WeenAI!*\n\nYour smart shopping assistant for Ween (getween.in).\n\n🌟 *I can:*\n• Find products\n• Check prices & stock\n• Recommend best deals\n• Answer questions\n\n💡 *Try:* "best products under ₹300" or "sabse sasta washing powder"\n\nWhat do you need? 🛍️✨`,
      products: []
    };
  }
  
  if (pureType === 'thanks') {
    return {
      type: 'text',
      text: `🙏 *You're welcome!*\n\nHappy shopping! Come back anytime. 🛍️✨`,
      products: []
    };
  }
  
  if (pureType === 'bye') {
    return {
      type: 'text',
      text: `👋 *Goodbye!*\n\nHave a great day! Come back anytime. ✨🌟`,
      products: []
    };
  }

  // ============================================
  // SEARCH PRODUCTS FROM FIREBASE
  // ============================================
  
  const matchedProducts = findProducts(q, allProducts);
  console.log('📊 Found products:', matchedProducts.length);

  const productContext = buildProductContext(matchedProducts, allProducts);

  // ============================================
  // BUILD PROMPT FOR OLLAMA
  // ============================================
  
  let userPrompt = '';
  
  if (matchedProducts.length === 0) {
    const topProducts = allProducts.slice(0, 5).map(p => `• ${p.name} - ₹${p.price}`).join('\n');
    userPrompt = `User asked: "${userMessage}"

No products matched this exact query.

All available products in store:
${topProducts}
${allProducts.length > 5 ? `\n... and ${allProducts.length - 5} more products` : ''}

Please suggest the closest matching products or recommend alternatives.`;
  } else {
    const productDetails = matchedProducts.map((p, i) => {
      const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
      return `${i+1}. ${p.name}\n   Price: ₹${p.price}\n   Stock: ${stockCount > 0 ? '✅ Available' : '❌ Out of stock'}\n   Category: ${p.category || 'General'}`;
    }).join('\n\n');
    
    userPrompt = `User asked: "${userMessage}"

Found ${matchedProducts.length} products in the store:

${productDetails}

Answer the user's query directly using this product data. If they ask for cheapest, tell them the cheapest. If they ask for best, recommend the best.`;
  }

  const systemPrompt = `You are WeenAI, a shopping assistant for Ween (getween.in).

Current Date & Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}

STORE DATA (from Firebase):
${productContext}

Instructions:
1. Answer user queries DIRECTLY using the product data above
2. If user asks "sabse sasta" - tell them the cheapest product with price
3. If user asks "best" - recommend the best product
4. If user asks for price - give exact price
5. If user asks for stock - tell them if available
6. Use Hinglish (Hindi + English) with emojis
7. Keep response short and direct (under 100 words)
8. Always mention price and stock status`;

  // ============================================
  // CALL OLLAMA API
  // ============================================
  
  try {
    const fullPrompt = `${systemPrompt}\n\nUser: ${userPrompt}`;
    console.log('📝 Sending to Ollama...');

    let fullResponse = '';

    if (onStream && typeof onStream === 'function') {
      fullResponse = await callOllamaStream(fullPrompt, onStream, signal) || '';
    } else {
      fullResponse = await callOllama(fullPrompt, signal) || '';
    }

    const cleanResponse = fullResponse
      .replace(/System:.*?\n/g, '')
      .replace(/User:.*?\n/g, '')
      .replace(/Assistant:/g, '')
      .trim();

    console.log('✅ Response length:', cleanResponse.length);

    if (cleanResponse && cleanResponse.length > 10) {
      if (matchedProducts.length > 0) {
        return {
          type: 'products',
          text: cleanResponse,
          products: matchedProducts
        };
      }
      return {
        type: 'text',
        text: cleanResponse,
        products: []
      };
    }

    // ============================================
    // SMART FALLBACK
    // ============================================
    
    // Handle "sabse sasta" queries
    if (q.includes('sasta') || q.includes('cheap') || q.includes('cheapest')) {
      const inStock = allProducts.filter(p => {
        const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
        return stockCount > 0;
      });
      if (inStock.length > 0) {
        const cheapest = inStock.reduce((a, b) => a.price < b.price ? a : b);
        return {
          type: 'text',
          text: `🛍️ *Sabse sasta product:*\n\n**${cheapest.name}**\n💰 Price: ₹${cheapest.price}\n📦 Stock: ✅ Available\n📂 Category: ${cheapest.category || 'General'}\n\n${cheapest.description ? `📝 ${cheapest.description}` : ''}\n\nYeh sabse sasta available product hai! 🎯`,
          products: [cheapest]
        };
      }
    }
    
    // Handle "under ₹300" queries
    if (q.includes('under 300') || q.includes('under ₹300') || q.includes('300 ke')) {
      const cheap = allProducts.filter(p => {
        const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
        return p.price <= 300 && stockCount > 0;
      });
      if (cheap.length > 0) {
        return {
          type: 'products',
          text: `🛍️ *Products under ₹300:*\n\n${cheap.map(p => `• ${p.name} - ₹${p.price} ✅`).join('\n')}\n\nAll in stock! Which one? ✨`,
          products: cheap
        };
      }
    }
    
    // Handle specific product queries
    if (matchedProducts.length > 0) {
      const productList = matchedProducts.map((p, i) => {
        const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
        return `${i+1}. ${p.name} - ₹${p.price} ${stockCount > 0 ? '✅' : '❌'}`;
      }).join('\n');
      
      return {
        type: 'products',
        text: `🛍️ *Found ${matchedProducts.length} products:*\n\n${productList}\n\nClick any card below for details! ✨`,
        products: matchedProducts
      };
    }
    
    // Default
    return {
      type: 'text',
      text: `🛍️ *Welcome to WeenAI!*\n\nWe have ${allProducts.length} products.\n\n💡 *Try:*\n• "sabse sasta washing powder"\n• "best products under ₹300"\n• "dishwash liquid price"\n\nWhat are you looking for? 🤖`,
      products: []
    };

  } catch (error) {
    console.error('❌ AI Error:', error);
    
    if (error.name === 'AbortError') throw error;
    
    if (matchedProducts.length > 0) {
      const productList = matchedProducts.map((p, i) => {
        const stockCount = p.stock ?? p.stockQuantity ?? p.quantity ?? 0;
        return `${i+1}. ${p.name} - ₹${p.price} ${stockCount > 0 ? '✅' : '❌'}`;
      }).join('\n');
      
      return {
        type: 'products',
        text: `🛍️ *Found ${matchedProducts.length} products:*\n\n${productList}\n\nClick a card below! ✨`,
        products: matchedProducts
      };
    }
    
    return {
      type: 'text',
      text: `🛍️ *Welcome to WeenAI!*\n\n💡 Try: "sabse sasta washing powder" or "best products under ₹300"`,
      products: []
    };
  }
}