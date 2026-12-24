'use client';
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/forma-ui/showcase/lib/cx";
import { useControllable, useIsoLayoutEffect, useReducedMotion } from "@/components/forma-ui/showcase/lib/hooks";
import { Icon } from "@/components/forma-ui/showcase/lib/icons";
import { Fold, growFit, mxIn, mxT, Spin, Swap, Tip } from "@/components/forma-ui/showcase/lib/motion";
import "@/components/forma-ui/showcase/showcase.css";
import "@/components/forma-ui/showcase/theme-bridge.css";
import "./feedback-sheet.css";

export type FeedbackRating = 'up' | 'down' | null;
export interface Feedback { reasons: string[]; comment: string }

export interface FeedbackSheetProps {
  /** The answer being rated, shown above the thumbs */
  children?: ReactNode;
  /** Whether the answer was rated good or bad. Leave it out to let the thumbs set it */
  rating?: FeedbackRating;
  defaultRating?: FeedbackRating;
  onRatingChange?: (rating: FeedbackRating) => void;
  /** Whether the reasons sheet is open. Leave it out and thumbs down opens it */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The reasons picked. Leave it out to let the chips keep it */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[]) => void;
  /** What is written in the box. Leave it out to let the box keep it */
  comment?: string;
  defaultComment?: string;
  onCommentChange?: (comment: string) => void;
  /** Shows the spinner on Send, for a scripted demo. A promise from onSubmit shows it by itself */
  sending?: boolean;
  /** What was sent, which shows the thank-you line. Leave it out and Send sets it */
  sent?: Feedback | null;
  onSentChange?: (sent: Feedback | null) => void;
  /** The heading of the sheet that opens on thumbs down */
  question?: string;
  /** Quick reasons to pick from */
  reasons?: string[];
  placeholder?: string;
  /** A quiet note beside the buttons, like who sees the feedback */
  note?: string;
  /** Called with what the person picked and wrote. Return a promise to show a spinner until it settles */
  onSubmit?: (feedback: Feedback) => void | Promise<void>;
  /** What to say once it is sent. Defaults to a line about what the agent will do next time */
  thanks?: (feedback: Feedback) => ReactNode;
  /** Sits flat under a message in a chat thread (the default, as on designme.dev). Set false to give it a card of its own */
  bare?: boolean;
  className?: string;
}

const REASONS = ['Wrong spacing', 'Ignored my tokens', 'Too many changes', 'Broke the layout'];
const THANKS = (f: Feedback) => `Thanks. The agent will ${f.reasons.length ? 'avoid this' : 'use this'} next time in this project.`;

/** Rate an answer, and say what missed when it was wrong. */
export function FeedbackSheet({ children, rating, defaultRating = null, onRatingChange, open: openProp, defaultOpen = false, onOpenChange,
  selected, defaultSelected = [], onSelectedChange, comment: commentProp, defaultComment = '', onCommentChange, sending: sendingProp, sent: sentProp, onSentChange, question = 'What went wrong?', reasons = REASONS, placeholder = 'Anything else the agent should know', note = 'Shared with the agent for this project', onSubmit, thanks = THANKS, bare = true, className }: FeedbackSheetProps) {
  const [rate, setRate] = useControllable<FeedbackRating>(rating, defaultRating, onRatingChange);
  const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
  const [picked, setPicked] = useControllable(selected, defaultSelected, onSelectedChange);
  const [comment, setComment] = useControllable(commentProp, defaultComment, onCommentChange);
  const [busy, setBusy] = useState(false);
  const sending = sendingProp ?? busy;
  const [sent, setSent] = useControllable<Feedback | null>(sentProp, null, onSentChange);
  // the container grows with what it holds, in one smooth motion (growFit, grow() on the site), and stays centred wherever it
  // is centred, in every style (owner, 18 Nov; 26 Nov: no jitter)
  const root = useRef<HTMLDivElement>(null), inner = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => { const el = root.current, w = inner.current; if (el && w) return growFit(el, w); }, []);
  // sent, it says so once: the thank-you line under the bar, nothing beside the thumbs
  const status = sent ? '' : rate === 'up' ? 'Thanks, noted' : '';
  const box = useRef<HTMLTextAreaElement>(null);
  // Send is as wide as what it shows (its word, or the spinner while it sends) and eases between the two
  const go = useRef<HTMLButtonElement>(null), goW = useRef(0), reduce = useReducedMotion();
  useIsoLayoutEffect(() => {
    const b = go.current; if (!b) return; const w = b.offsetWidth;
    if (goW.current && w && goW.current !== w && !reduce) b.animate([{ width: goW.current + 'px' }, { width: w + 'px' }], { duration: mxT(b, 't-in', 360), easing: mxT(b, 'ease-spring', 'ease') });
    goW.current = w;
  }, [sending]);
  // as the sheet opens, its question, its reasons and the box rise in one after another (motion pieces)
  const sheet = useRef<HTMLDivElement>(null), wasOpen = useRef(open);
  useIsoLayoutEffect(() => {
    const el = sheet.current, was = wasOpen.current; wasOpen.current = open; if (!open || was || !el) return;
    mxIn([el.querySelector('.dm-fbx-q'), ...el.querySelectorAll('.dm-fbx-ch .dm-chip'), el.querySelector('.dm-fbx-ta')], { base: 60 });
  }, [open]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const up = () => { const on = rate !== 'up'; setRate(on ? 'up' : null); setOpen(false); };
  const down = () => {
    const on = rate !== 'down'; setRate(on ? 'down' : null); setOpen(on);
    // the sheet opens first, then the cursor goes to the box
    if (on) later(350, () => box.current?.focus({ preventScroll: true }));
  };
  const send = async () => {
    if (sending) return;
    const f = { reasons: picked, comment: comment.trim() };
    setBusy(true);
    // if sending fails the sheet stays open so the person can try again
    try { await onSubmit?.(f); } catch (e) { setBusy(false); throw e; }
    setBusy(false); setOpen(false);
    later(300, () => setSent(f));
  };

  return (
    <div data-dm="" ref={root} className={cx('dm-fbx', !bare && 'dm-panel', 'dm-growing dm-mx-grow', className)} style={bare ? undefined : { padding: 16 }}>
      <div ref={inner} className="dm-grow">
      {children && <div className="dm-msg">{children}</div>}
      <div className="dm-fbx-bar">
        <Tip label="Good answer"><button type="button" className={cx('dm-ib dm-fbx-up dm-mx-press', rate === 'up' && 'dm-on')} aria-label="Good answer" aria-pressed={rate === 'up'} onClick={up}><Icon name="up-thumb" /></button></Tip>
        <Tip label="Bad answer"><button type="button" className={cx('dm-ib dm-fbx-dn dm-mx-press', rate === 'down' && 'dm-on')} aria-label="Bad answer" aria-pressed={rate === 'down'} onClick={down}><Icon name="down-thumb" /></button></Tip>
        <Swap className="dm-fbx-st dm-muted">{status}</Swap>
      </div>
      <Fold open={open} className="dm-fbx-box">
        <div ref={sheet} className="dm-fbx-in dm-panel">
          <div className="dm-fbx-q">{question}</div>
          {reasons.length > 0 && (
            <div className="dm-fbx-ch">
              {reasons.map(r => {
                const on = picked.includes(r);
                return <button key={r} type="button" className={cx('dm-chip dm-sm', on && 'dm-on')} aria-pressed={on} onClick={() => setPicked(on ? picked.filter(x => x !== r) : [...picked, r])}>{r}</button>;
              })}
            </div>
          )}
          <textarea ref={box} className="dm-fbx-ta" rows={2} placeholder={placeholder} value={comment} onChange={e => setComment(e.target.value)} />
          <div className="dm-fbx-f">
            <span className="dm-muted dm-fbx-n">{note}</span>
            <button type="button" className="dm-pill dm-ghost dm-sm dm-fbx-x dm-mx-press" onClick={() => { setOpen(false); setRate(null); }}>Cancel</button>
            <button ref={go} type="button" className="dm-pill dm-primary dm-sm dm-fbx-go" disabled={!(picked.length || comment.trim())} aria-busy={sending} onClick={send}>{sending ? <Spin /> : 'Send'}</button>
          </div>
        </div>
      </Fold>
      {sent && <div className="dm-fbx-thx dm-enter" role="status"><Icon name="ok" /><span>{thanks(sent)}</span></div>}
      </div>
    </div>
  );
}
