import { NextResponse } from 'next/server';

const OLLAMA_API_URL = 'https://ollama.com';
const API_KEY = process.env.NEXT_PUBLIC_GETWEEN_API_KEY || 'bc2459a8289d43d59554018bd7ce55fa.ce05N804LX3O1eajdhdoM712';
const MODEL = process.env.NEXT_PUBLIC_OLLAMA_MODEL || 'gpt-oss:120b-cloud';

export async function POST(request) {
  try {
    const { prompt, stream = false } = await request.json();

    console.log('🔄 Ollama API Request:', { model: MODEL, promptLength: prompt?.length });

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const response = await fetch(`${OLLAMA_API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        stream: stream,
        options: {
          temperature: 0.7,
          top_p: 0.9,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ API Error:', response.status, errorText);
      return NextResponse.json(
        { error: `API error: ${response.status} - ${errorText}` },
        { status: response.status }
      );
    }

    // For streaming
    if (stream) {
      return new Response(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    // For non-streaming - PARSE RESPONSE CORRECTLY
    const data = await response.json();
    console.log('📦 Full API Response:', JSON.stringify(data, null, 2));
    
    // Extract content - FIXED PARSING
    let content = '';
    if (data.message && data.message.content) {
      content = data.message.content;
    } else if (data.response) {
      content = data.response;
    } else if (data.text) {
      content = data.text;
    } else if (data.content) {
      content = data.content;
    }
    
    console.log('✅ Extracted content:', content);
    console.log('✅ Content length:', content.length);
    
    return NextResponse.json({
      success: true,
      content: content,
      fullResponse: data,
    });

  } catch (error) {
    console.error('❌ API Route Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}