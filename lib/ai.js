// lib/ai.js - Fixed Product Search

// ============================================
// 1. PRODUCT SEARCH ENGINE - SIMPLE & RELIABLE
// ============================================

function findProducts(query, allProducts) {
  if (!allProducts || allProducts.length === 0) return [];
  
  const q = query.toLowerCase().trim();
  
  // If query is empty, return empty
  if (!q) return [];
  
  // Split query into words
  const words = q.split(/\s+/).filter(w => w.length > 1);
  
  // Common words to ignore
  const ignoreWords = ['ka', 'ki', 'ke', 'ko', 'se', 'mein', 'hai', 'ho', 'hain', 'yeh', 'woh', 'kya', 'kyu', 'kaise', 'kahan', 'kab', 'kitna', 'kitne', 'aur', 'or', 'to', 'for', 'and', 'the', 'of', 'with', 'dikhao', 'dikhaye', 'batao', 'bataye', 'de', 'do', 'karo', 'price', 'rate', 'stock', 'available', 'best', 'top', 'popular'];
  
  const searchWords = words.filter(w => !ignoreWords.includes(w) && w.length > 2);
  
  // If no meaningful words, use all words
  const finalWords = searchWords.length > 0 ? searchWords : words.filter(w => w.length > 1);
  
  // Score each product
  const scored = allProducts.map((product) => {
    const name = (product.name || '').toLowerCase();
    const category = (product.category || '').toLowerCase();
    const description = (product.description || '').toLowerCase();
    let score = 0;
    
    // Check if query matches ANY part of product
    if (name.includes(q)) {
      score += 50;
    }
    if (category.includes(q)) {
      score += 40;
    }
    if (description.includes(q)) {
      score += 30;
    }
    
    // Check each word
    finalWords.forEach((word) => {
      // Name match - highest priority
      if (name.includes(word)) {
        score += 20;
        // Exact word match
        if (name.split(' ').includes(word)) {
          score += 15;
        }
      }
      
      // Category match
      if (category.includes(word)) {
        score += 15;
        if (category.split(' ').includes(word)) {
          score += 10;
        }
      }
      
      // Description match
      if (description.includes(word)) {
        score += 5;
      }
    });
    
    // Boost for in-stock
    if (product.stoc && product.stoc > 0) {
      score += 3;
    }
    
    // Boost for rating
    if (product.rating) {
      score += product.rating * 0.5;
    }
    
    return { product, score };
  });
  
  // Filter and sort
  const results = scored
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(item => item.product);
  
  return results;
}

// ============================================
// 2. GREETING DETECTION
// ============================================

function getResponseType(query) {
  const q = query.toLowerCase().trim();
  
  // Greetings
  const greetings = ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'hola', 'good morning', 'good evening', 'good night', 'sup', 'whats up', 'kaise ho', 'kem cho'];
  if (greetings.some(g => q.includes(g) || q === g)) return 'greeting';
  
  // Thank you
  const thanks = ['thank', 'thanks', 'shukriya', 'dhanyavad', 'thankyou', 'thank u', 'ty', 'thx'];
  if (thanks.some(t => q.includes(t))) return 'thankyou';
  
  // Bye
  const byes = ['bye', 'goodbye', 'tata', 'alvida', 'see you', 'later', 'byee'];
  if (byes.some(b => q.includes(b))) return 'bye';
  
  // Help
  const helps = ['help', 'madad', 'sahayata', 'kaam', 'kya kar sakte', 'what can you do', 'guide', 'info'];
  if (helps.some(h => q.includes(h))) return 'help';
  
  return 'search';
}

// ============================================
// 3. MAIN AI FUNCTION
// ============================================

export async function getAIResponse(userMessage, allProducts) {
  const query = userMessage.trim();
  const q = query.toLowerCase().trim();
  
  // If no products in database
  if (!allProducts || allProducts.length === 0) {
    return {
      type: 'text',
      text: `⚠️ No products found in database. Please add products to Firestore first.`,
      products: []
    };
  }
  
  const type = getResponseType(q);
  
  // === GREETING ===
  if (type === 'greeting') {
    const hour = new Date().getHours();
    let timeGreeting = 'Namaste 🌟';
    if (hour < 12) timeGreeting = 'Good Morning 🌅';
    else if (hour < 17) timeGreeting = 'Good Afternoon ☀️';
    else timeGreeting = 'Good Evening 🌙';
    
    return {
      type: 'text',
      text: `${timeGreeting}! I'm WeenAI, your shopping assistant.\n\n💡 Try: "washing powder dikhao" or "dishwash liquid price"`,
      products: []
    };
  }
  
  // === THANK YOU ===
  if (type === 'thankyou') {
    return {
      type: 'text',
      text: `🙏 You're welcome! Happy shopping with Ween! 🛍️`,
      products: []
    };
  }
  
  // === BYE ===
  if (type === 'bye') {
    return {
      type: 'text',
      text: `👋 Goodbye! Come back anytime. Take care! ✨`,
      products: []
    };
  }
  
  // === HELP ===
  if (type === 'help') {
    return {
      type: 'text',
      text: `🤖 *I can help you:*\n\n🔍 Search: "washing powder dikhao"\n💰 Price: "dishwash liquid price"\n📦 Stock: "phenyl available hai"\n⭐ Best: "best washing powder"\n\n📝 Try searching now!`,
      products: []
    };
  }
  
  // === SEARCH PRODUCTS ===
  const matchedProducts = findProducts(q, allProducts);
  
  // If products found
  if (matchedProducts.length > 0) {
    let responseText = '';
    
    if (matchedProducts.length === 1) {
      const p = matchedProducts[0];
      responseText = `✅ *${p.name}*\n💰 Price: ₹${p.price}\n📦 Stock: ${p.stoc > 0 ? `✅ ${p.stoc} available` : '❌ Out of stock'}`;
      if (p.rating) responseText += `\n⭐ Rating: ${p.rating}/5`;
      responseText += `\n\n👉 Click below to buy!`;
    } else {
      responseText = `🔍 *${matchedProducts.length} products found*\n\n`;
      matchedProducts.slice(0, 5).forEach((p, i) => {
        const shortName = p.name.length > 30 ? p.name.substring(0, 30) + '...' : p.name;
        responseText += `${i+1}. *${shortName}*\n   💰 ₹${p.price} ${p.stoc > 0 ? '✅' : '❌'}`;
        if (p.rating) responseText += ` ⭐${p.rating}`;
        responseText += `\n`;
      });
      if (matchedProducts.length > 5) {
        responseText += `\n... and ${matchedProducts.length - 5} more`;
      }
      responseText += `\n\n👉 Click any card below to buy!`;
    }
    
    return {
      type: 'products',
      text: responseText,
      products: matchedProducts
    };
  }
  
  // === NO PRODUCTS FOUND ===
  return {
    type: 'text',
    text: `😕 *No products found* for "${query}"\n\n💡 *Try these:*\n• "washing powder dikhao"\n• "dishwash liquid"\n• "black phenyl"\n• "floor cleaner"`,
    products: []
  };
}