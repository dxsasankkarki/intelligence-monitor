/**
 * WM-faithful Panel wrapper.
 * Provides the standard header + content container that all WM panels use.
 */
export default function Panel({
  id,
  title,
  count,
  badge,       // 'live' | 'cached' | 'error' | null
  children,
  loading,
  error,
  className = '',
  span,        // 'col-span-2' | 'col-span-full' | 'span-2' etc
  infoTooltip,
  headerRight,
}) {
  const cls = [
    'panel',
    span,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={cls} id={id || undefined}>
      <div className="panel-header">
        <div className="panel-header-left">
          <span className="panel-title">{title}</span>
          {count != null && <span className="panel-count">({count})</span>}
          {badge && (
            <span className={`panel-data-badge ${badge}`}>
              {badge === 'live' ? '● LIVE' : badge === 'cached' ? '● CACHED' : badge === 'error' ? '● ERR' : badge.toUpperCase()}
            </span>
          )}
          {infoTooltip && <span className="meta" title={infoTooltip}>ⓘ</span>}
        </div>
        {headerRight && <div>{headerRight}</div>}
      </div>
      <div className="panel-content">
        {loading ? (
          <div className="panel-loading">Loading…</div>
        ) : error ? (
          <div className="panel-error">⚠ {error}</div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
