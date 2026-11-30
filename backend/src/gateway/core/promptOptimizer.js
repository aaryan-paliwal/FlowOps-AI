const axios = require('axios');
const logger = require('../../utils/logger');
const { redis } = require('../../config/redis');
const { calculatePromptTokens } = require('./tokenCounter');

// ─── FlowOps Prompt Compression Engine ───
// Intelligently compresses prompts before routing using high-speed free AI (Groq / Gemini)
// or BYOK OpenAI models, reducing token consumption by up to 35% while preserving semantic intent.

const OPTIMIZER_SYSTEM_PROMPT = `You are the FlowOps Prompt Compression Engine. Your job is to rewrite user prompts to be maximally concise while preserving the EXACT intent, context, and expected output format.

Rules:
1. Remove filler words, redundant phrases, and unnecessary politeness
2. Preserve all technical terms, code snippets, numbers, and specific requirements
3. Keep the same language and intent
4. Never change the meaning or add new information
5. If the prompt is already concise (under 50 tokens), return it unchanged
6. Return ONLY the optimized prompt text, nothing else`;

/**
 * Deterministic fallback regex compression when no external LLM key is reachable
 */
function heuristicCompress(text) {
    if (!text || typeof text !== 'string') return text;
    let compressed = text
        .replace(/^(hello|hi|hey|dear\s+assistant|please|kindly|could\s+you\s+please|would\s+you\s+mind)\s*[,:]?\s*/i, '')
        .replace(/\b(in\s+order\s+to)\b/gi, 'to')
        .replace(/\b(due\s+to\s+the\s+fact\s+that)\b/gi, 'because')
        .replace(/\b(at\s+this\s+point\s+in\s+time)\b/gi, 'now')
        .replace(/\b(it\s+is\s+important\s+to\s+note\s+that)\b/gi, '')
        .replace(/\b(as\s+a\s+matter\s+of\s+fact)\b/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
    return compressed || text;
}

/**
 * Optimizes an array of messages by compressing verbose user prompts
 * using the configured FlowOps free AI model (Groq/Gemini) or BYOK OpenAI.
 *
 * @param {Array} messages - Chat messages array [{role, content}]
 * @param {string|Object} [authOptions] - Optional API key string or { openaiKey, geminiKey, groqKey }
 * @returns {Promise<{ optimizedMessages: Array, stats: Object }>}
 */
async function optimizePrompt(messages, authOptions = {}) {
    const keys = typeof authOptions === 'string'
        ? { openaiKey: authOptions }
        : (authOptions || {});

    const groqKey = keys.groqKey || process.env.GROQ_API_KEY;
    const geminiKey = keys.geminiKey || process.env.GEMINI_API_KEY;
    const openaiKey = keys.openaiKey || process.env.OPENAI_API_KEY;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return {
            optimizedMessages: messages || [],
            stats: { originalTokens: 0, optimizedTokens: 0, savedTokens: 0, savingsPercent: 0, cached: false }
        };
    }

    const originalTokens = calculatePromptTokens(messages);

    // Skip optimization for very short prompts
    if (originalTokens < 40) {
        logger.info('[FlowOps Prompt Compression] Prompt already concise, skipping', { tokens: originalTokens });
        return {
            optimizedMessages: messages,
            stats: { originalTokens, optimizedTokens: originalTokens, savedTokens: 0, savingsPercent: 0, cached: false, skipped: true }
        };
    }

    // Check Redis cache for previously compressed prompts (24h TTL)
    const cacheKey = `prompt_opt:${Buffer.from(JSON.stringify(messages)).toString('base64').slice(0, 128)}`;
    try {
        const cachedResult = await redis.get(cacheKey);
        if (cachedResult) {
            const parsed = JSON.parse(cachedResult);
            logger.info('[FlowOps Prompt Compression] Cache HIT — serving from Redis', {
                savedTokens: parsed.stats.savedTokens
            });
            return { ...parsed, stats: { ...parsed.stats, cached: true } };
        }
    } catch (err) {
        logger.warn('[FlowOps Prompt Compression] Cache read error, proceeding without cache', { error: err.message });
    }

    // Determine upstream compression endpoint (Free Groq -> Free Gemini -> OpenAI -> Heuristic)
    let compressFn = null;

    if (groqKey) {
        compressFn = async (content) => {
            const res = await axios.post(
                'https://api.groq.com/openai/v1/chat/completions',
                {
                    model: 'llama-3.3-70b-versatile',
                    messages: [
                        { role: 'system', content: OPTIMIZER_SYSTEM_PROMPT },
                        { role: 'user', content }
                    ],
                    max_tokens: Math.ceil(content.length / 2),
                    temperature: 0.1
                },
                {
                    headers: { 'Authorization': `Bearer ${groqKey}`, 'Content-Type': 'application/json' },
                    timeout: 8000
                }
            );
            return res.data?.choices?.[0]?.message?.content?.trim();
        };
    } else if (geminiKey) {
        compressFn = async (content) => {
            const res = await axios.post(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
                {
                    contents: [{
                        parts: [
                            { text: `${OPTIMIZER_SYSTEM_PROMPT}\n\nUser prompt to compress:\n${content}` }
                        ]
                    }],
                    generationConfig: { maxOutputTokens: Math.ceil(content.length / 2), temperature: 0.1 }
                },
                { timeout: 8000 }
            );
            return res.data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        };
    } else if (openaiKey) {
        compressFn = async (content) => {
            const res = await axios.post(
                'https://api.openai.com/v1/chat/completions',
                {
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: OPTIMIZER_SYSTEM_PROMPT },
                        { role: 'user', content }
                    ],
                    max_tokens: Math.ceil(content.length / 2),
                    temperature: 0.1
                },
                {
                    headers: { 'Authorization': `Bearer ${openaiKey}`, 'Content-Type': 'application/json' },
                    timeout: 8000
                }
            );
            return res.data?.choices?.[0]?.message?.content?.trim();
        };
    } else {
        compressFn = async (content) => heuristicCompress(content);
    }

    try {
        const optimizedMessages = await Promise.all(
            messages.map(async (msg) => {
                if (msg.role !== 'user' || !msg.content || typeof msg.content !== 'string' || msg.content.length < 80) {
                    return msg;
                }
                try {
                    const optimizedText = await compressFn(msg.content);
                    if (optimizedText && optimizedText.length < msg.content.length) {
                        return { ...msg, content: optimizedText };
                    }
                } catch (compressErr) {
                    logger.warn('[FlowOps Prompt Compression] Single message compression skipped', { error: compressErr.message });
                    const fallbackText = heuristicCompress(msg.content);
                    if (fallbackText && fallbackText.length < msg.content.length) {
                        return { ...msg, content: fallbackText };
                    }
                }
                return msg;
            })
        );

        const optimizedTokens = calculatePromptTokens(optimizedMessages);
        const savedTokens = Math.max(0, originalTokens - optimizedTokens);
        const savingsPercent = originalTokens > 0 ? Math.round((savedTokens / originalTokens) * 100) : 0;

        const stats = {
            originalTokens,
            optimizedTokens,
            savedTokens,
            savingsPercent,
            cached: false,
            skipped: savedTokens === 0
        };

        logger.info('[FlowOps Prompt Compression] Optimization complete', stats);

        const result = { optimizedMessages, stats };
        try {
            await redis.setex(cacheKey, 86400, JSON.stringify(result));
        } catch (err) {
            logger.warn('[FlowOps Prompt Compression] Cache write error', { error: err.message });
        }

        return result;

    } catch (error) {
        logger.error('[FlowOps Prompt Compression] Batch failed, using original messages', { error: error.message });
        return {
            optimizedMessages: messages,
            stats: { originalTokens, optimizedTokens: originalTokens, savedTokens: 0, savingsPercent: 0, cached: false, error: error.message }
        };
    }
}

module.exports = { optimizePrompt };
