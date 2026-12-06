import { Bell, Check, CheckCheck, X } from 'lucide-react';
import { useSocket } from '../context/SocketContext.jsx';

export default function NotificationDrawer({ open, onClose }) {
  const { notifications, unreadCount, isConnected, markAsRead, markAllAsRead } = useSocket();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/30 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col border-l border-stone-200 bg-white">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-[#3E2723]">
              Notifications
            </h2>
            <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-2">
              <span>{unreadCount} unread</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isConnected ? 'bg-green-600' : 'bg-amber-600'
                  }`}
                />
                {isConnected ? 'Live updates connected' : 'Reconnecting'}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 hover:bg-stone-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Bell className="h-8 w-8 text-stone-300 mb-3" />
              <p className="text-sm font-medium text-stone-700">No notifications yet</p>
              <p className="mt-1 text-xs text-stone-500 max-w-xs">
                Real-time booking status updates, provider alerts, and Sahulat Wallet receipts will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item._id}
                className={`px-6 py-4 transition-colors ${
                  item.read ? 'bg-white' : 'bg-mauve-50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-semibold text-stone-900">
                        {item.title}
                      </p>
                      {!item.read && (
                        <span className="text-[11px] font-medium text-stone-900">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                      {item.message}
                    </p>
                    <p className="mt-2 font-mono text-[11px] text-stone-400 tabular-nums">
                      {new Date(item.createdAt).toLocaleString('en-PK', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </p>
                  </div>
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead(item._id)}
                      title="Mark as read"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-stone-200 text-stone-600 hover:bg-stone-100"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
