// jest.setup.js
// Jest 테스트 설정 파일
// 테스트 실행 전에 필요한 전역 설정과 모킹을 정의
// AI API 테스트를 위한 환경 설정과 모킹 포함

// 환경변수 설정
process.env.NODE_ENV = 'test';

// 테스트용 환경변수 설정
process.env.GEMINI_API_KEY = 'test-api-key-12345678901234567890';
process.env.GEMINI_MODEL = 'gemini-2.0-flash-001';
process.env.GEMINI_MAX_TOKENS = '8192';
process.env.GEMINI_TIMEOUT_MS = '10000';
process.env.GEMINI_DEBUG = 'true';
process.env.GEMINI_RATE_LIMIT = '60';

// Next.js 관련 모킹
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  useSearchParams: () => ({
    get: jest.fn(),
  }),
  usePathname: () => '/',
}));

// Supabase 클라이언트 모킹
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      getUser: jest.fn(),
      signInWithPassword: jest.fn(),
      signUp: jest.fn(),
      signOut: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
    })),
  })),
}));

// Drizzle ORM 모킹
jest.mock('drizzle-orm', () => ({
  drizzle: jest.fn(),
  eq: jest.fn(),
  desc: jest.fn(),
  asc: jest.fn(),
  and: jest.fn(),
  or: jest.fn(),
  like: jest.fn(),
  ilike: jest.fn(),
  sql: jest.fn(),
}));

// Google Generative AI 모킹 (기본) - 테스트 파일에서 개별적으로 모킹

// 콘솔 로그 모킹 (테스트 중 노이즈 감소)
const originalConsoleLog = console.log;
const originalConsoleError = console.error;
const originalConsoleWarn = console.warn;

beforeAll(() => {
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
});

afterAll(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
  console.warn = originalConsoleWarn;
});

// 테스트 전후 정리
beforeEach(() => {
  // 모든 모킹 초기화
  jest.clearAllMocks();
});

afterEach(() => {
  // 테스트 간 격리를 위한 정리
  jest.restoreAllMocks();
});

// 글로벌 테스트 유틸리티
global.testUtils = {
  // 테스트용 API 키 생성
  generateTestApiKey: () => 'test-api-key-' + Math.random().toString(36).substring(2, 15),
  
  // 테스트용 텍스트 생성
  generateTestText: (length = 100) => 'a'.repeat(length),
  
  // 테스트용 지연
  delay: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
  
  // 모킹된 API 응답 생성
  createMockApiResponse: (text = 'Mocked response') => ({
    response: {
      text: () => text
    }
  }),
  
  // 모킹된 에러 생성
  createMockError: (message = 'Mocked error') => new Error(message)
};

// 테스트 타임아웃 설정
jest.setTimeout(30000);
