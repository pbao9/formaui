"use client"

import * as React from "react"
import { cn } from "cn"
import { Bookmark, Ellipsis, Heart, MessageCircle, Repeat2, Send } from "lucide-react"

import { Avatar } from "@/components/forma-ui/avatar"

export type CommentAuthor = { name: string; avatar?: string }

export type ThreadComment = {
  id: string
  author: CommentAuthor
  body: string
  time: string
  translation?: string
  badge?: string
  likedBy?: CommentAuthor
  likes?: number
  reposts?: number
  shares?: number
  liked?: boolean
  reposted?: boolean
  saved?: boolean
  replies?: ThreadComment[]
}

export type CommentAction = "like" | "repost" | "share" | "save" | "more"

export type CommentThreadProps = {
  comments: ThreadComment[]
  currentUser: CommentAuthor
  onAdd: (body: string, parentId?: string) => void
  onAction?: (id: string, action: CommentAction) => void
  placeholder?: string
  className?: string
}

const focus = "focus-visible:outline-2 focus-visible:outline-ring"

function Composer({
  user,
  label,
  autoFocus,
  onSend,
}: {
  user: CommentAuthor
  label: string
  autoFocus?: boolean
  onSend: (body: string) => void
}) {
  const [body, setBody] = React.useState("")
  const send = () => {
    if (!body.trim()) return
    onSend(body.trim())
    setBody("")
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
      className="flex items-end gap-3 rounded-[1.75rem] border bg-muted/60 p-1.5 focus-within:border-ring"
    >
      <Avatar name={user.name} src={user.avatar} />
      <textarea
        aria-label={label}
        placeholder={`${label}…`}
        rows={1}
        autoFocus={autoFocus}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return
          event.preventDefault()
          send()
        }}
        className="field-sizing-content max-h-40 min-w-0 flex-1 resize-none self-center bg-transparent py-1 text-base outline-none placeholder:text-muted-foreground sm:text-sm"
      />
      {body.trim() && (
        <button
          type="submit"
          className={cn(
            "h-10 shrink-0 cursor-pointer rounded-full bg-foreground px-4 text-sm font-semibold text-background active:scale-[0.97]",
            focus
          )}
        >
          Post
        </button>
      )}
    </form>
  )
}

function ActionButton({
  label,
  count,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & { label: string; count?: number }) {
  return (
    <button
      type="button"
      aria-label={count ? `${label}, ${count}` : label}
      className={cn(
        "flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-full px-2 text-xs tabular-nums hover:bg-accent active:scale-[0.94] [&_svg]:size-[1.15rem]",
        focus,
        className
      )}
      {...props}
    >
      {children}
      {Boolean(count) && <span aria-hidden>{count}</span>}
    </button>
  )
}

type CommentProps = Pick<CommentThreadProps, "currentUser" | "onAdd" | "onAction"> & {
  comment: ThreadComment
  size: "default" | "sm"
  line: boolean
}

function Comment({ comment, size, line, currentUser, onAdd, onAction }: CommentProps) {
  const [replying, setReplying] = React.useState(false)
  const [translated, setTranslated] = React.useState(false)
  const { id, author, likedBy } = comment

  return (
    <article className="flex gap-3">
      <div className="flex shrink-0 flex-col items-center">
        <Avatar name={author.name} src={author.avatar} size={size} />
        {line && <span aria-hidden className="mt-2 w-0.5 flex-1 rounded-full bg-border" />}
      </div>
      <div className="min-w-0 flex-1">
        <header className="flex min-h-5 items-center gap-2 text-sm">
          <span className="truncate font-semibold">{author.name}</span>
          <span className="shrink-0 text-muted-foreground">{comment.time}</span>
          {comment.badge && (
            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              {comment.badge}
            </span>
          )}
          <span className="ml-auto flex shrink-0 items-center gap-1">
            {likedBy && (
              <span role="img" aria-label={`Liked by ${likedBy.name}`} className="flex items-center">
                <Heart className="relative z-10 -mr-1.5 size-4 fill-red-500 text-red-500" />
                <Avatar name={likedBy.name} src={likedBy.avatar} size="sm" className="size-5 text-[0.5rem]" />
              </span>
            )}
            {onAction && (
              <ActionButton
                label={`More options for ${author.name}`}
                onClick={() => onAction(id, "more")}
                className="-my-2 -mr-2 text-muted-foreground"
              >
                <Ellipsis />
              </ActionButton>
            )}
          </span>
        </header>
        <p className="text-sm leading-6 break-words whitespace-pre-wrap">
          {translated ? comment.translation : comment.body}
          {comment.translation && (
            <button
              type="button"
              onClick={() => setTranslated(!translated)}
              className={cn(
                "ml-2 cursor-pointer rounded-sm text-muted-foreground hover:text-foreground",
                focus
              )}
            >
              {translated ? "See original" : "Translate"}
            </button>
          )}
        </p>
        <div className="-ml-2 flex flex-wrap items-center gap-1">
          {onAction && (
            <ActionButton
              label="Like"
              count={comment.likes}
              aria-pressed={Boolean(comment.liked)}
              onClick={() => onAction(id, "like")}
              className={cn(comment.liked && "text-red-500 [&_svg]:fill-current")}
            >
              <Heart />
            </ActionButton>
          )}
          <ActionButton
            label="Reply"
            count={comment.replies?.length}
            aria-expanded={replying}
            onClick={() => setReplying(!replying)}
          >
            <MessageCircle />
          </ActionButton>
          {onAction && (
            <>
              <ActionButton
                label="Repost"
                count={comment.reposts}
                aria-pressed={Boolean(comment.reposted)}
                onClick={() => onAction(id, "repost")}
                className={cn(comment.reposted && "text-emerald-600 dark:text-emerald-400")}
              >
                <Repeat2 />
              </ActionButton>
              <ActionButton
                label="Share"
                count={comment.shares}
                onClick={() => onAction(id, "share")}
              >
                <Send />
              </ActionButton>
              <ActionButton
                label="Save"
                aria-pressed={Boolean(comment.saved)}
                onClick={() => onAction(id, "save")}
                className={cn(comment.saved && "[&_svg]:fill-current")}
              >
                <Bookmark />
              </ActionButton>
            </>
          )}
        </div>
        {replying && (
          <div className="mt-2">
            <Composer
              autoFocus
              user={currentUser}
              label={`Reply to ${author.name}`}
              onSend={(body) => {
                onAdd(body, id)
                setReplying(false)
              }}
            />
          </div>
        )}
      </div>
    </article>
  )
}

function flatten(comments: ThreadComment[]): ThreadComment[] {
  return comments.flatMap((comment) => [comment, ...flatten(comment.replies ?? [])])
}

export function CommentThread({
  comments,
  currentUser,
  onAdd,
  onAction,
  placeholder = "Write a comment",
  className,
}: CommentThreadProps) {
  const shared = { currentUser, onAdd, onAction }

  return (
    <div data-slot="comment-thread" className={cn("w-full text-foreground", className)}>
      <Composer user={currentUser} label={placeholder} onSend={(body) => onAdd(body)} />
      <ul className="mt-3 divide-y border-t">
        {comments.map((comment) => {
          const replies = flatten(comment.replies ?? [])
          return (
            <li key={comment.id} className="py-4">
              <Comment {...shared} comment={comment} size="default" line={replies.length > 0} />
              {replies.length > 0 && (
                <ul className="pl-11">
                  {replies.map((reply, index) => (
                    <li key={reply.id} className="relative pt-3">
                      {index === 0 && (
                        <span
                          aria-hidden
                          className="absolute top-0 -left-[1.5625rem] h-7 w-5 rounded-bl-2xl border-b-2 border-l-2 border-border"
                        />
                      )}
                      <Comment
                        {...shared}
                        comment={reply}
                        size="sm"
                        line={index < replies.length - 1}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
