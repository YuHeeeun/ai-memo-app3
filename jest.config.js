// jest.config.js
// Jest 테스트 설정
// TypeScript와 Next.js 환경에서 Jest 테스트를 실행하기 위한 설정
// AI 관련 테스트와 일반 컴포넌트 테스트를 모두 지원

const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Next.js 앱의 경로를 제공
  dir: './',
})

// Jest에 전달할 커스텀 설정
const customJestConfig = {
  // 테스트 환경 설정
  testEnvironment: 'node',
  
  // 테스트 파일 패턴
  testMatch: [
    '**/__tests__/**/*.(js|jsx|ts|tsx)',
    '**/*.(test|spec).(js|jsx|ts|tsx)'
  ],
  
  // 테스트 제외 패턴
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/build/',
    '<rootDir>/dist/'
  ],
  
  // 모듈 해석 설정
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@/components/(.*)$': '<rootDir>/components/$1',
    '^@/lib/(.*)$': '<rootDir>/lib/$1',
    '^@/app/(.*)$': '<rootDir>/app/$1'
  },
  
  // TypeScript 설정
  preset: 'ts-jest',
  
  // 변환 설정
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': ['ts-jest', {
      tsconfig: 'tsconfig.json'
    }]
  },
  
  // 모듈 파일 확장자
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  
  // 설정 파일
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  
  // 커버리지 설정
  collectCoverageFrom: [
    'lib/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'app/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/.next/**',
    '!**/build/**',
    '!**/dist/**'
  ],
  
  // 커버리지 임계값
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  },
  
  // 테스트 타임아웃 (AI API 호출을 고려하여 길게 설정)
  testTimeout: 30000,
  
  // 모킹 설정
  clearMocks: true,
  resetMocks: true,
  restoreMocks: true,
  
  // 상세 출력
  verbose: true
}

// createJestConfig는 next/jest가 비동기적으로 설정을 로드할 수 있도록 하는 함수를 내보냅니다
module.exports = createJestConfig(customJestConfig)
