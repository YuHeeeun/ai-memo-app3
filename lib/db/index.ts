// lib/db/index.ts
// 데이터베이스 연결 및 스키마 중앙 관리
// Drizzle ORM 설정과 데이터베이스 연결을 제공
// 관련 파일: lib/db/connection.ts, lib/db/schema/index.ts

export { db } from './connection';
export * from './schema';
