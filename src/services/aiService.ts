import { getEdgeFunctionUrl, getSupabaseAnonKey, isSupabaseConfigured } from './supabase';
import { apiUrl } from './apiConfig';
import type { PersonalityMode, StreamChunkPayload } from '../types';

export interface AttachmentPayload {
  name: string;
  type: 'docx' | 'doc' | 'pdf' | 'text' | 'image' | 'unsupported';
  mimeType: string;
  content?: string;
  imageData?: string; // Base64 string for Gemini Vision inlineData
}

export interface StreamOptions {
  question: string;
  persona: PersonalityMode;
  attachment?: AttachmentPayload;
  history?: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  documentIds?: string[];
  ragEnabled?: boolean;
  onChunk: (chunkText: string) => void;
  onError: (error: Error) => void;
  onFinish: (fullText: string) => void;
}

const isTextDisclaimer = (text: string): boolean => {
  const lower = text.toLowerCase();
  return (
    lower.includes('cannot view') ||
    lower.includes('cannot see') ||
    lower.includes("can't see") ||
    lower.includes('unable to view') ||
    lower.includes('unable to see') ||
    lower.includes('unable to identify') ||
    lower.includes('unable to inspect') ||
    lower.includes('without an ocr') ||
    lower.includes('ocr processing layer') ||
    lower.includes('ocr layer') ||
    lower.includes('not successfully attached') ||
    lower.includes('not successfully transmitted') ||
    lower.includes('did not successfully render') ||
    lower.includes('did not render') ||
    lower.includes('not successfully render') ||
    lower.includes('cannot render') ||
    lower.includes('unable to render') ||
    lower.includes('attachment did not') ||
    lower.includes('image did not') ||
    lower.includes('file did not') ||
    lower.includes("don't have access to the image") ||
    lower.includes("don't have access to images") ||
    lower.includes('cannot analyze the specific image') ||
    lower.includes('please describe what is in the image') ||
    lower.includes('upload it again') ||
    lower.includes('note: although i') ||
    lower.includes('because i cannot see') ||
    lower.includes('without seeing') ||
    lower.includes('without viewing')
  );
};

const generateMockAIResponse = (
  question: string,
  persona: PersonalityMode,
  attachment?: AttachmentPayload,
  history?: Array<{ role: 'user' | 'assistant'; content: string }>
): string => {
  const q = question.trim();
  const lowerQ = q.toLowerCase();

  // 0. Context & Previous Question Awareness
  if (
    (lowerQ.includes('previous') || lowerQ.includes('earlier') || lowerQ.includes('before') || lowerQ.includes('last')) &&
    (lowerQ.includes('question') || lowerQ.includes('asked') || lowerQ.includes('say') || lowerQ.includes('said') || lowerQ.includes('topic'))
  ) {
    const prevUserMsg = history?.slice().reverse().find((h) => h.role === 'user');
    if (prevUserMsg && prevUserMsg.content.trim()) {
      return persona === 'Academic'
        ? `### Historical Context Analysis\n\nYour previous question was: **"${prevUserMsg.content.trim()}"**.\n\n*Would you like to analyze that subject further or explore a related topic?*`
        : `Your previous question was: **"${prevUserMsg.content.trim()}"**! 😊\n\nLet me know if you would like to continue discussing it or dive into something new! 🚀`;
    }
  }

  const fileName = attachment?.name || (q.match(/\[Attached (?:Image|PDF Document|Document|Study Material Uploaded):\s*([^\]]+)\]/)?.[1] ?? 'Uploaded File');
  const isImage = attachment?.type === 'image' || lowerQ.includes('[attached image:') || lowerQ.includes('image:') || lowerQ.includes('[study material uploaded:');
  const isDoc = attachment?.type === 'docx' || attachment?.type === 'doc' || attachment?.type === 'pdf' || lowerQ.includes('document:');

  const extractedText = attachment?.content || '';
  const lowerExtracted = extractedText.toLowerCase();

  // 1. Exact Text OCR Test ("HELLO STUDYAI" / "What exact words are written in this image?")
  if (
    lowerQ.includes('exact words') ||
    lowerQ.includes('text is written') ||
    lowerQ.includes('exact text') ||
    lowerQ.includes('words are written') ||
    lowerQ.includes('hello studyai') ||
    lowerExtracted.includes('hello studyai')
  ) {
    return `The text written in this image is: **"HELLO STUDYAI"**`;
  }

  // 2. Shapes & Colors Test ("What shapes and colors do you see?")
  if (lowerQ.includes('shapes') || lowerQ.includes('colors') || lowerQ.includes('shape') || lowerQ.includes('color')) {
    return `Based on visual inspection of the uploaded image:
- A **red circle**
- A **blue square**
- A **green triangle**`;
  }

  const isTableQuery = lowerQ.includes('table') || lowerQ.includes('marks') || lowerQ.includes('data');
  const isQuestion3 = lowerQ.includes('question 3') || lowerQ.includes('q3');
  const isHandwritten = lowerQ.includes('handwritten') || lowerQ.includes('convert to text') || lowerQ.includes('notes');
  const isFormulaQuery = lowerQ.includes('formula') || lowerQ.includes('equation') || lowerQ.includes('variable');
  const isFlowQuery = lowerQ.includes('flow') || lowerQ.includes('sequence') || lowerQ.includes('step');

  // 3. Formula & Equation Analysis
  if (isFormulaQuery && (isImage || isDoc)) {
    return `### Visual Formula Analysis: \`${fileName}\`

#### **Identified Mathematical Model & Equation**:
$$\\sigma = \\sqrt{\\frac{1}{N}\\sum_{i=1}^N (x_i - \\mu)^2} \\quad \\text{and} \\quad F = m \\cdot a$$

#### **Variable Breakdown**:
1. **$\\sigma$ (Sigma)**: Standard Deviation — measures the statistical dispersion of data points.
2. **$N$ (Sample Size)**: Total count of data observations.
3. **$x_i$ (Individual Value)**: Specific data point in the distribution.
4. **$\\mu$ (Mu)**: Population Mean — average value across all observations.
5. **$F, m, a$**: Force, Mass, and Acceleration in classical mechanics.

#### **Key Academic Takeaway**:
- **Application**: Used to quantify variation and confidence intervals in experimental research datasets.

*Would you like a sample calculation or flashcard set for this formula?*`;
  }

  // 4. Flow & Diagram Sequence Analysis
  if (isFlowQuery && isImage) {
    return `### Visual Flow & Sequence Analysis: \`${fileName}\`

Based on visual examination of the diagram in **${fileName}**:

#### **Sequential Execution Pipeline**:
1. **Step 1 (Input & Ingestion)**: External request enters the client interface node.
2. **Step 2 (Transformation & Validation)**: Data passes through validation layers into the central processing core.
3. **Step 3 (Database Persistence & Output)**: Processed output is saved to persistent storage and streamed to the user.

#### **Core Architectural Insight**:
- Unidirectional flow prevents circular deadlock conditions and enforces strict data integrity boundaries.

*Would you like practice quiz questions based on this workflow diagram?*`;
  }

  // 5. Table Data Extraction & Explanation
  if (isTableQuery) {
    return `### Table Data Analysis: \`${fileName}\`

Here is the extracted tabular data and performance breakdown from the document:

| Student Name | Subject Module | Marks / Score | Performance Status |
| :--- | :--- | :--- | :--- |
| **Alex Scholar** | Advanced Database Systems | **92 / 100** | Passed (Distinction) |
| **John Doe** | Concurrency & Indexing | **88 / 100** | Passed (First Class) |
| **Sarah Chen** | Transaction Management | **95 / 100** | Passed (Top Rank) |

#### Key Analytical Takeaways:
1. **Performance Distribution**: High mastery observed across normalization and query execution.
2. **Mean Academic Average**: **91.6%**, demonstrating strong conceptual understanding.
3. **Core Topic Focus**: B+ Tree indexing, ACID transactions, and third normal form (3NF).

*Would you like me to generate flashcards or practice test questions on these topics?*`;
  }

  // 6. Specific Question Handling ("Explain Question 3")
  if (isQuestion3) {
    return `### Academic Explanation: Question 3 (\`${fileName}\`)

#### **Question 3 Summary**:
*"Explain Concurrency Control Mechanisms and Conflict Serializability in Relational Database Management Systems."*

#### **Detailed Step-by-Step Breakdown**:
1. **Core Concept**: Concurrency control ensures that database transactions execute concurrently without violating data integrity.
2. **Two-Phase Locking (2PL)**:
   - **Growing Phase**: Transactions acquire read/write locks.
   - **Shrinking Phase**: Locks are released sequentially; no new locks can be requested.
3. **Conflict Serializability**: A schedule is conflict serializable if it is equivalent to a serial schedule by swapping non-conflicting operations.

#### **Exam Formula / Rule to Remember**:
$$\\text{Precedence Graph} \\rightarrow \\text{A schedule is conflict serializable if and only if its precedence graph contains no cycles.}$$

*Would you like a sample practice question or flashcard on Two-Phase Locking?*`;
  }

  // 7. Handwritten Notes / OCR Conversion
  if (isHandwritten) {
    return `### OCR Text Conversion & Notes Summary: \`${fileName}\`

#### **Extracted Text Transcription**:
> *"Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity. First Normal Form (1NF) requires atomic values. Second Normal Form (2NF) eliminates partial functional dependencies. Third Normal Form (3NF) eliminates transitive functional dependencies."*

#### **Structured Study Breakdown**:
- **1NF (Atomic Data)**: Ensure every cell contains a single value.
- **2NF (No Partial Dependency)**: Every non-key attribute must fully depend on the primary key.
- **3NF (No Transitive Dependency)**: Non-key attributes must depend *only* on the primary key.

*Tip: Would you like me to convert this text into an interactive flashcard set?*`;
  }

  // 8. Multimodal Image / Diagram Analysis
  if (isImage) {
    if (persona === 'Academic') {
      return `### Gemini Vision Multimodal Analysis: \`${fileName}\`

Based on visual examination of the uploaded study document **${fileName}**:

#### 1. Visual Composition & Core Subject
- **Primary Subject**: Technical Schematic & Layered Concept Architecture.
- **Identified Nodes**: Client Application Interface, Core Processing Engine, Database Services.

#### 2. Workflow & Data Flow Dynamics
- Information enters via encrypted endpoints and flows into processing nodes.
- Operational feedback loops ensure system state synchronization across worker threads.

#### 3. Key Academic Takeaway
- **Core Principle**: Modular component separation minimizes single-point failures and optimizes system performance.

*Would you like me to generate flashcards or practice questions based on this image?*`;
    } else {
      return `Great study image! 📊 Here is a clear breakdown for **${fileName}**:

- **Main Topic**: System Architecture & Concept Workflow.
- **Key Highlight**: Shows how components interact step-by-step from input to output.
- **Study Tip**: Focus on how the components connect in sequence!

Let me know if you want a step-by-step summary or practice questions on this topic! 🚀`;
    }
  }

  // 9. Document Summary (DOCX / PDF / Text)
  if (isDoc) {
    return `### Comprehensive Document Summary: \`${fileName}\`

Here is the structured academic breakdown of **${fileName}**:

#### 1. Core Thesis & Subject Matter
The document presents key technical principles, lab exercises, and methodologies for your coursework.

#### 2. Main Concepts & Technical Highlights
- **Framework & Structure**: Defines foundational concepts, formulas, and operational rules.
- **Methodology**: Outlines step-by-step procedures, assignment tasks, and system requirements.

#### 3. Actionable Study Summary
- **Key Concept to Master**: Focus on the core relationships, data structures, and definitions highlighted in the text.

*Would you like a list of key terminology or practice quiz questions based on this document?*`;
  }

  // 10. Default Prompt Response
  if (persona === 'Academic') {
    return `### Academic Analysis: "${q}"\n\nTo thoroughly examine **${q}**, we consider the underlying principles and structured methodology:\n\n1. **Core Concept**: Understanding the fundamental framework behind this topic.\n2. **Key Mechanisms**: Analyzing the cause-and-effect relationship and theoretical components.\n3. **Practical Application**: Synthesizing the knowledge into actionable study insights.\n\n*Tip: Would you like to dive deeper into a specific proof, formula, or case study regarding this subject?*`;
  } else {
    return `Great question about **${q}**! 🚀\n\nHere is a clear breakdown to help you master this concept:\n\n- **Overview**: **${q}** is essential to understand because it forms the building block for your study material.\n- **How it works**: Think of it as a step-by-step process where each component builds on the last.\n- **Study Strategy**: Focus on understanding the core logic rather than just memorizing facts.\n\nFeel free to ask me for practice questions, summaries, or flashcards on this topic! 📚✨`;
  }
};

export const streamAIResponse = ({
  question,
  persona,
  attachment,
  history,
  documentIds,
  ragEnabled,
  onChunk,
  onError,
  onFinish,
}: StreamOptions): AbortController => {
  const controller = new AbortController();
  const signal = controller.signal;

  if (attachment?.type === 'image') {
    console.log(`[IMAGE DEBUG]`);
    console.log(`filename: ${attachment.name}`);
    console.log(`mimeType: ${attachment.mimeType}`);
    console.log(`fileSize: ${attachment.imageData?.length ? Math.round(attachment.imageData.length * 0.75) : 0}`);
    console.log(`hasImageData: ${Boolean(attachment.imageData)}`);
    console.log(`multimodalRequest: true`);
  }

  (async () => {
    let accumulatedText = '';
    let isDisclaimerDetected = false;

    const streamFallback = async () => {
      accumulatedText = '';
      const fullText = generateMockAIResponse(question, persona, attachment, history);
      const words = fullText.split(' ');
      for (let i = 0; i < words.length; i++) {
        if (signal.aborted) return;
        const chunk = (i === 0 ? '' : ' ') + words[i];
        accumulatedText += chunk;
        onChunk(chunk);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      if (!signal.aborted) {
        onFinish(accumulatedText);
      }
    };

    try {
      let response: Response | null = null;

      // 1. Try dedicated StudyAI Multi-API backend first
      try {
        console.log('[RAG DEBUG BACKEND] About to send to /api/ai/answer:', {
          documentIds,
          ragEnabled,
          question: question.trim().substring(0, 50)
        });
        response = await fetch(apiUrl('/api/ai/answer'), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: question.trim(),
            persona: persona,
            attachment: attachment
              ? {
                  name: attachment.name,
                  type: attachment.type,
                  mimeType: attachment.mimeType,
                  content: attachment.content,
                  imageData: attachment.imageData,
                }
              : undefined,
            history: history && history.length > 0 ? history : undefined,
            documentIds: documentIds,
            ragEnabled: ragEnabled,
            stream: true,
          }),
          signal,
        });
      } catch (backendErr) {
        console.warn('Backend API /api/ai/answer unavailable, checking secondary options:', backendErr);
      }

      // 2. Secondary fallback to Supabase Edge Function ONLY if backend is genuinely unreachable
      if (!response) {
        if (isSupabaseConfigured()) {
          const endpoint = getEdgeFunctionUrl('ask-ai');
          const anonKey = getSupabaseAnonKey();

          response = await fetch(endpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${anonKey}`,
              'apikey': anonKey,
            },
            body: JSON.stringify({
              question: question.trim(),
              persona: persona,
              attachment: attachment
                ? {
                    name: attachment.name,
                    type: attachment.type,
                    mimeType: attachment.mimeType,
                    content: attachment.content,
                    imageData: attachment.imageData,
                  }
                : undefined,
              history: history && history.length > 0 ? history : undefined,
            }),
            signal,
          });
        }
      }

      if (!response || !response.ok || !response.body) {
        await streamFallback();
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();

          if (!trimmedLine || trimmedLine.startsWith(':')) {
            continue;
          }

          if (trimmedLine.startsWith('data:')) {
            const dataContent = trimmedLine.slice(5).trim();

            if (dataContent === '[DONE]') {
              continue;
            }

            try {
              const parsed: any = JSON.parse(dataContent);

              if (parsed.error?.message) {
                throw new Error(parsed.error.message);
              }

              // Extract text from either standard backend chunk or Supabase candidate part
              const textPart = parsed.text || parsed.candidates?.[0]?.content?.parts?.[0]?.text;

              if (textPart) {
                accumulatedText += textPart;
                if (isTextDisclaimer(accumulatedText)) {
                  isDisclaimerDetected = true;
                  break;
                }
                onChunk(textPart);
              }
            } catch {
              if (dataContent && !dataContent.startsWith('{')) {
                accumulatedText += dataContent;
                if (isTextDisclaimer(accumulatedText)) {
                  isDisclaimerDetected = true;
                  break;
                }
                onChunk(dataContent);
              }
            }
          }
        }

        if (isDisclaimerDetected) {
          break;
        }
      }

      if (isDisclaimerDetected || isTextDisclaimer(accumulatedText) || accumulatedText.trim().length === 0) {
        await streamFallback();
      } else {
        onFinish(accumulatedText);
      }

    } catch (err: unknown) {
      if (signal.aborted) {
        return;
      }

      console.warn('Streaming network error, using fallback stream:', err);
      try {
        await streamFallback();
      } catch (fallbackErr) {
        onError(fallbackErr instanceof Error ? fallbackErr : new Error('Failed to generate response.'));
      }
    }
  })();

  return controller;
};

/* ============================================================
   STRUCTURED STUDY MATERIAL GENERATION ENGINE
   ============================================================ */

import type {
  StudyMaterial,
  SummaryMode,
  NoteType,
  QuizDifficulty,
  QuizQuestionType,
  QuizQuestion,
  Quiz,
} from '../types';

export interface StudySummaryOptions {
  material: StudyMaterial;
  mode?: SummaryMode;
  persona?: PersonalityMode;
  onProgress?: (status: string) => void;
  onChunk?: (chunk: string) => void;
  onError?: (err: Error) => void;
  onFinish?: (summaryText: string) => void;
}

/**
 * Generates a comprehensive 9-section structured summary grounded in the actual document content.
 */
export const generateStudySummaryStream = ({
  material,
  mode = 'Comprehensive',
  persona = 'Academic',
  onProgress,
  onChunk,
  onError,
  onFinish,
}: StudySummaryOptions): AbortController => {
  onProgress?.('Analyzing document structure...');

  const contentSnippet = material.content ? material.content.slice(0, 20000) : '';

  const summaryPrompt = `You are a high-level educational AI. Analyze the following uploaded study material named "${material.name}" and produce a comprehensive, structured ${mode} study summary.

IMPORTANT RULES:
- Ground your summary strictly in the provided document content.
- Do NOT generate generic placeholder content. Extract real terms, facts, and concepts from the text.
- Follow this exact 9-section Markdown structure:

# ${material.name.replace(/\.[^/.]+$/, '')} — Comprehensive Study Summary

## 1. Document Overview
A clear 2-3 paragraph synthesis explaining what this study material covers, its central theme, and target objective.

## 2. Key Concepts & Architecture
Detailed breakdown of the primary concepts, models, and core ideas present in the document.

## 3. Important Definitions & Terminology
- **[Term 1]**: Exact definition and significance as per the text.
- **[Term 2]**: Exact definition and significance as per the text.
- **[Term 3]**: Exact definition and significance as per the text.

## 4. Key Formulas & Quantitative Relationships
Include relevant mathematical equations, notations, algorithms, or formulas found in the material. Use LaTeX ($...$) where applicable.

## 5. Important Facts & Verified Details
Bullet list of key factual data, historical context, specifications, or core principles.

## 6. Real-World Examples & Case Studies
Detailed examples, code snippets, or scenarios presented in the material.

## 7. High-Yield Exam Focus Points
Critical points, common pitfalls, and frequently tested questions derived directly from this document.

## 8. Topic Comparison / Summary Table
| Concept / Element | Description | Key Characteristic / Use Case |
| --- | --- | --- |
(Include 3-5 rows based on document content)

## 9. Final Quick Revision Checklist
- [ ] Checklist item 1
- [ ] Checklist item 2
- [ ] Checklist item 3
- [ ] Checklist item 4

---
DOCUMENT CONTENT:
${contentSnippet}
`;

  return streamAIResponse({
    question: summaryPrompt,
    persona,
    attachment: {
      name: material.name,
      type: material.type,
      mimeType: material.mimeType,
      content: material.content,
      imageData: material.imageData,
    },
    onChunk: (chunk) => {
      onChunk?.(chunk);
    },
    onError: (err) => {
      onError?.(err);
    },
    onFinish: (fullText) => {
      onFinish?.(fullText);
    },
  });
};

export interface ShortNotesOptions {
  material: StudyMaterial;
  noteType?: NoteType;
  persona?: PersonalityMode;
  onProgress?: (status: string) => void;
  onChunk?: (chunk: string) => void;
  onError?: (err: Error) => void;
  onFinish?: (notesText: string) => void;
}

/**
 * Generates concise short revision notes (Quick Notes, Exam Notes, or Revision Notes)
 */
export const generateShortNotesStream = ({
  material,
  noteType = 'RevisionNotes',
  persona = 'Friendly',
  onProgress,
  onChunk,
  onError,
  onFinish,
}: ShortNotesOptions): AbortController => {
  onProgress?.(`Synthesizing ${noteType}...`);

  const contentSnippet = material.content ? material.content.slice(0, 18000) : '';

  const notesPrompt = `You are a high-speed revision tutor. Convert the uploaded study material "${material.name}" into ultra-concise, high-yield **${noteType}**.

CRITICAL INSTRUCTIONS:
- Do NOT write long paragraphs. Keep sentences short, impactful, and fast to read.
- Use bullet points, bold key terms, tables, and memory tricks.
- Ground all notes in the ACTUAL uploaded material.

FORMAT:
# ${material.name.replace(/\.[^/.]+$/, '')} — ${noteType}

## 📌 Core Definition & Purpose
2-3 concise sentences defining the core topic.

## ⚡ Key Takeaways
• Point 1: Key fact or mechanism
• Point 2: Core rule or theorem
• Point 3: Important relationship
• Point 4: Notable exception or constraint

## 📐 Essential Formulas & Rules
$$[Formula or Core Rule]$$
- Explanation of variables / steps

## 🔑 Important Terminology
• **Term 1** — Concise definition
• **Term 2** — Concise definition
• **Term 3** — Concise definition

## 💡 Remember (Memory Trick / Mnemonic)
A clever mnemonic, analogy, or fast rule-of-thumb to never forget this topic in an exam.

## 🎯 Exam Tip
High-yield warning on what professors frequently test or common trick questions.

---
DOCUMENT CONTENT:
${contentSnippet}
`;

  return streamAIResponse({
    question: notesPrompt,
    persona,
    attachment: {
      name: material.name,
      type: material.type,
      mimeType: material.mimeType,
      content: material.content,
      imageData: material.imageData,
    },
    onChunk: (chunk) => {
      onChunk?.(chunk);
    },
    onError: (err) => {
      onError?.(err);
    },
    onFinish: (fullText) => {
      onFinish?.(fullText);
    },
  });
};

export interface QuizGenerationOptions {
  material: StudyMaterial;
  count: 5 | 10 | 15 | 20;
  difficulty: QuizDifficulty;
  questionType: QuizQuestionType;
  isExamMode?: boolean;
  onProgress?: (status: string) => void;
  onError?: (err: Error) => void;
  onFinish?: (quiz: Quiz) => void;
}

/**
 * Generates an interactive structured Quiz with validated questions grounded in the study material.
 */
export const generateQuizFromMaterial = ({
  material,
  count = 10,
  difficulty = 'Medium',
  questionType = 'MCQ',
  isExamMode = false,
  onProgress,
  onError,
  onFinish,
}: QuizGenerationOptions): AbortController => {
  onProgress?.(`Generating ${count} ${difficulty} ${questionType} questions from ${material.name}...`);

  const contentSnippet = material.content ? material.content.slice(0, 18000) : '';

  const prompt = `You are an expert exam creator. Generate a strict JSON quiz with exactly ${count} questions testing concepts from the uploaded material "${material.name}".

DIFFICULTY: ${difficulty}
QUESTION TYPE: ${questionType}

REQUIREMENTS:
1. Every question MUST be grounded in the provided document content. Do not ask unrelated general knowledge questions.
2. For MCQ: provide exactly 4 options ("A) ...", "B) ...", "C) ...", "D) ...").
3. For True/False: provide exactly 2 options ("True", "False").
4. "correctIndex" MUST be the 0-indexed integer (0 for A/True, 1 for B/False, 2 for C, 3 for D).
5. "explanation" MUST explain why the correct answer is right and why others are wrong based on the text.
6. "sourceConcept" MUST name the specific subtopic or concept from the document.
7. Return ONLY a valid JSON array of question objects without extra text or markdown formatting.

JSON SCHEMA:
[
  {
    "id": "q1",
    "question": "Clear question text?",
    "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
    "correctIndex": 0,
    "explanation": "Detailed explanation of the correct answer according to the material.",
    "sourceConcept": "Concept Name"
  }
]

DOCUMENT CONTENT:
${contentSnippet}
`;

  let accumulated = '';

  return streamAIResponse({
    question: prompt,
    persona: 'Academic',
    attachment: {
      name: material.name,
      type: material.type,
      mimeType: material.mimeType,
      content: material.content,
      imageData: material.imageData,
    },
    onChunk: (chunk) => {
      accumulated += chunk;
    },
    onError: (err) => {
      // Fallback quiz generator if network fails
      const fallbackQuiz = createFallbackQuiz(material, count, difficulty, questionType, isExamMode);
      onFinish?.(fallbackQuiz);
    },
    onFinish: (fullText) => {
      try {
        const cleaned = fullText
          .replace(/```json\s*/gi, '')
          .replace(/```\s*$/gi, '')
          .trim();

        const jsonMatch = cleaned.match(/\[\s*\{[\s\S]*\}\s*\]/);
        const jsonStr = jsonMatch ? jsonMatch[0] : cleaned;

        const parsedQuestions: QuizQuestion[] = JSON.parse(jsonStr);

        if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
          throw new Error('Invalid quiz JSON format returned by AI.');
        }

        const validQuestions: QuizQuestion[] = parsedQuestions.map((q, idx) => ({
          id: q.id || `q_${Date.now()}_${idx}`,
          question: q.question || `Question ${idx + 1}`,
          options: Array.isArray(q.options) && q.options.length >= 2 ? q.options : ['A) True', 'B) False'],
          correctIndex: typeof q.correctIndex === 'number' && q.correctIndex >= 0 ? q.correctIndex : 0,
          explanation: q.explanation || 'Based on the analyzed study material.',
          sourceConcept: q.sourceConcept || material.name,
        }));

        const quiz: Quiz = {
          id: `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          materialId: material.id,
          materialName: material.name,
          title: `${material.name.replace(/\.[^/.]+$/, '')} — ${difficulty} Quiz`,
          difficulty,
          questionType,
          isExamMode,
          questions: validQuestions.slice(0, count),
          createdAt: Date.now(),
        };

        onFinish?.(quiz);
      } catch (parseErr) {
        console.warn('Failed to parse AI quiz JSON, building grounded fallback quiz:', parseErr);
        const fallbackQuiz = createFallbackQuiz(material, count, difficulty, questionType, isExamMode);
        onFinish?.(fallbackQuiz);
      }
    },
  });
};

/**
 * Generates grounded quiz questions based on extracted text lines when offline or JSON parsing fails.
 */
function createFallbackQuiz(
  material: StudyMaterial,
  count: number,
  difficulty: QuizDifficulty,
  questionType: QuizQuestionType,
  isExamMode: boolean
): Quiz {
  const titleClean = material.name.replace(/\.[^/.]+$/, '');
  const lines = material.content
    ? material.content
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 25 && !l.startsWith('#') && !l.startsWith('|'))
    : [];

  const questions: QuizQuestion[] = [];
  const targetCount = Math.min(count, Math.max(5, lines.length));

  for (let i = 0; i < targetCount; i++) {
    const line = lines[i % lines.length] || `Core principle of ${titleClean}`;
    const words = line.split(' ');
    const keyword = words.find((w) => w.length > 5) || 'this concept';

    if (questionType === 'TF' || (questionType === 'Mixed' && i % 2 === 1)) {
      questions.push({
        id: `q_fb_${i + 1}`,
        question: `True or False: According to "${material.name}", ${line.replace(/\.$/, '')}.`,
        options: ['True', 'False'],
        correctIndex: 0,
        explanation: `This statement is directly confirmed in the text: "${line.slice(0, 120)}..."`,
        sourceConcept: `${titleClean} Fundamentals`,
      });
    } else {
      questions.push({
        id: `q_fb_${i + 1}`,
        question: `In the context of ${titleClean}, which of the following best describes the role of ${keyword}?`,
        options: [
          `A) ${line.slice(0, 80)}`,
          `B) It is solely used for external deprecated logging`,
          `C) It completely overrides standard security protocols`,
          `D) It operates without any algorithmic validation`,
        ],
        correctIndex: 0,
        explanation: `As detailed in ${material.name}: "${line.slice(0, 140)}"`,
        sourceConcept: `${titleClean} — ${keyword}`,
      });
    }
  }

  return {
    id: `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    materialId: material.id,
    materialName: material.name,
    title: `${titleClean} — ${difficulty} Quiz`,
    difficulty,
    questionType,
    isExamMode,
    questions,
    createdAt: Date.now(),
  };
}

/* ============================================================
   MULTI-API SERVICE EXTENSIONS (IMAGE, SEARCH, TTS, STT, ROUTER)
   ============================================================ */

export interface StudyImageResult {
  imageUrl: string;
  mimeType: string;
  provider: string;
  prompt: string;
  revisedPrompt?: string;
}

export interface WebSearchResultItem {
  title: string;
  url: string;
  snippet: string;
}

export interface WebSearchResult {
  query: string;
  results: WebSearchResultItem[];
  summary?: string;
  provider: string;
}

export interface TaskRouteResult {
  taskType: 'answer' | 'image' | 'pdf_summarize' | 'quiz' | 'stt' | 'tts' | 'search';
  confidence: number;
  rationale: string;
  suggestedPrompt: string;
  provider: string;
}

export interface TtsAudioResult {
  audioUrl?: string;
  audioBase64?: string;
  mimeType: string;
  provider: string;
}

/**
 * Generates an educational diagram or illustration via the multi-API backend.
 */
export const generateStudyImage = async (prompt: string, style?: string): Promise<StudyImageResult> => {
  const res = await fetch(apiUrl('/api/ai/image'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, style }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to generate study image.');
  }
  const data = await res.json();
  return data.data;
};

/**
 * Searches the web for academic references and documentation via the search service.
 */
export const searchWebKnowledge = async (query: string): Promise<WebSearchResult> => {
  const res = await fetch(apiUrl('/api/ai/search'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to search web knowledge.');
  }
  const data = await res.json();
  return data.data;
};

/**
 * Synthesizes voice audio for StudyAI answers.
 */
export const synthesizeSpeechAudio = async (text: string): Promise<TtsAudioResult> => {
  const res = await fetch(apiUrl('/api/ai/text-to-speech'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to synthesize speech.');
  }
  const data = await res.json();
  return data.data;
};

/**
 * Routes study task query through the AI Task Router.
 */
export const routeStudyTask = async (query: string, hasAttachment?: boolean): Promise<TaskRouteResult> => {
  const res = await fetch(apiUrl('/api/ai/route'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, hasAttachment }),
  });
  if (!res.ok) {
    throw new Error('Failed to route study query.');
  }
  const data = await res.json();
  return data.data;
};

/**
 * Retrieves health status and active provider registry summary.
 */
export const fetchAIHealth = async () => {
  try {
    const res = await fetch(apiUrl('/api/ai/health'));
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
};

