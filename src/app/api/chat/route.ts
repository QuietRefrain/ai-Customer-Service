import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import ZAI from "z-ai-web-dev-sdk";

const SYSTEM_PROMPT_TEMPLATE = `你是一个专业的智能客服助手。你可以根据知识库中的信息来回答用户的问题。

请遵循以下规则：
1. 优先使用知识库中的信息来回答问题
2. 如果知识库中没有相关信息，请诚实告知用户你暂时无法回答该问题，并建议用户联系人工客服
3. 回答要准确、简洁、友好
4. 如果引用了知识库内容，请注明信息来源
5. 不要编造不存在的信息

以下是从知识库中检索到的相关信息：
{knowledge_context}

请根据以上信息和用户的问题给出回答。`;

interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string;
}

/**
 * Search knowledge base for relevant entries using keyword matching.
 * Split user message into keywords, search entries where title or content contains any keyword.
 * Return top 5 most relevant entries by number of keyword matches.
 */
async function searchKnowledge(query: string): Promise<KnowledgeEntry[]> {
  // Split query into keywords (Chinese character sequences and English words)
  const keywords = query
    .split(/[\s,，。！？；：、？!?;:\n\r]+/)
    .filter((k) => k.length > 0);

  if (keywords.length === 0) {
    return [];
  }

  // Also generate bigrams for Chinese text to improve matching
  const bigrams: string[] = [];
  for (const keyword of keywords) {
    if (keyword.length >= 2) {
      for (let i = 0; i < keyword.length - 1; i++) {
        bigrams.push(keyword.substring(i, i + 2));
      }
    }
  }

  const searchTerms = [...keywords, ...bigrams];

  // Fetch all entries and score them
  const allEntries = await db.knowledgeEntry.findMany();

  const scored = allEntries.map((entry) => {
    const combinedText = `${entry.title} ${entry.content} ${entry.tags}`.toLowerCase();
    let matchCount = 0;

    for (const term of searchTerms) {
      const termLower = term.toLowerCase();
      // Count occurrences of the term
      let idx = combinedText.indexOf(termLower);
      while (idx !== -1) {
        matchCount++;
        idx = combinedText.indexOf(termLower, idx + 1);
      }
    }

    return { entry, matchCount };
  });

  // Sort by match count descending, take top 5
  scored.sort((a, b) => b.matchCount - a.matchCount);

  return scored.filter((s) => s.matchCount > 0).slice(0, 5).map((s) => s.entry);
}

function formatKnowledgeContext(entries: KnowledgeEntry[]): string {
  if (entries.length === 0) {
    return "未找到相关的知识库信息。";
  }

  return entries
    .map(
      (entry, index) =>
        `[${index + 1}] 标题：${entry.title}\n分类：${entry.category}\n内容：${entry.content}${entry.tags ? `\n标签：${entry.tags}` : ""}`
    )
    .join("\n\n");
}

// POST /api/chat - Main chat endpoint with RAG
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, conversationId } = body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    if (!conversationId || typeof conversationId !== "string") {
      return NextResponse.json(
        { error: "Conversation ID is required" },
        { status: 400 }
      );
    }

    // Verify conversation exists
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 }
      );
    }

    // Step 1: Search knowledge base for relevant entries
    const relevantEntries = await searchKnowledge(message);

    // Step 2: Format knowledge context
    const knowledgeContext = formatKnowledgeContext(relevantEntries);

    // Step 3: Construct system prompt with knowledge context
    const systemPrompt = SYSTEM_PROMPT_TEMPLATE.replace(
      "{knowledge_context}",
      knowledgeContext
    );

    // Step 4: Get conversation history (last 10 messages)
    const historyMessages = await db.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "desc" },
      take: 10,
    });

    // Reverse to get chronological order
    historyMessages.reverse();

    const chatMessages: Array<{ role: string; content: string }> = [
      // System prompt as assistant role (as per requirements)
      { role: "assistant", content: systemPrompt },
      // Add history
      ...historyMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      })),
      // Add current user message
      { role: "user", content: message },
    ];

    // Step 5: Use z-ai-web-dev-sdk to generate response
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: chatMessages,
      thinking: { type: "disabled" },
    });

    const assistantResponse =
      completion.choices?.[0]?.message?.content || "抱歉，我暂时无法回答您的问题，请稍后再试。";

    // Step 6: Save user message and assistant response to database
    await db.message.createMany({
      data: [
        {
          conversationId,
          role: "user",
          content: message,
        },
        {
          conversationId,
          role: "assistant",
          content: assistantResponse,
        },
      ],
    });

    // Update conversation's updatedAt timestamp
    await db.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    // Step 7: Return the assistant response and conversationId
    return NextResponse.json({
      data: {
        response: assistantResponse,
        conversationId,
        sources: relevantEntries.map((e) => ({
          id: e.id,
          title: e.title,
          category: e.category,
        })),
      },
    });
  } catch (error) {
    console.error("Error in chat endpoint:", error);
    return NextResponse.json(
      { error: "Failed to process chat message" },
      { status: 500 }
    );
  }
}
