"use client"

import * as React from "react"

import { CommentThread, type CommentAction, type ThreadComment } from "./comment-thread"

const author = { name: "Barly Design", avatar: "/avatars/minhduc.svg" }
const reader = { name: "Quang Anh", avatar: "/avatars/baochau.svg" }
const viewer = { name: "Bạn", avatar: "/avatars/thuylinh.svg" }

const initial: ThreadComment[] = [
  {
    id: "1",
    author: reader,
    time: "18h",
    body: "Motion này làm bằng gì vậy bạn?",
    translation: "What did you use to make this motion?",
    likes: 1,
    likedBy: author,
    replies: [
      { id: "2", author, time: "18h", badge: "Author", body: "Mình dùng CSS thôi 😁 cho nhanh." },
      { id: "3", author: reader, time: "18h", body: "Mượt thật, để mình thử." },
      { id: "4", author, time: "17h", badge: "Author", body: "Cần thì mình gửi code nhé." },
    ],
  },
  {
    id: "5",
    author: { name: "Chandra Nora", avatar: "/avatars/saralind.svg" },
    time: "16h",
    body: "Lưu lại để dành cho dự án sau.",
    likes: 4,
    shares: 1,
  },
]

function mapTree(
  list: ThreadComment[],
  id: string,
  change: (comment: ThreadComment) => ThreadComment
): ThreadComment[] {
  return list.map((comment) =>
    comment.id === id
      ? change(comment)
      : { ...comment, replies: comment.replies && mapTree(comment.replies, id, change) }
  )
}

function toggle(comment: ThreadComment, action: CommentAction): ThreadComment {
  if (action === "like") {
    const likes = (comment.likes ?? 0) + (comment.liked ? -1 : 1)
    return { ...comment, liked: !comment.liked, likes }
  }
  if (action === "repost") {
    const reposts = (comment.reposts ?? 0) + (comment.reposted ? -1 : 1)
    return { ...comment, reposted: !comment.reposted, reposts }
  }
  if (action === "save") return { ...comment, saved: !comment.saved }
  if (action === "share") return { ...comment, shares: (comment.shares ?? 0) + 1 }
  return comment
}

export default function CommentThreadDemo() {
  const [comments, setComments] = React.useState(initial)

  return (
    <CommentThread
      className="max-w-xl self-start"
      comments={comments}
      currentUser={viewer}
      placeholder="Reply to Barly Design"
      onAction={(id, action) =>
        setComments((current) => mapTree(current, id, (comment) => toggle(comment, action)))
      }
      onAdd={(body, parentId) => {
        const added = { id: String(Date.now()), author: viewer, time: "now", body }
        setComments((current) =>
          parentId
            ? mapTree(current, parentId, (comment) => ({
                ...comment,
                replies: [...(comment.replies ?? []), added],
              }))
            : [added, ...current]
        )
      }}
    />
  )
}
