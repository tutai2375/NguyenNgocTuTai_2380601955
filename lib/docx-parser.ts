import JSZip from 'jszip';
import type {
  AnswerOptionKey,
  DocxValidationResult,
  ExamPart,
  Question,
  ValidationErrorItem,
} from './types';
import { INITIAL_EXAMS } from './seed-data';

const TAG_Q = '[2386400700_Q]';
const TAG_ANS = '[2386400700_ANS]';
const TAG_HINT = '[2386400700_HINT]';
const TAG_SHUFFLE_Q = '[2386400700_SHUFFLE_Q]';
const TAG_SHUFFLE_A = '[2386400700_SHUFFLE_A]';

function getPartByNumber(num: number): ExamPart {
  if (num <= 130) return 5;
  if (num <= 146) return 6;
  return 7;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const DEMO_INVALID_VALIDATION: DocxValidationResult = {
  fileName: 'De_TOEIC_Reading_So_06.docx',
  fileSizeLabel: '2.4 MB',
  checkedAtLabel: 'Vừa tải lên',
  isValid: false,
  parsedQuestionsCount: 100,
  errors: [
    {
      id: 'err-1',
      label: 'Lỗi #1',
      questionNumber: 104,
      part: 5,
      title: 'Câu 104 (Part 5): Thiếu thẻ đáp án đúng [2386400700_ANS]',
      description: 'Bổ sung thẻ [2386400700_ANS] ngay sau đáp án (D) trong file Word.',
    },
    {
      id: 'err-2',
      label: 'Lỗi #2',
      questionNumber: 118,
      part: 5,
      title: 'Câu 118 (Part 5): Thiếu nội dung đáp án (D)',
      description: 'Mỗi câu hỏi TOEIC Reading bắt buộc phải có đủ 4 lựa chọn (A), (B), (C), (D).',
    },
    {
      id: 'err-3',
      label: 'Lỗi #3',
      questionNumber: 132,
      part: 6,
      title: 'Câu 132 (Part 6): Sai số thứ tự câu hỏi (bị trùng với câu 131)',
      description: 'Kiểm tra lại đánh số liên tục từ 131 đến 134 trong đoạn văn quảng cáo.',
    },
    {
      id: 'err-4',
      label: 'Lỗi #4',
      questionNumber: 155,
      part: 7,
      title: 'Câu 155 (Part 7): Nội dung câu hỏi trùng lặp với câu 148',
      description: 'Phát hiện chuỗi văn bản giống nhau 100% giữa hai câu hỏi đọc hiểu.',
    },
  ],
};

export function createValidDemoValidation(
  shuffleQuestions: boolean,
  shuffleAnswers: boolean,
  nextIndex: number
): DocxValidationResult {
  const baseExam = INITIAL_EXAMS[0];
  const code = `ENG-R${String(nextIndex).padStart(2, '0')}`;
  return {
    fileName: `De_TOEIC_Reading_So_${String(nextIndex).padStart(2, '0')}.docx`,
    fileSizeLabel: '2.1 MB',
    checkedAtLabel: 'Vừa kiểm tra xong',
    isValid: true,
    parsedQuestionsCount: 100,
    errors: [],
    parsedExam: {
      title: `Đề thi TOEIC Reading số ${String(nextIndex).padStart(2, '0')}`,
      code,
      durationMinutes: 75,
      totalQuestions: 100,
      shuffleQuestions,
      shuffleAnswers,
      status: 'draft',
      passages: baseExam.passages,
      questions: baseExam.questions.map((q) => ({
        ...q,
        shuffleQuestion: shuffleQuestions ? q.shuffleQuestion : false,
        shuffleAnswer: shuffleAnswers ? q.shuffleAnswer : false,
      })),
    },
  };
}

/**
 * Extracts raw paragraph text lines from a real .docx archive using JSZip.
 */
async function extractParagraphsFromDocx(file: File): Promise<string[]> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);
  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    throw new Error('Không tìm thấy cấu trúc word/document.xml trong tệp .docx.');
  }
  const xmlText = await docXmlFile.async('string');
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
  const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));
  const lines: string[] = [];

  for (const p of paragraphs) {
    const texts = Array.from(p.getElementsByTagName('w:t'));
    const combined = texts
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
    if (combined.length > 0) {
      lines.push(combined);
    }
  }
  return lines;
}

/**
 * Parses and strictly validates a .docx file against the required MSSV tag format.
 */
export async function parseAndValidateDocx(
  file: File,
  shuffleQuestions: boolean,
  shuffleAnswers: boolean,
  nextIndex: number
): Promise<DocxValidationResult> {
  const fileSizeLabel = formatBytes(file.size);
  let lines: string[] = [];

  try {
    lines = await extractParagraphsFromDocx(file);
  } catch (err) {
    return {
      fileName: file.name,
      fileSizeLabel,
      checkedAtLabel: 'Vừa kiểm tra xong',
      isValid: false,
      parsedQuestionsCount: 0,
      errors: [
        {
          id: 'err-parse',
          label: 'Lỗi đọc tệp',
          title: 'Không thể giải nén định dạng Word (.docx)',
          description:
            err instanceof Error
              ? err.message
              : 'Vui lòng kiểm tra tệp có đúng chuẩn Office Open XML (.docx) hay không.',
        },
      ],
    };
  }

  const errors: ValidationErrorItem[] = [];
  const fullText = lines.join('\n');

  const blocks = fullText
    .split(TAG_Q)
    .slice(1)
    .map((b) => b.trim())
    .filter(Boolean);

  if (blocks.length === 0) {
    errors.push({
      id: 'err-no-tags',
      label: 'Lỗi #1',
      title: `Không tìm thấy thẻ bắt buộc ${TAG_Q} trong tệp Word`,
      description: `Mỗi câu hỏi cần bắt đầu bằng thẻ ${TAG_Q}, theo sau là số câu, nội dung câu hỏi, 4 đáp án (A)-(D), thẻ ${TAG_ANS} và ${TAG_HINT}.`,
    });

    return {
      fileName: file.name,
      fileSizeLabel,
      checkedAtLabel: 'Vừa kiểm tra xong',
      isValid: false,
      parsedQuestionsCount: 0,
      errors,
    };
  }

  const seenNumbers = new Map<number, number>();
  const seenPrompts = new Map<string, number>();
  const parsedQuestions: Question[] = [];

  blocks.forEach((block, index) => {
    const qLines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const firstLine = qLines[0] ?? '';
    const numberMatch = firstLine.match(/(?:Câu|Question|Q)?\s*(\d{1,3})/i);
    const qNum = numberMatch ? Number(numberMatch[1]) : 101 + index;
    const part = getPartByNumber(qNum);

    if (seenNumbers.has(qNum)) {
      errors.push({
        id: `err-dup-num-${index}`,
        label: `Lỗi #${errors.length + 1}`,
        questionNumber: qNum,
        part,
        title: `Câu ${qNum} (Part ${part}): Sai số thứ tự câu hỏi (bị trùng với câu ${seenNumbers.get(qNum)})`,
        description: `Kiểm tra lại đánh số câu hỏi trong tệp Word.`,
      });
    } else {
      seenNumbers.set(qNum, qNum);
    }

    const ansIndex = block.indexOf(TAG_ANS);
    let correctAnswer: AnswerOptionKey = 'A';
    if (ansIndex === -1) {
      errors.push({
        id: `err-no-ans-${index}`,
        label: `Lỗi #${errors.length + 1}`,
        questionNumber: qNum,
        part,
        title: `Câu ${qNum} (Part ${part}): Thiếu thẻ đáp án đúng ${TAG_ANS}`,
        description: `Bổ sung thẻ ${TAG_ANS} ngay sau đáp án (D) trong file Word.`,
      });
    } else {
      const ansSlice = block.slice(ansIndex + TAG_ANS.length).trim();
      const letter = ansSlice.match(/\b([ABCD])\b/i);
      if (!letter) {
        errors.push({
          id: `err-bad-ans-${index}`,
          label: `Lỗi #${errors.length + 1}`,
          questionNumber: qNum,
          part,
          title: `Câu ${qNum} (Part ${part}): Giá trị thẻ ${TAG_ANS} không hợp lệ`,
          description: `Đáp án đúng phải là một trong bốn ký tự A, B, C hoặc D.`,
        });
      } else {
        correctAnswer = letter[1].toUpperCase() as AnswerOptionKey;
      }
    }

    const hintMatch = block.match(/\[2386400700_HINT\]([^\n\[]*)/i);
    const hint = hintMatch?.[1]?.trim() ?? '';

    const hasShuffleQ = block.includes(TAG_SHUFFLE_Q);
    const hasShuffleA = block.includes(TAG_SHUFFLE_A);

    const optMatches: Record<AnswerOptionKey, string | null> = {
      A: null,
      B: null,
      C: null,
      D: null,
    };

    for (const line of qLines) {
      const m = line.match(/^\(?([ABCD])[).:\s]+(.+)$/);
      if (m) {
        const key = m[1].toUpperCase() as AnswerOptionKey;
        if (!optMatches[key]) {
          optMatches[key] = m[2].replace(/\[2386400700_[^\]]+\].*$/, '').trim();
        }
      }
    }

    const missingKeys = (['A', 'B', 'C', 'D'] as AnswerOptionKey[]).filter(
      (k) => !optMatches[k]
    );
    if (missingKeys.length > 0) {
      errors.push({
        id: `err-opt-${index}`,
        label: `Lỗi #${errors.length + 1}`,
        questionNumber: qNum,
        part,
        title: `Câu ${qNum} (Part ${part}): Thiếu nội dung đáp án (${missingKeys.join(', ')})`,
        description:
          'Mỗi câu hỏi TOEIC Reading bắt buộc phải có đủ 4 lựa chọn (A), (B), (C), (D).',
      });
    }

    const promptText = firstLine
      .replace(/^(?:Câu|Question|Q)?\s*\d{1,3}[.:)\-\s]*/i, '')
      .trim();

    if (promptText.length > 10) {
      const normalized = promptText.toLowerCase();
      if (seenPrompts.has(normalized)) {
        errors.push({
          id: `err-dup-prompt-${index}`,
          label: `Lỗi #${errors.length + 1}`,
          questionNumber: qNum,
          part,
          title: `Câu ${qNum} (Part ${part}): Nội dung câu hỏi trùng lặp với câu ${seenPrompts.get(normalized)}`,
          description:
            'Phát hiện chuỗi văn bản giống nhau 100% giữa hai câu hỏi.',
        });
      } else {
        seenPrompts.set(normalized, qNum);
      }
    }

    parsedQuestions.push({
      number: qNum,
      part,
      prompt: promptText || firstLine,
      options: (['A', 'B', 'C', 'D'] as AnswerOptionKey[]).map((key) => ({
        key,
        text: optMatches[key] ?? '',
      })),
      correctAnswer,
      hint: hint || 'Chưa có gợi ý giải thích.',
      shuffleQuestion: shuffleQuestions && hasShuffleQ,
      shuffleAnswer: shuffleAnswers && hasShuffleA,
    });
  });

  if (errors.length > 0) {
    return {
      fileName: file.name,
      fileSizeLabel,
      checkedAtLabel: 'Vừa kiểm tra xong',
      isValid: false,
      parsedQuestionsCount: parsedQuestions.length,
      errors,
    };
  }

  const baseTitle = file.name.replace(/\.docx$/i, '').replace(/_/g, ' ');
  return {
    fileName: file.name,
    fileSizeLabel,
    checkedAtLabel: 'Vừa kiểm tra xong',
    isValid: true,
    parsedQuestionsCount: parsedQuestions.length,
    errors: [],
    parsedExam: {
      title: baseTitle || `Đề thi TOEIC Reading số ${String(nextIndex).padStart(2, '0')}`,
      code: `ENG-R${String(nextIndex).padStart(2, '0')}`,
      durationMinutes: 75,
      totalQuestions: parsedQuestions.length,
      shuffleQuestions,
      shuffleAnswers,
      status: 'draft',
      passages: INITIAL_EXAMS[0].passages,
      questions: parsedQuestions,
    },
  };
}
