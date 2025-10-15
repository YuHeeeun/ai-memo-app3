// lib/db/schema/index.ts
// 데이터베이스 스키마들을 통합하여 export하는 파일
// 이 파일이 존재하는 이유: 다른 파일들에서 스키마를 쉽게 import하기 위함
// 관련 파일: connection.ts, notes.ts, summaries.ts

export * from './notes'
export * from './summaries'
export * from './note-tags'
export * from './edit-history'