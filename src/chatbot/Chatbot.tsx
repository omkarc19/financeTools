import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, X, Send, Sparkles } from 'lucide-react'
import { routeQuery, SAMPLE_QUERIES, type Suggestion } from './router'
import type { ToolId } from '../lib/tools'

interface Msg {
  id: number
  role: 'user' | 'bot'
  text: string
  suggestions?: Suggestion[]
}

let msgId = 0

export default function Chatbot({ onSelectTool }: { onSelectTool: (id: ToolId) => void }) {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: msgId++,
      role: 'bot',
      text: 'Hi! I’m the SwiftScaleSoftwareDemo Guide. Tell me what you’re trying to work out and I’ll open the right calculator for you.',
    },
  ])
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, open])

  function send(text: string) {
    const q = text.trim()
    if (!q) return
    const userMsg: Msg = { id: msgId++, role: 'user', text: q }
    const result = routeQuery(q)
    const botMsg: Msg = { id: msgId++, role: 'bot', text: result.reply, suggestions: result.suggestions }
    setMessages((m) => [...m, userMsg, botMsg])
    setInput('')
  }

  function pick(id: ToolId) {
    onSelectTool(id)
    setOpen(false)
  }

  return (
    <>
      {/* Launcher */}
      <motion.button
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-forest text-paper shadow-lift"
        aria-label="Open finance guide"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle size={22} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="fixed bottom-24 right-5 z-50 flex h-[34rem] max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-xl2 border border-line bg-[#FBF8F1] shadow-lift"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-line bg-forest px-4 py-3.5 text-paper">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper/15">
                <Sparkles size={17} />
              </span>
              <div>
                <p className="font-display text-base font-semibold leading-tight">SwiftScaleSoftwareDemo Guide</p>
                <p className="text-[0.7rem] text-paper/70">Finds the right tool for your question</p>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="thin-scroll flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {messages.map((m) => (
                <div key={m.id}>
                  <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === 'user'
                          ? 'rounded-br-md bg-forest text-paper'
                          : 'rounded-bl-md border border-line bg-paper text-ink'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                  {m.suggestions && m.suggestions.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      {m.suggestions.map(({ tool }) => (
                        <button
                          key={tool.id}
                          onClick={() => pick(tool.id)}
                          className="group flex w-full items-center gap-3 rounded-xl border border-line bg-paper px-3 py-2.5 text-left transition hover:border-emerald hover:bg-emerald/[0.04]"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-paper" style={{ background: tool.accent }}>
                            <tool.icon size={17} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-ink">{tool.name}</span>
                            <span className="block truncate text-xs text-ink-soft">{tool.tagline}</span>
                          </span>
                          <span className="ml-auto text-ink-soft/40 transition group-hover:translate-x-0.5 group-hover:text-emerald">→</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {messages.length <= 1 && (
                <div className="space-y-2 pt-1">
                  <p className="field-label">Try asking</p>
                  {SAMPLE_QUERIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => send(q)}
                      className="block w-full rounded-lg border border-line bg-paper px-3 py-2 text-left text-xs text-ink-soft transition hover:border-saffron hover:text-ink"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex items-center gap-2 border-t border-line bg-paper/60 p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about SIP, tax, EMI, debt…"
                className="flex-1 rounded-xl border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-emerald"
              />
              <button
                type="submit"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest text-paper transition hover:bg-emerald disabled:opacity-40"
                disabled={!input.trim()}
              >
                <Send size={17} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
