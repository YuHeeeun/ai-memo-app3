// lib/ai/hooks.ts
// AI 관련 React 훅
// AI 처리 상태 관리, 네트워크 상태 감지 등의 훅 제공
// React Hooks를 사용한 상태 관리 및 부수 효과 처리
// 관련 파일: lib/ai/types.ts, lib/ai/actions.ts

'use client';

import { useState, useCallback, useEffect } from 'react';
import { AIProcessState, AIProcessStatus } from './types';
import { 
  createSummaryAction, 
  createTagsAction, 
  regenerateSummaryAction, 
  regenerateTagsAction,
  getSummaryAction,
  getTagsAction
} from './actions';

// AI 처리 상태 관리 훅
export function useAIProcess() {
  const [summaryState, setSummaryState] = useState<AIProcessState>({
    status: 'idle',
    retryCount: 0
  });
  
  const [tagsState, setTagsState] = useState<AIProcessState>({
    status: 'idle',
    retryCount: 0
  });

  const updateSummaryState = useCallback((updates: Partial<AIProcessState>) => {
    setSummaryState(prev => ({
      ...prev,
      ...updates,
      ...(updates.status === 'loading' && { startTime: new Date() }),
      ...(updates.status === 'success' && { 
        endTime: new Date(),
        duration: prev.startTime ? Date.now() - prev.startTime.getTime() : undefined
      })
    }));
  }, []);

  const updateTagsState = useCallback((updates: Partial<AIProcessState>) => {
    setTagsState(prev => ({
      ...prev,
      ...updates,
      ...(updates.status === 'loading' && { startTime: new Date() }),
      ...(updates.status === 'success' && { 
        endTime: new Date(),
        duration: prev.startTime ? Date.now() - prev.startTime.getTime() : undefined
      })
    }));
  }, []);

  const resetStates = useCallback(() => {
    setSummaryState({ status: 'idle', retryCount: 0 });
    setTagsState({ status: 'idle', retryCount: 0 });
  }, []);

  return {
    summaryState,
    tagsState,
    updateSummaryState,
    updateTagsState,
    resetStates
  };
}

// 요약 생성 훅
export function useSummaryGeneration(noteId: string) {
  const [summary, setSummary] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateSummary = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await createSummaryAction(noteId);
      
      if (result.success) {
        setSummary(result.summary);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '요약 생성에 실패했습니다';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [noteId]);

  const regenerateSummary = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await regenerateSummaryAction(noteId);
      
      if (result.success) {
        setSummary(result.summary);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '요약 재생성에 실패했습니다';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [noteId]);

  const loadSummary = useCallback(async () => {
    try {
      const result = await getSummaryAction(noteId);
      setSummary(result?.content || null);
    } catch (error) {
      console.error('Failed to load summary:', error);
    }
  }, [noteId]);

  const clearSummary = useCallback(() => {
    setSummary(null);
    setError(null);
  }, []);

  return {
    summary,
    isLoading,
    error,
    generateSummary,
    regenerateSummary,
    loadSummary,
    clearSummary
  };
}

// 태그 생성 훅
export function useTagsGeneration(noteId: string) {
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateTags = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await createTagsAction(noteId);
      
      if (result.success) {
        setTags(result.tags);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '태그 생성에 실패했습니다';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [noteId]);

  const regenerateTags = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const result = await regenerateTagsAction(noteId);
      
      if (result.success) {
        setTags(result.tags);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '태그 재생성에 실패했습니다';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [noteId]);

  const loadTags = useCallback(async () => {
    try {
      const result = await getTagsAction(noteId);
      setTags(result);
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  }, [noteId]);

  const clearTags = useCallback(() => {
    setTags([]);
    setError(null);
  }, []);

  return {
    tags,
    isLoading,
    error,
    generateTags,
    regenerateTags,
    loadTags,
    clearTags
  };
}

// 네트워크 상태 감지 훅
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (wasOffline) {
        // 오프라인에서 온라인으로 복구 시 알림
        console.log('인터넷 연결이 복구되었습니다');
        setWasOffline(false);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setWasOffline(true);
      console.log('인터넷 연결이 끊어졌습니다');
    };

    // 초기 상태 설정
    setIsOnline(navigator.onLine);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [wasOffline]);

  return { isOnline, wasOffline };
}

// AI 처리 진행률 훅
export function useAIProgress() {
  const [progress, setProgress] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const startProgress = useCallback(() => {
    setProgress(0);
    setIsActive(true);
  }, []);

  const updateProgress = useCallback((newProgress: number) => {
    setProgress(Math.min(100, Math.max(0, newProgress)));
  }, []);

  const completeProgress = useCallback(() => {
    setProgress(100);
    setTimeout(() => {
      setIsActive(false);
      setProgress(0);
    }, 500);
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(0);
    setIsActive(false);
  }, []);

  return {
    progress,
    isActive,
    startProgress,
    updateProgress,
    completeProgress,
    resetProgress
  };
}

// 재생성 횟수 관리 훅
export function useRegenerationLimit(noteId: string, type: 'summary' | 'tags') {
  const [regenerationCount, setRegenerationCount] = useState(0);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const maxRegenerations = 5;

  const canRegenerate = regenerationCount < maxRegenerations && !isRegenerating;

  const incrementRegenerationCount = useCallback(() => {
    setRegenerationCount(prev => prev + 1);
  }, []);

  const startRegeneration = useCallback(() => {
    setIsRegenerating(true);
  }, []);

  const endRegeneration = useCallback(() => {
    setIsRegenerating(false);
  }, []);

  const resetRegenerationCount = useCallback(() => {
    setRegenerationCount(0);
  }, []);

  return {
    regenerationCount,
    isRegenerating,
    canRegenerate,
    maxRegenerations,
    remainingRegenerations: maxRegenerations - regenerationCount,
    incrementRegenerationCount,
    startRegeneration,
    endRegeneration,
    resetRegenerationCount
  };
}

// 통합 AI 처리 훅
export function useAIFeatures(noteId: string) {
  const summary = useSummaryGeneration(noteId);
  const tags = useTagsGeneration(noteId);
  const network = useNetworkStatus();
  const progress = useAIProgress();

  const generateAll = useCallback(async () => {
    if (!network.isOnline) {
      throw new Error('인터넷 연결을 확인해주세요');
    }

    progress.startProgress();
    
    try {
      // 병렬로 요약과 태그 생성
      const [summaryResult, tagsResult] = await Promise.allSettled([
        summary.generateSummary(),
        tags.generateTags()
      ]);

      // 진행률 업데이트
      progress.updateProgress(50);
      
      if (summaryResult.status === 'rejected') {
        console.error('Summary generation failed:', summaryResult.reason);
      }
      
      if (tagsResult.status === 'rejected') {
        console.error('Tags generation failed:', tagsResult.reason);
      }

      progress.updateProgress(100);
    } finally {
      progress.completeProgress();
    }
  }, [noteId, network.isOnline, summary, tags, progress]);

  const regenerateAll = useCallback(async () => {
    if (!network.isOnline) {
      throw new Error('인터넷 연결을 확인해주세요');
    }

    progress.startProgress();
    
    try {
      // 병렬로 요약과 태그 재생성
      const [summaryResult, tagsResult] = await Promise.allSettled([
        summary.regenerateSummary(),
        tags.regenerateTags()
      ]);

      progress.updateProgress(50);
      
      if (summaryResult.status === 'rejected') {
        console.error('Summary regeneration failed:', summaryResult.reason);
      }
      
      if (tagsResult.status === 'rejected') {
        console.error('Tags regeneration failed:', tagsResult.reason);
      }

      progress.updateProgress(100);
    } finally {
      progress.completeProgress();
    }
  }, [noteId, network.isOnline, summary, tags, progress]);

  const clearAll = useCallback(() => {
    summary.clearSummary();
    tags.clearTags();
    progress.resetProgress();
  }, [summary, tags, progress]);

  return {
    summary,
    tags,
    network,
    progress,
    generateAll,
    regenerateAll,
    clearAll
  };
}
