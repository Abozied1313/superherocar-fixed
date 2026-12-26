import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Bot, User, Loader2, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { chatWithAssistant } from '@/config/gemini';

interface Props { t: (key: string) => string; onClose?: () => void; }
interface Message { role: 'user' | 'model'; text: string; time: Date; }

const QUICK_QUESTIONS = [
  'ماذا يعني ضوء المحرك الأصفر؟',
  'متى أغير زيت السيارة؟',
  'كيف أعرف أن الفرامل تحتاج تبديل؟',
  'ما الفرق بين بنزين 92 و95؟',
  'أسباب ارتفاع حرارة المحرك؟',
];

export function ChatPage({ t: _t, onClose }: Props) {
  const [messages, setMessages]   = useState<Message[]>([
    {
      role: 'model',
      text: 'أهلاً! أنا سوبر هيرو، مساعدك الذكي لكل ما يخص سيارتك 🚗⚡\n\nيمكنني مساعدتك في:\n• تفسير أكواد الأعطال\n• نصائح الصيانة والأسعار بالجنيه\n• مقارنة قطع الغيار\n• الإجابة على أي سؤال تقني\n\nكيف أساعدك؟',
      time: new Date(),
    },
  ]);
  const [input, setInput]         = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef                 = useRef<HTMLDivElement>(null);
  const inputRef                  = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setInput('');

    const userMsg: Message = { role: 'user', text: trimmed, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // بناء تاريخ المحادثة للـ API
      const history = [...messages, userMsg]
        .filter(m => m.role !== 'model' || messages.indexOf(m) > 0)
        .map(m => ({ role: m.role, text: m.text }));

      const reply = await chatWithAssistant(history);
      setMessages(prev => [...prev, { role: 'model', text: reply, time: new Date() }]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        role: 'model',
        text: '⚠️ عذراً، حدث خطأ في الاتصال. تأكد من الإنترنت وحاول مجدداً.',
        time: new Date(),
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'model',
      text: 'تم مسح المحادثة. كيف أساعدك؟',
      time: new Date(),
    }]);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          {onClose && (
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 text-white/60 mr-1">
              <ChevronLeft size={24} />
            </button>
          )}
          <div className="w-10 h-10 rounded-full bg-[#d4a017]/20 flex items-center justify-center">
            <Bot size={20} className="text-[#d4a017]" />
          </div>
          <div>
            <p className="text-white font-bold text-sm">سوبر هيرو AI</p>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-emerald-400 rounded-full" />
              <p className="text-emerald-400 text-xs">متصل</p>
            </div>
          </div>
        </div>
        <button onClick={clearChat} className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
          <Trash2 size={16} className="text-white/60" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={cn('flex gap-3', msg.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
            {/* Avatar */}
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1',
              msg.role === 'user' ? 'bg-[#1e3a5f]' : 'bg-[#d4a017]/20',
            )}>
              {msg.role === 'user'
                ? <User size={14} className="text-white" />
                : <Bot  size={14} className="text-[#d4a017]" />
              }
            </div>

            {/* Bubble */}
            <div className={cn(
              'max-w-[78%] rounded-2xl px-4 py-3',
              msg.role === 'user'
                ? 'bg-[#1e3a5f] text-white rounded-tr-none'
                : 'bg-white/10 text-white/90 rounded-tl-none',
            )}>
              <p className="text-sm leading-relaxed whitespace-pre-line" dir="rtl">{msg.text}</p>
              <p className={cn(
                'text-xs mt-1',
                msg.role === 'user' ? 'text-white/40 text-left' : 'text-white/30 text-right',
              )}>
                {msg.time.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-[#d4a017]/20 flex items-center justify-center">
              <Bot size={14} className="text-[#d4a017]" />
            </div>
            <div className="bg-white/10 rounded-2xl rounded-tl-none px-4 py-3">
              <div className="flex gap-1 items-center h-5">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-white/50 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Questions — تظهر فقط في أول المحادثة */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {QUICK_QUESTIONS.map((q, i) => (
              <button
                key={i}
                onClick={() => sendMessage(q)}
                className="flex-shrink-0 bg-white/10 border border-white/10 rounded-full px-3 py-1.5 text-white/70 text-xs hover:bg-white/20 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <p className="px-4 pb-1 text-center text-[11px] text-yellow-300/70" dir="rtl">
        ⚠️ هذا تشخيص تقديري وليس بديلاً عن فحص فني متخصص
      </p>

      {/* Input */}
      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="اسأل عن سيارتك..."
            rows={1}
            dir="rtl"
            className="flex-1 bg-white/10 border border-white/10 rounded-xl px-4 py-3 text-white text-sm resize-none focus:outline-none focus:border-[#d4a017]/50 placeholder:text-white/30 max-h-24"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isLoading}
            className={cn(
              'w-11 h-11 rounded-xl flex items-center justify-center transition-all flex-shrink-0',
              input.trim() && !isLoading
                ? 'bg-[#d4a017] hover:bg-[#d4a017]/80'
                : 'bg-white/10 cursor-not-allowed',
            )}
          >
            {isLoading
              ? <Loader2 size={18} className="text-white animate-spin" />
              : <Send size={18} className="text-white" />
            }
          </button>
        </div>
      </div>
    </div>
  );
}
