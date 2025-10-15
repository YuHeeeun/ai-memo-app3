// lib/ai/tagging.ts
// AI 태그 생성 서비스
// 노트 내용을 분석하여 자동으로 관련 태그를 생성하는 서비스
// Gemini API를 사용한 스마트 태그 생성 및 분류
// 관련 파일: lib/ai/gemini-client.ts, lib/ai/types.ts, lib/ai/utils.ts

import { getGeminiClient } from './gemini-client';
import { GenerateTagsOptions, TAG_CATEGORIES } from './types';
import { preprocessText, createPromptTemplate, PROMPT_TEMPLATES } from './utils';

export async function generateNoteTags(
  noteContent: string, 
  options: GenerateTagsOptions = {}
): Promise<string[]> {
  const client = getGeminiClient();
  
  // 텍스트 전처리
  const processedText = preprocessText(noteContent);
  
  // 최소 길이 체크
  if (processedText.length < 30) {
    throw new Error('태그 생성을 위해서는 최소 30자 이상이 필요합니다.');
  }

  // 태그 생성
  const tags = await client.generateTags(processedText, {
    maxTags: options.maxTags || 6,
    categories: options.categories || ['general', 'topic', 'emotion', 'priority'],
    language: options.language || 'ko'
  });

  // 태그 정규화 및 검증
  return normalizeAndValidateTags(tags, options.maxTags || 6);
}

// 태그 정규화 및 검증
function normalizeAndValidateTags(tags: string[], maxTags: number): string[] {
  return tags
    .map(tag => tag.trim().toLowerCase())
    .filter(tag => tag.length > 0 && tag.length <= 50)
    .filter((tag, index, array) => array.indexOf(tag) === index) // 중복 제거
    .filter(tag => !isStopWord(tag)) // 불용어 제거
    .slice(0, maxTags);
}

// 불용어 체크
function isStopWord(tag: string): boolean {
  const stopWords = [
    '그', '이', '저', '것', '들', '의', '가', '을', '를', '에', '와', '과', '로', '으로',
    '는', '은', '도', '만', '부터', '까지', '에서', '에게', '한테', '께', '보다',
    '같이', '처럼', '만큼', '정도', '쯤', '쯤', '정도로', '정도만', '정도까지',
    '아주', '매우', '너무', '정말', '진짜', '완전', '완전히', '완전한',
    '좋은', '나쁜', '큰', '작은', '많은', '적은', '새로운', '오래된',
    '중요한', '필요한', '유용한', '도움이', '도움', '도움되는'
  ];
  
  return stopWords.includes(tag);
}

// 태그 분류
export function categorizeTags(tags: string[]): {
  general: string[];
  topic: string[];
  emotion: string[];
  priority: string[];
  other: string[];
} {
  const categories = {
    general: [] as string[],
    topic: [] as string[],
    emotion: [] as string[],
    priority: [] as string[],
    other: [] as string[]
  };

  // 각 카테고리의 키워드 정의
  const categoryKeywords = {
    general: ['일반', '기본', '기타', '그냥', '별거', '아무것'],
    topic: ['프로젝트', '작업', '업무', '공부', '학습', '연구', '개발', '디자인', '마케팅', '비즈니스'],
    emotion: ['행복', '슬픔', '기쁨', '화남', '짜증', '만족', '불만', '걱정', '걱정', '불안'],
    priority: ['중요', '긴급', '급함', '빨리', 'ASAP', '지금', '오늘', '내일', '이번주']
  };

  tags.forEach(tag => {
    const lowerTag = tag.toLowerCase();
    let categorized = false;

    // 일반 카테고리 체크
    if (categoryKeywords.general.some(keyword => lowerTag.includes(keyword))) {
      categories.general.push(tag);
      categorized = true;
    }

    // 토픽 카테고리 체크
    if (categoryKeywords.topic.some(keyword => lowerTag.includes(keyword))) {
      categories.topic.push(tag);
      categorized = true;
    }

    // 감정 카테고리 체크
    if (categoryKeywords.emotion.some(keyword => lowerTag.includes(keyword))) {
      categories.emotion.push(tag);
      categorized = true;
    }

    // 우선순위 카테고리 체크
    if (categoryKeywords.priority.some(keyword => lowerTag.includes(keyword))) {
      categories.priority.push(tag);
      categorized = true;
    }

    // 분류되지 않은 태그는 기타로
    if (!categorized) {
      categories.other.push(tag);
    }
  });

  return categories;
}

// 태그 관련성 점수 계산
export function calculateTagRelevance(tag: string, noteContent: string): number {
  const content = noteContent.toLowerCase();
  const tagLower = tag.toLowerCase();
  
  let score = 0;
  
  // 정확한 매치
  if (content.includes(tagLower)) {
    score += 10;
  }
  
  // 부분 매치
  const words = content.split(/\s+/);
  const tagWords = tagLower.split(/\s+/);
  
  tagWords.forEach(tagWord => {
    words.forEach(word => {
      if (word.includes(tagWord) || tagWord.includes(word)) {
        score += 2;
      }
    });
  });
  
  // 유사어 매치 (간단한 구현)
  const synonyms = getSynonyms(tagLower);
  synonyms.forEach(synonym => {
    if (content.includes(synonym)) {
      score += 3;
    }
  });
  
  return Math.min(score, 10); // 최대 10점
}

// 유사어 사전 (간단한 구현)
function getSynonyms(tag: string): string[] {
  const synonymMap: Record<string, string[]> = {
    '업무': ['일', '작업', '업무', '프로젝트'],
    '학습': ['공부', '교육', '배움', '학습'],
    '개인': ['사적', '개인적', '개인'],
    '기술': ['테크', '개발', '프로그래밍', '코딩'],
    '긍정': ['좋은', '긍정적', '만족', '기쁨'],
    '부정': ['나쁜', '부정적', '불만', '슬픔'],
    '높음': ['중요', '우선', '긴급', '높은'],
    '낮음': ['낮은', '낮은', '일반', '보통']
  };
  
  return synonymMap[tag] || [];
}

// 태그 품질 검증
export function validateTagQuality(tags: string[]): {
  isValid: boolean;
  score: number;
  issues: string[];
} {
  const issues: string[] = [];
  let score = 100;

  // 태그 개수 검증
  if (tags.length === 0) {
    issues.push('태그가 생성되지 않았습니다');
    score -= 50;
  } else if (tags.length > 8) {
    issues.push('태그가 너무 많습니다');
    score -= 20;
  }

  // 태그 길이 검증
  const invalidLengthTags = tags.filter(tag => tag.length < 2 || tag.length > 20);
  if (invalidLengthTags.length > 0) {
    issues.push('부적절한 길이의 태그가 있습니다');
    score -= 15;
  }

  // 중복 태그 검증
  const uniqueTags = [...new Set(tags)];
  if (tags.length !== uniqueTags.length) {
    issues.push('중복된 태그가 있습니다');
    score -= 10;
  }

  // 불용어 검증
  const stopWordTags = tags.filter(tag => isStopWord(tag));
  if (stopWordTags.length > 0) {
    issues.push('불용어가 포함된 태그가 있습니다');
    score -= 10;
  }

  // 특수문자 검증
  const invalidCharTags = tags.filter(tag => /[!@#$%^&*()+=\[\]{};':"\\|,.<>?]/.test(tag));
  if (invalidCharTags.length > 0) {
    issues.push('특수문자가 포함된 태그가 있습니다');
    score -= 5;
  }

  return {
    isValid: issues.length === 0,
    score: Math.max(0, score),
    issues
  };
}

// 인기 태그 추천
export async function getPopularTags(limit: number = 20): Promise<Array<{ tag: string; count: number }>> {
  // 실제 구현에서는 데이터베이스에서 조회
  // 여기서는 하드코딩된 예시
  return [
    { tag: '업무', count: 45 },
    { tag: '학습', count: 38 },
    { tag: '개인', count: 32 },
    { tag: '기술', count: 28 },
    { tag: '프로젝트', count: 25 },
    { tag: '회의', count: 22 },
    { tag: '아이디어', count: 20 },
    { tag: '중요', count: 18 },
    { tag: '긴급', count: 15 },
    { tag: '완료', count: 12 }
  ].slice(0, limit);
}

// 태그 자동완성
export async function getTagSuggestions(query: string, limit: number = 10): Promise<string[]> {
  const popularTags = await getPopularTags(50);
  
  return popularTags
    .filter(item => item.tag.toLowerCase().includes(query.toLowerCase()))
    .map(item => item.tag)
    .slice(0, limit);
}
