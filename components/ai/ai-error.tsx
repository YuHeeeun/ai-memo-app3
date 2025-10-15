// components/ai/ai-error.tsx
// AI 에러 상태 표시 컴포넌트
// AI 처리 실패 시 표시할 에러 상태 UI 컴포넌트들
// 사용자 친화적인 에러 메시지와 재시도 옵션 제공
// 관련 파일: components/ai/summary-display.tsx, components/ai/tag-display.tsx

'use client';

import { AlertCircle, RefreshCw, WifiOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

// AI 에러 상태 컴포넌트
interface AIErrorProps {
  error: string;
  type: 'summary' | 'tags';
  onRetry: () => void;
  retryCount: number;
  maxRetries?: number;
}

export function AIError({ 
  error, 
  type, 
  onRetry, 
  retryCount, 
  maxRetries = 3 
}: AIErrorProps) {
  const getErrorMessage = (error: string) => {
    if (error.includes('API_KEY')) {
      return 'AI 서비스 설정에 문제가 있습니다. 관리자에게 문의하세요.';
    }
    if (error.includes('QUOTA_EXCEEDED')) {
      return 'AI 서비스 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.';
    }
    if (error.includes('TIMEOUT')) {
      return '요청 시간이 초과되었습니다. 다시 시도해주세요.';
    }
    if (error.includes('CONTENT_FILTERED')) {
      return '콘텐츠가 정책에 의해 필터링되었습니다. 다른 내용으로 시도해주세요.';
    }
    if (error.includes('NETWORK')) {
      return '네트워크 연결을 확인하고 다시 시도해주세요.';
    }
    if (error.includes('RATE_LIMIT')) {
      return '요청 빈도가 너무 높습니다. 잠시 후 다시 시도해주세요.';
    }
    return 'AI 처리 중 오류가 발생했습니다. 다시 시도해주세요.';
  };

  const getErrorType = (error: string) => {
    if (error.includes('API_KEY')) return 'critical';
    if (error.includes('QUOTA_EXCEEDED')) return 'warning';
    if (error.includes('TIMEOUT')) return 'retryable';
    if (error.includes('NETWORK')) return 'network';
    return 'general';
  };

  const errorType = getErrorType(error);
  const isRetryable = errorType !== 'critical';
  const canRetry = isRetryable && retryCount < maxRetries;

  const getErrorIcon = () => {
    switch (errorType) {
      case 'network':
        return <WifiOff className="w-5 h-5 text-yellow-600" />;
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default:
        return <AlertCircle className="w-5 h-5 text-red-600" />;
    }
  };

  const getErrorColor = () => {
    switch (errorType) {
      case 'network':
        return 'border-yellow-200 bg-yellow-50';
      case 'critical':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-red-200 bg-red-50';
    }
  };

  const getTextColor = () => {
    switch (errorType) {
      case 'network':
        return 'text-yellow-800';
      case 'critical':
        return 'text-red-800';
      default:
        return 'text-red-800';
    }
  };

  const getButtonColor = () => {
    switch (errorType) {
      case 'network':
        return 'text-yellow-600 border-yellow-300 hover:bg-yellow-100';
      case 'critical':
        return 'text-red-600 border-red-300 hover:bg-red-100';
      default:
        return 'text-red-600 border-red-300 hover:bg-red-100';
    }
  };

  return (
    <Card className={`${getErrorColor()}`}>
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          {getErrorIcon()}
          <div className="flex-1">
            <h3 className={`font-medium ${getTextColor()} mb-1`}>
              {type === 'summary' ? '요약 생성 실패' : '태그 생성 실패'}
            </h3>
            <p className={`text-sm ${getTextColor().replace('800', '700')} mb-3`}>
              {getErrorMessage(error)}
            </p>
            
            {canRetry && (
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onRetry}
                  className={getButtonColor()}
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  다시 시도 ({retryCount}/{maxRetries})
                </Button>
                <span className={`text-xs ${getTextColor().replace('800', '600')}`}>
                  {maxRetries - retryCount}번 더 시도할 수 있습니다
                </span>
              </div>
            )}
            
            {!isRetryable && (
              <div className={`text-xs ${getTextColor().replace('800', '600')}`}>
                이 오류는 재시도로 해결되지 않습니다. 관리자에게 문의하세요.
              </div>
            )}
            
            {isRetryable && retryCount >= maxRetries && (
              <div className={`text-xs ${getTextColor().replace('800', '600')}`}>
                최대 재시도 횟수에 도달했습니다. 잠시 후 다시 시도해주세요.
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 오프라인 상태 컴포넌트
export function AIOfflineState({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="border-yellow-200 bg-yellow-50">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          <WifiOff className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-yellow-800 mb-1">오프라인 상태</h3>
            <p className="text-sm text-yellow-700 mb-3">
              인터넷 연결을 확인하고 다시 시도해주세요.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="text-yellow-600 border-yellow-300 hover:bg-yellow-100"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              연결 확인
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 네트워크 에러 컴포넌트
export function NetworkErrorState({ 
  onRetry, 
  retryCount = 0 
}: { 
  onRetry: () => void; 
  retryCount?: number; 
}) {
  return (
    <Card className="border-yellow-200 bg-yellow-50">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          <WifiOff className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-yellow-800 mb-1">네트워크 오류</h3>
            <p className="text-sm text-yellow-700 mb-3">
              인터넷 연결을 확인하고 다시 시도해주세요.
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                className="text-yellow-600 border-yellow-300 hover:bg-yellow-100"
              >
                <RefreshCw className="w-4 h-4 mr-1" />
                다시 시도
              </Button>
              {retryCount > 0 && (
                <span className="text-xs text-yellow-600">
                  시도 횟수: {retryCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// API 키 에러 컴포넌트
export function APIKeyErrorState() {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-red-800 mb-1">API 키 오류</h3>
            <p className="text-sm text-red-700 mb-3">
              AI 서비스 설정에 문제가 있습니다. 관리자에게 문의하세요.
            </p>
            <div className="text-xs text-red-600">
              이 오류는 재시도로 해결되지 않습니다.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// 할당량 초과 에러 컴포넌트
export function QuotaExceededErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <Card className="border-orange-200 bg-orange-50">
      <CardContent className="pt-6">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-medium text-orange-800 mb-1">사용량 초과</h3>
            <p className="text-sm text-orange-700 mb-3">
              AI 서비스 사용량이 초과되었습니다. 잠시 후 다시 시도해주세요.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="text-orange-600 border-orange-300 hover:bg-orange-100"
            >
              <RefreshCw className="w-4 h-4 mr-1" />
              나중에 다시 시도
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
