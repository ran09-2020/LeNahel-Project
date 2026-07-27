import { Cloud, CloudOff, Loader2, RefreshCw, AlertTriangle } from 'lucide-react';

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

interface SyncIndicatorProps {
  status: SyncStatus;
  errorMessage?: string | null;
  onRetry?: () => void;
}

export function SyncIndicator({ status, errorMessage, onRetry }: SyncIndicatorProps) {
  const getIcon = () => {
    switch (status) {
      case 'synced':
        return <Cloud className="w-4 h-4 text-green-500" />;
      case 'syncing':
        return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
      case 'offline':
        return <CloudOff className="w-4 h-4 text-orange-400" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
    }
  };

  const getLabel = () => {
    switch (status) {
      case 'synced':
        return 'מסונכרן';
      case 'syncing':
        return 'מסנכרן...';
      case 'offline':
        return 'לא מחובר';
      case 'error':
        return 'שגיאת סנכרון';
    }
  };

  const getBgColor = () => {
    switch (status) {
      case 'synced':
        return 'bg-green-50 hover:bg-green-100';
      case 'syncing':
        return 'bg-blue-50';
      case 'offline':
        return 'bg-orange-50 hover:bg-orange-100';
      case 'error':
        return 'bg-red-50 hover:bg-red-100 cursor-pointer';
    }
  };

  const getTooltip = () => {
    if (status === 'error' && errorMessage) {
      return `${getLabel()} - ${errorMessage}. לחץ לניסיון חוזר`;
    }
    if (status === 'error') {
      return 'שגיאת סנכרון - לחץ לניסיון חוזר';
    }
    return getLabel();
  };

  const getDotColor = () => {
    switch (status) {
      case 'synced':
        return 'bg-green-500';
      case 'syncing':
        return 'bg-blue-500 animate-pulse';
      case 'offline':
        return 'bg-orange-400';
      case 'error':
        return 'bg-red-500';
    }
  };

  const handleClick = () => {
    if (status === 'error' && onRetry) {
      onRetry();
    }
  };

  return (
    <>
      {/* Mobile: Simple dot */}
      <button data-ev-id="ev_67dd81754e"
      onClick={handleClick}
      disabled={status === 'syncing'}
      className="md:hidden flex items-center justify-center w-6 h-6 shrink-0"
      title={getTooltip()}>

        <span data-ev-id="ev_84b4fb8bae" className={`w-2.5 h-2.5 rounded-full ${getDotColor()}`} />
      </button>
      
      {/* Desktop: Full indicator */}
      <button
        data-ev-id="ev_9fface7b7c"
        onClick={handleClick}
        disabled={status === 'syncing'}
        className={`hidden md:flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 disabled:cursor-not-allowed ${getBgColor()}`}
        title={getTooltip()}>

        {getIcon()}
        <span data-ev-id="ev_4ab66bb79a" className="text-gray-600">
          {getLabel()}
        </span>
        {status === 'error' && onRetry &&
        <RefreshCw className="w-3 h-3 text-red-500" />
        }
      </button>
    </>);

}