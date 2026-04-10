import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Send, MessageSquare, Plus, Hash, ChevronDown, Check, Reply, X, SmilePlus } from 'lucide-react';
import { useAppContext } from '../AppContext';
import { api } from '../lib/api';
import { Conversation, ChatMessage } from '../types';
import { cn } from '../lib/utils';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';
import { io, Socket } from 'socket.io-client';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (name: string) =>
  name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

const avatarColors = [
  'from-violet-500 to-purple-600',
  'from-blue-500 to-cyan-600',
  'from-emerald-500 to-teal-600',
  'from-rose-500 to-pink-600',
  'from-amber-500 to-orange-600',
];
const colorFor = (id: string) => avatarColors[id.charCodeAt(0) % avatarColors.length];

const formatTime = (iso: string) => {
  const d = new Date(iso);
  if (isToday(d)) return format(d, 'h:mm a');
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMM d');
};

const groupByDate = (messages: ChatMessage[]) => {
  const groups: { label: string; messages: ChatMessage[] }[] = [];
  messages.forEach((msg) => {
    const d = new Date(msg.createdAt);
    const label = isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'MMMM d, yyyy');
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.messages.push(msg);
    } else {
      groups.push({ label, messages: [msg] });
    }
  });
  return groups;
};

// ─── Avatar ───────────────────────────────────────────────────────────────────

const Avatar: React.FC<{ name: string; id: string; size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  name, id, size = 'md', className,
}) => {
  const sizeMap = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-12 w-12 text-base' };
  return (
    <div className={cn(`rounded-full bg-gradient-to-br ${colorFor(id)} flex items-center justify-center font-bold text-white shrink-0 shadow-md`, sizeMap[size], className)}>
      {getInitials(name)}
    </div>
  );
};

// ─── Conversation Item ─────────────────────────────────────────────────────────

const ConversationItem: React.FC<{
  conv: Conversation;
  isActive: boolean;
  currentUserId: string;
  onClick: () => void;
  unreadCount?: number;
}> = ({ conv, isActive, currentUserId, onClick, unreadCount = 0 }) => {
  const others = conv.participants.filter((p) => p.userId !== currentUserId);
  const displayName = others.map((p) => p.user.name).join(', ') || 'Conversation';
  const lastMsg = conv.messages[0];

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ x: 2 }}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all',
        isActive
          ? 'bg-primary/10 border border-primary/20'
          : 'hover:bg-surface-container-low border border-transparent'
      )}
    >
      {/* Avatar stack */}
      <div className="relative shrink-0">
        {others.length === 1 ? (
          <Avatar name={others[0].user.name} id={others[0].userId} size="md" />
        ) : (
          <div className="relative w-10 h-10">
            <Avatar name={others[0].user.name} id={others[0].userId} size="sm" className="absolute top-0 left-0 ring-2 ring-surface" />
            <Avatar name={others[1]?.user.name || '?'} id={others[1]?.userId || '1'} size="sm" className="absolute bottom-0 right-0 ring-2 ring-surface" />
          </div>
        )}
        {/* Online indicator placeholder */}
        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-surface" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className={cn('text-xs font-bold truncate', isActive ? 'text-primary' : 'text-on-surface')}>
            {displayName}
          </p>
          {lastMsg && (
            <span className="text-[10px] text-outline shrink-0">
              {formatTime(lastMsg.createdAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className="text-[11px] text-on-surface-variant truncate">
            {lastMsg ? `${lastMsg.sender.id === currentUserId ? 'You: ' : ''}${lastMsg.content}` : 'No messages yet'}
          </p>
          {unreadCount > 0 && (
            <span className="h-4 min-w-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-black flex items-center justify-center shrink-0">
              {unreadCount}
            </span>
          )}
        </div>
        {conv.project && (
          <div className="flex items-center gap-1 mt-1">
            <Hash className="h-2.5 w-2.5 text-outline" />
            <span className="text-[9px] font-bold uppercase tracking-widest text-outline">{conv.project.name}</span>
          </div>
        )}
      </div>
    </motion.button>
  );
};

// ─── Message Bubble ────────────────────────────────────────────────────────────

const MessageBubble: React.FC<{
  msg: ChatMessage;
  isOwn: boolean;
  showAvatar: boolean;
  onReply: (msg: ChatMessage) => void;
  onReaction: (msgId: string, emoji: string) => void;
  onScrollTo: (msgId: string) => void;
  currentUserId: string;
  isHighlighted?: boolean;
}> = ({ msg, isOwn, showAvatar, onReply, onReaction, onScrollTo, currentUserId, isHighlighted }) => {
  const { currentUser } = useAppContext();
  const [showActions, setShowActions] = useState(false);
  // Group reactions by emoji
  const reactionGroups = (msg.reactions || []).reduce((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = { count: 0, me: false, users: [] };
    acc[r.emoji].count += 1;
    if (r.userId === currentUserId) acc[r.emoji].me = true;
    if (r.user?.name && !acc[r.emoji].users.some(u => u.name === r.user!.name)) {
      acc[r.emoji].users.push({ name: r.user.name, id: r.userId });
    }
    return acc;
  }, {} as Record<string, { count: number, me: boolean, users: { name: string, id: string }[] }>);

  const [activeReactionEmoji, setActiveReactionEmoji] = useState<string | null>(null);

  return (
    <motion.div
      id={`msg-${msg.id}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('flex items-end gap-2 group relative', isOwn ? 'flex-row-reverse' : 'flex-row')}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setActiveReactionEmoji(null);
      }}
    >
      {!isOwn && (
        <div className="shrink-0 w-7">
          {showAvatar && <Avatar name={msg.sender.name} id={msg.senderId} size="sm" />}
        </div>
      )}
      <div className={cn('max-w-[72%] flex flex-col gap-1 relative', isOwn ? 'items-end' : 'items-start')}>
        {/* Actions Menu */}
        <AnimatePresence>
          {showActions && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={cn(
                'absolute -top-7 flex items-center gap-1 bg-surface-container-lowest border border-outline-variant/15 shadow-md rounded-full px-2 py-1 z-10',
                isOwn ? 'right-0' : 'left-0'
              )}
            >
              {['👍', '❤️', '😂', '🔥'].map(emoji => (
                <button
                  key={emoji}
                  onClick={() => onReaction(msg.id, emoji)}
                  className="hover:scale-125 transition-transform text-sm"
                >
                  {emoji}
                </button>
              ))}
              <div className="w-px h-3 bg-outline-variant/20 mx-1" />
              <button onClick={() => onReply(msg)} className="text-outline hover:text-primary transition-colors p-0.5">
                <Reply className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {showAvatar && !isOwn && (
          <span className="text-[10px] font-bold text-outline px-1">{msg.sender.name}</span>
        )}

        {/* Reply Reference Preview */}
        {msg.replyTo && (
          <button
            onClick={() => onScrollTo(msg.replyTo!.id)}
            className={cn(
              'flex items-center gap-2 text-[10px] mb-[-8px] px-3 py-2 rounded-t-xl z-0 transition-all hover:brightness-110 group/reply text-left glass-effect',
              isOwn
                ? 'ml-auto pr-6 border-r-2 border-primary/50'
                : 'mr-auto pl-6 border-l-2 border-primary/50'
            )}
          >
            <Reply className="h-2.5 w-2.5 shrink-0 text-primary" />
            <span className="font-bold shrink-0 truncate max-w-[80px] text-primary">{msg.replyTo.sender.name}:</span>
            <span className="truncate max-w-[150px] italic text-on-surface/70">"{msg.replyTo.content}"</span>
          </button>
        )}

        {/* Message Bubble + Reactions */}
        <div className="relative z-10">
          <motion.div
            whileHover={{ scale: 1.01 }}
            animate={isHighlighted ? {
              backgroundColor: ['rgba(var(--primary-rgb), 0)', 'rgba(var(--primary-rgb), 0.3)', 'rgba(var(--primary-rgb), 0)'],
            } : {}}
            transition={{ duration: 1 }}
            className={cn(
              'px-4 py-2.5 rounded-2xl text-sm leading-relaxed relative overflow-hidden whitespace-pre-wrap break-words',
              isOwn
                ? 'premium-gradient text-on-primary rounded-tr-none'
                : 'glass-effect text-on-surface rounded-tl-none',
              isHighlighted && 'ring-2 ring-primary ring-offset-2 ring-offset-surface'
            )}
            style={{ minWidth: msg.reactions?.length ? '60px' : 'auto' }}
          >
            {/* Subtle gloss effect for own messages */}
            {isOwn && <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />}
            {msg.content}
          </motion.div>

          {/* Reaction Badges */}
          {Object.keys(reactionGroups).length > 0 && (
            <div className={cn('absolute -bottom-2.5 flex flex-wrap gap-1 w-max z-20', isOwn ? 'right-2' : 'left-2')}>
              {Object.entries(reactionGroups).map(([emoji, data]) => (
                <div key={emoji} className="relative group/react">
                  {/* Who Reacted Popover */}
                  <AnimatePresence>
                    {activeReactionEmoji === emoji && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 glass-effect px-1 py-1 rounded-2xl shadow-2xl z-50 min-w-[180px] overflow-hidden"
                      >
                        <div className="px-3 py-2 border-b border-primary/10 bg-primary/5 mb-1 flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
                            <span className="text-sm">{emoji}</span>
                            Reacted by
                          </span>
                          <span className="text-[10px] opacity-60 font-medium">{data.count}</span>
                        </div>

                        <motion.div
                          className="flex flex-col p-1 max-h-[200px] overflow-y-auto"
                          initial="hidden"
                          animate="show"
                          variants={{
                            show: { transition: { staggerChildren: 0.05 } }
                          }}
                        >
                          {data.users.map(user => {
                            const isMe = user.id === currentUserId;
                            return (
                              <motion.div
                                key={user.id}
                                variants={{
                                  hidden: { opacity: 0, x: -10 },
                                  show: { opacity: 1, x: 0 }
                                }}
                                className="flex items-center justify-between gap-3 px-2 py-1.5 rounded-xl hover:bg-on-surface/5 transition-colors group/name"
                              >
                                <div className="flex items-center gap-2">
                                  <Avatar name={user.name} id={user.id} size="xs" className="ring-1 ring-white/20" />
                                  <span className={cn('text-[11px] font-medium transition-colors', isMe ? 'text-primary' : 'text-on-surface/90')}>
                                    {isMe ? 'You' : user.name}
                                  </span>
                                </div>
                                {isMe && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onReaction(msg.id, emoji);
                                      setActiveReactionEmoji(null);
                                    }}
                                    className="p-1 hover:bg-error/10 hover:text-error rounded-lg transition-all opacity-0 group-hover/name:opacity-100"
                                    title="Remove reaction"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                )}
                              </motion.div>
                            );
                          })}
                        </motion.div>
                        {/* Popover Arrow */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-surface-container-lowest/80 backdrop-blur-2xl rotate-45 border-r border-b border-white/10" />
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveReactionEmoji(activeReactionEmoji === emoji ? null : emoji);
                    }}
                    onMouseEnter={() => setActiveReactionEmoji(emoji)}
                    className={cn(
                      'flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full border border-white/10 shadow-sm transition-all glass-effect hover:scale-110 active:scale-95',
                      data.me
                        ? 'bg-primary/20 border-primary/40 text-primary'
                        : 'text-on-surface'
                    )}
                  >
                    <span>{emoji}</span>
                    <span className="font-bold">{data.count}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <span className={cn('text-[9px] text-outline px-1', Object.keys(reactionGroups).length > 0 && 'mt-3')}>
          {format(new Date(msg.createdAt), 'h:mm a')}
          {isOwn && <Check className="inline ml-1 h-2.5 w-2.5" />}
        </span>
      </div>
    </motion.div>
  );
};

// ─── Empty State ───────────────────────────────────────────────────────────────

const EmptyChat: React.FC = () => (
  <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-8">
    <div className="h-20 w-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center">
      <MessageSquare className="h-9 w-9 text-primary" />
    </div>
    <div>
      <h3 className="font-bold text-on-surface text-lg">Select a Conversation</h3>
      <p className="text-sm text-on-surface-variant mt-1 max-w-xs">
        Pick a conversation from the list or start a new one from the Team page.
      </p>
    </div>
  </div>
);

// ─── Main Conversations Page ───────────────────────────────────────────────────

export const Conversations: React.FC = () => {
  const { currentUser, projects, users } = useAppContext();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [isProjectFilterOpen, setIsProjectFilterOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const projectFilterRef = useRef<HTMLDivElement>(null);
  const activeConvIdRef = useRef<string | null>(null);

  // Sync ref with state
  useEffect(() => {
    activeConvIdRef.current = activeConv?.id || null;
  }, [activeConv?.id]);

  // ─── Socket Management ──────────────────────────────────────────────────

  // 1. Stable Connection & Global Listeners
  useEffect(() => {
    if (!currentUser) return;

    const socketUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';
    const socket = io(socketUrl);
    socketRef.current = socket;

    console.log('🔌 Chat Socket Connected');

    socket.on('newMessage', (payload: { conversationId: string; message: ChatMessage }) => {
      console.log('📩 New Message Received:', payload);

      // Check if this message is for the ACTIVE conversation using Ref to avoid stale closure
      if (activeConvIdRef.current === payload.conversationId) {
        setMessages((prev) => {
          // Prevent duplicates (just in case)
          if (prev.some(m => m.id === payload.message.id)) return prev;
          return [...prev, payload.message];
        });
      }

      // Update the snippet in the sidebar list regardless of whether it's active
      setConversations((prev) =>
        prev.map((c) =>
          c.id === payload.conversationId
            ? { ...c, messages: [payload.message] }
            : c
        )
      );
    });

    socket.on('messageReactionUpdated', (result: any) => {
      setMessages((prev) => prev.map(msg => {
        if (msg.id !== result.messageId) return msg;
        const currentReactions = msg.reactions || [];
        if (result.action === 'added') {
          return {
            ...msg,
            reactions: [...currentReactions, {
              id: Math.random().toString(),
              userId: result.userId,
              emoji: result.emoji,
              user: result.user
            }]
          };
        } else {
          return { ...msg, reactions: currentReactions.filter(r => !(r.userId === result.userId && r.emoji === result.emoji)) };
        }
      }));
    });

    socket.on('conversationUpdated', () => {
      fetchConversations();
    });

    return () => {
      console.log('🔌 Chat Socket Disconnected');
      socket.disconnect();
    };
  }, [currentUser?.id]); // Only reconnect if user changes (rare)

  // 2. Room Management (Join/Leave when activeConv changes)
  const prevActiveIdRef = useRef<string | null>(null);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !activeConv?.id) return;

    const currentId = activeConv.id;
    const prevId = prevActiveIdRef.current;

    if (currentId !== prevId) {
      if (prevId) {
        console.log(`🚪 Leaving room conv:${prevId}`);
        socket.emit('leaveConversation', { conversationId: prevId });
      }
      console.log(`🔑 Joining room conv:${currentId}`);
      socket.emit('joinConversation', { conversationId: currentId });
      prevActiveIdRef.current = currentId;
    }
  }, [activeConv?.id]);

  // Close project filter dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (projectFilterRef.current && !projectFilterRef.current.contains(e.target as Node)) {
        setIsProjectFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchConversations = useCallback(async () => {
    if (!currentUser) return;
    try {
      const data = await api.get(`/chat/conversations?userId=${currentUser.id}`);
      setConversations(data);
    } catch (err) {
      console.error('Failed to fetch conversations', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const fetchMessages = useCallback(async (convId: string) => {
    try {
      const data = await api.get(`/chat/conversations/${convId}/messages`);
      setMessages(data);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    }
  }, []);

  const selectConversation = useCallback((conv: Conversation) => {
    setActiveConv(conv);
    setMessages([]);
    fetchMessages(conv.id);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [fetchMessages]);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'auto') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior
      });
    }
  }, []);

  // Scroll to bottom only when relevant
  const lastMessagesLenRef = useRef(0);
  useEffect(() => {
    // Only scroll if we actually got NEW messages (length increased)
    // NOT when a message is updated (like reactions)
    if (messages.length > lastMessagesLenRef.current) {
      // Small delay to ensure DOM has rendered
      setTimeout(() => scrollToBottom('smooth'), 50);
    }
    lastMessagesLenRef.current = messages.length;
  }, [messages.length, scrollToBottom]);

  const sendMessage = useCallback(async () => {
    if (!inputValue.trim() || !activeConv || !currentUser || isSending) return;
    const content = inputValue.trim();
    setInputValue('');
    setIsSending(true);
    try {
      // Emit via socket (gateway handles persistence + broadcast)
      socketRef.current?.emit('sendMessage', {
        conversationId: activeConv.id,
        senderId: currentUser.id,
        content,
        replyToId: replyingTo?.id,
      });
      setReplyingTo(null);
    } finally {
      setIsSending(false);
    }
  }, [inputValue, activeConv?.id, currentUser?.id, isSending, replyingTo?.id]);

  const toggleReaction = useCallback((messageId: string, emoji: string) => {
    if (!activeConv || !currentUser) return;
    socketRef.current?.emit('toggleMessageReaction', {
      conversationId: activeConv.id,
      messageId,
      userId: currentUser.id,
      emoji,
    });
  }, [activeConv?.id, currentUser?.id]);

  const scrollToMessage = useCallback((messageId: string) => {
    const el = document.getElementById(`msg-${messageId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(messageId);
      setTimeout(() => setHighlightedMsgId(null), 2000);
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const startNewConversation = async () => {
    if (!selectedUser || !currentUser) return;
    try {
      const conv = await api.post('/chat/conversations', {
        participantIds: [currentUser.id, selectedUser],
      });
      setConversations((prev) => {
        const exists = prev.find((c) => c.id === conv.id);
        if (exists) return prev;
        return [conv, ...prev];
      });
      selectConversation(conv);
      setShowNewChat(false);
      setSelectedUser('');
    } catch (err) {
      console.error('Failed to create conversation', err);
    }
  };

  // Derived data
  const filteredConversations = conversations.filter((c) => {
    if (projectFilter !== 'all' && c.projectId !== projectFilter) return false;
    if (search) {
      const others = c.participants
        .filter((p) => p.userId !== currentUser?.id)
        .map((p) => p.user.name.toLowerCase());
      return others.some((n) => n.includes(search.toLowerCase()));
    }
    return true;
  });

  const activeOthers = activeConv?.participants.filter((p) => p.userId !== currentUser?.id) || [];
  const chatTitle = activeOthers.map((p) => p.user.name).join(', ') || 'Conversation';
  const messageGroups = groupByDate(messages);

  const otherUsers = users.filter((u) => u.id !== currentUser?.id);
  const activeProjectName = projects.find((p) => p.id === projectFilter)?.name;

  return (
    <div className="h-[calc(100vh-7rem)] flex gap-0 -mx-8 -mt-0 overflow-hidden rounded-2xl border border-outline-variant/10 bg-surface-container-lowest shadow-2xl">

      {/* ─── Left Sidebar ──────────────────────────────────────────────────────── */}
      <div className="w-80 flex flex-col border-r border-outline-variant/10 shrink-0">
        {/* Header */}
        <div className="p-4 border-b border-outline-variant/10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-on-surface text-lg">Messages</h2>
            <button
              onClick={() => setShowNewChat(true)}
              className="h-8 w-8 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 transition-all flex items-center justify-center"
              title="New Conversation"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-outline" />
            <input
              type="text"
              placeholder="Search people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/10 rounded-xl pl-9 pr-3 py-2 text-xs text-on-surface focus:outline-none focus:border-primary/40 transition-all"
            />
          </div>

          {/* Project Filter */}
          <div className="relative" ref={projectFilterRef}>
            <button
              onClick={() => setIsProjectFilterOpen(!isProjectFilterOpen)}
              className="w-full flex items-center justify-between gap-2 bg-surface-container-low border border-outline-variant/10 px-3 py-2 rounded-xl text-xs font-medium text-on-surface-variant hover:border-primary/30 transition-all"
            >
              <div className="flex items-center gap-2">
                <Hash className="h-3 w-3 text-outline" />
                <span>{activeProjectName || 'All Projects'}</span>
              </div>
              <ChevronDown className={cn('h-3 w-3 transition-transform', isProjectFilterOpen && 'rotate-180')} />
            </button>
            <AnimatePresence>
              {isProjectFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  className="absolute top-full left-0 right-0 mt-1.5 bg-surface-container-lowest border border-outline-variant/15 rounded-xl shadow-xl z-50 py-1.5 overflow-hidden"
                >
                  {[{ id: 'all', name: 'All Projects' }, ...projects].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => { setProjectFilter(p.id); setIsProjectFilterOpen(false); }}
                      className={cn(
                        'w-full text-left px-3 py-2 text-xs font-medium transition-all flex items-center justify-between',
                        projectFilter === p.id
                          ? 'text-primary bg-primary/8'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low'
                      )}
                    >
                      {p.name}
                      {projectFilter === p.id && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-hide">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl">
                  <div className="h-10 w-10 rounded-full bg-surface-container-high animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-surface-container-high rounded-full animate-pulse w-2/3" />
                    <div className="h-2.5 bg-surface-container-high rounded-full animate-pulse w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
              <MessageSquare className="h-8 w-8 text-outline" />
              <p className="text-xs text-on-surface-variant">No conversations yet</p>
              <button
                onClick={() => setShowNewChat(true)}
                className="text-[10px] font-bold uppercase tracking-widest text-primary hover:underline"
              >
                Start one
              </button>
            </div>
          ) : (
            filteredConversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                conv={conv}
                isActive={activeConv?.id === conv.id}
                currentUserId={currentUser?.id || ''}
                onClick={() => selectConversation(conv)}
              />
            ))
          )}
        </div>
      </div>

      {/* ─── Chat Area ─────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">
        {activeConv ? (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 px-6 py-4 glass-effect z-30 m-4 rounded-2xl shadow-xl">
              <div className="relative">
                {activeOthers.length === 1 ? (
                  <Avatar name={activeOthers[0].user.name} id={activeOthers[0].userId} size="md" />
                ) : (
                  <div className="relative w-10 h-10">
                    <Avatar name={activeOthers[0].user.name} id={activeOthers[0].userId} size="sm" className="absolute top-0 left-0 ring-2 ring-surface" />
                    <Avatar name={activeOthers[1]?.user.name || '?'} id={activeOthers[1]?.userId || '1'} size="sm" className="absolute bottom-0 right-0 ring-2 ring-surface" />
                  </div>
                )}
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-surface" />
              </div>
              <div>
                <h3 className="font-bold text-on-surface text-sm">{chatTitle}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-emerald-500 font-bold">● Online</span>
                  {activeConv.project && (
                    <>
                      <span className="text-outline">·</span>
                      <div className="flex items-center gap-1">
                        <Hash className="h-2.5 w-2.5 text-outline" />
                        <span className="text-[10px] font-bold text-outline uppercase tracking-widest">
                          {activeConv.project.name}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-6 py-4 space-y-6 scrollbar-hide chat-mesh-background"
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                  <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-sm text-on-surface-variant">No messages yet. Say hello! 👋</p>
                </div>
              )}
              {messageGroups.map((group) => (
                <div key={group.label} className="space-y-3">
                  {/* Date separator */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-px bg-outline-variant/10" />
                    <span className="text-[10px] font-bold text-outline uppercase tracking-widest px-2">
                      {group.label}
                    </span>
                    <div className="flex-1 h-px bg-outline-variant/10" />
                  </div>
                  {/* Messages */}
                  <div className="space-y-2">
                    {group.messages.map((msg, i) => {
                      const prev = group.messages[i - 1];
                      const showAvatar = !prev || prev.senderId !== msg.senderId;
                      return (
                        <MessageBubble
                          key={msg.id}
                          msg={msg}
                          isOwn={msg.senderId === currentUser?.id}
                          showAvatar={showAvatar}
                          onReply={setReplyingTo}
                          onReaction={toggleReaction}
                          onScrollTo={scrollToMessage}
                          currentUserId={currentUser?.id || ''}
                          isHighlighted={highlightedMsgId === msg.id}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Floating Input Bar */}
            <div className="p-6 pt-2 chat-mesh-background group">
              <div className="glass-effect rounded-[2rem] p-2 shadow-2xl border border-white/5 transition-all duration-500 group-focus-within:shadow-[0_0_30px_rgba(var(--primary-rgb),0.15)] group-focus-within:border-primary/20">
                <AnimatePresence>
                  {replyingTo && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: 10 }}
                      animate={{ opacity: 1, height: 'auto', y: 0 }}
                      exit={{ opacity: 0, height: 0, y: 10 }}
                      className="mx-3 mt-2 mb-1 flex items-center justify-between gap-3 bg-primary/10 border-l-4 border-primary px-4 py-2.5 rounded-xl overflow-hidden"
                    >
                      <div className="flex items-center gap-2 overflow-hidden text-xs text-on-surface/80">
                        <Reply className="h-3.5 w-3.5 text-primary shrink-0" />
                        <div className="flex flex-col">
                          <span className="font-bold text-primary text-[10px] uppercase tracking-wider">Replying to {replyingTo.sender.name}</span>
                          <span className="truncate italic text-[11px] opacity-70">"{replyingTo.content}"</span>
                        </div>
                      </div>
                      <button onClick={() => setReplyingTo(null)} className="p-1.5 hover:bg-error/10 hover:text-error rounded-full transition-colors">
                        <X className="h-4 w-4" />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-end gap-3 px-5 py-4">
                  <textarea
                    ref={inputRef}
                    placeholder="Type a message…"
                    value={inputValue}
                    onChange={handleInput}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-outline/40 focus:outline-none resize-none min-h-[24px] max-h-[140px] py-1 selection:bg-primary/20"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!inputValue.trim() || isSending}
                    className={cn(
                      'h-11 w-11 rounded-full flex items-center justify-center transition-all duration-300 shrink-0',
                      inputValue.trim()
                        ? 'premium-gradient text-on-primary hover:scale-110 active:scale-90 shadow-xl shadow-primary/40 rotate-0'
                        : 'bg-surface-container-high text-outline cursor-not-allowed opacity-40'
                    )}
                  >
                    <Send className={cn('h-4.5 w-4.5 transition-transform duration-300', inputValue.trim() && 'translate-x-0.5 -translate-y-0.5')} />
                  </button>
                </div>
              </div>

              <div className="flex justify-center gap-4 mt-3">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/50 border border-white/5 text-[9px] font-bold text-outline/60 uppercase tracking-tighter shadow-sm">
                  <span className="opacity-40">ENTER</span>
                  <span className="opacity-100">to send</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high/50 border border-white/5 text-[9px] font-bold text-outline/60 uppercase tracking-tighter shadow-sm">
                  <span className="opacity-40">SHIFT + ENTER</span>
                  <span className="opacity-100">for new line</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <EmptyChat />
        )}
      </div>

      {/* ─── New Conversation Modal ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {showNewChat && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowNewChat(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface-container-lowest rounded-3xl border border-outline-variant/15 shadow-2xl w-full max-w-md p-6"
            >
              <h3 className="font-extrabold text-on-surface text-lg mb-1">New Conversation</h3>
              <p className="text-xs text-on-surface-variant mb-5">Select a team member to start chatting</p>

              <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
                {otherUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUser(u.id === selectedUser ? '' : u.id)}
                    className={cn(
                      'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
                      selectedUser === u.id
                        ? 'border-primary/30 bg-primary/8'
                        : 'border-outline-variant/10 hover:bg-surface-container-low'
                    )}
                  >
                    <Avatar name={u.name} id={u.id} size="md" />
                    <div>
                      <p className="text-sm font-bold text-on-surface">{u.name}</p>
                      <p className="text-[10px] text-on-surface-variant">{u.email}</p>
                    </div>
                    {selectedUser === u.id && (
                      <Check className="ml-auto h-4 w-4 text-primary" />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-5">
                <button
                  onClick={() => setShowNewChat(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-outline-variant/20 text-sm font-bold text-on-surface-variant hover:bg-surface-container-low transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={startNewConversation}
                  disabled={!selectedUser}
                  className={cn(
                    'flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all',
                    selectedUser
                      ? 'bg-primary text-on-primary hover:bg-primary/90 shadow-lg shadow-primary/20'
                      : 'bg-surface-container-high text-outline cursor-not-allowed'
                  )}
                >
                  Start Chat
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
