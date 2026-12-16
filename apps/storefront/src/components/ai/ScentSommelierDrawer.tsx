'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, Send, ArrowUpRight } from 'lucide-react';
import { z } from 'zod';
import styles from './ScentSommelierDrawer.module.css';
import { OPEN_SOMMELIER_EVENT } from '@/components/layout/Navbar';
import { PRODUCTS } from '@/data/products';
import { ProductSchema, type Product } from '@/lib/schemas';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Best oil + spray layering deal?',
  'Long-lasting oud attar on sale',
  'Fresh citrus oil for warm weather',
  'Boutique locations & contact',
];

export default function ScentSommelierDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>(PRODUCTS);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Welcome to Navaria Fragrances. Tell me your preferred notes, occasion, or whether you prefer 100% pure attar oils, Eau de Parfums, or bundle deals.',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const messageSequence = useRef(0);
  const accumulatedResponse = useRef('');

  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener(OPEN_SOMMELIER_EVENT, handler);
    return () => window.removeEventListener(OPEN_SOMMELIER_EVENT, handler);
  }, []);

  useEffect(() => {
    let active = true;
    void fetch('/api/catalog')
      .then(async (response) => {
        if (!response.ok) throw new Error(`Catalog unavailable (${response.status}).`);
        return z
          .object({ products: z.array(ProductSchema) })
          .parse(await response.json());
      })
      .then((result) => {
        if (active) setCatalog(result.products);
      })
      .catch((error: unknown) => {
        if (active) {
          console.error(
            'Unable to load current catalog for Sommelier links.',
            error,
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const submitQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    messageSequence.current += 1;
    const messageId = messageSequence.current;
    const userMsg: ChatMessage = {
      id: `u-${messageId}`,
      role: 'user',
      content: trimmed,
    };
    const nextMessages = [...messages, userMsg];
    const assistantId = `a-${messageId}`;

    setMessages([...nextMessages, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setLoading(true);
    accumulatedResponse.current = '';

    try {
      const response = await fetch('/api/sommelier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) throw new Error('The Scent Sommelier could not respond.');
      if (!response.body) throw new Error('Empty stream');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulatedResponse.current += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: accumulatedResponse.current }
              : m,
          ),
        );
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  'Our concierge is momentarily steeped in distillation. Feel free to browse our Sale & Deals or message +92 300 845 6621.',
              }
            : m,
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const getMatchedProducts = (content: string) => {
    const lower = content.toLowerCase();
    return catalog.filter((p) => lower.includes(p.name.toLowerCase())).slice(0, 3);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className={styles.backdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
          <motion.aside
            className={styles.drawer}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            aria-label="AI Scent Sommelier"
          >
            <div className={styles.header}>
              <div className={styles.headerTitle}>
                <Sparkles size={20} color="#C5A059" />
                <div>
                  <h2>Scent Sommelier</h2>
                  <span>Private Olfactory Concierge</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className={styles.closeBtn}
                aria-label="Close Sommelier"
              >
                <X size={18} />
              </button>
            </div>

            <div className={styles.promptsBar}>
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className={styles.promptChip}
                  onClick={() => submitQuery(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className={styles.messages} ref={scrollRef}>
              {messages.map((msg) => {
                const matches =
                  msg.role === 'assistant' ? getMatchedProducts(msg.content) : [];
                return (
                  <div
                    key={msg.id}
                    className={`${styles.bubble} ${
                      msg.role === 'user' ? styles.userBubble : styles.assistantBubble
                    }`}
                  >
                    {msg.content || (loading ? 'Distilling recommendations...' : '')}
                    {matches.length > 0 && (
                      <div className={styles.matchesRow}>
                        {matches.map((prod) => (
                          <Link
                            key={prod.id}
                            href={`/products/${prod.slug}`}
                            className={styles.matchPill}
                            onClick={() => setIsOpen(false)}
                          >
                            <span>View {prod.name}</span>
                            <ArrowUpRight size={13} />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <form
              className={styles.inputBar}
              onSubmit={(e) => {
                e.preventDefault();
                submitQuery(input);
              }}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about oud oils, citrus, deals, stores..."
                className={styles.input}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className={styles.sendBtn}
                aria-label="Send message"
              >
                <Send size={17} />
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}