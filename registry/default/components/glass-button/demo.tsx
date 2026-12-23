"use client"

import * as React from "react"
import { Heart, Share } from "lucide-react"

import { GlassButton } from "./glass-button"

export default function GlassButtonDemo() {
  const [following, setFollowing] = React.useState(false)
  const [liked, setLiked] = React.useState(false)

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <GlassButton variant="prominent" onClick={() => setFollowing(!following)}>
        {following ? "Following" : "Follow"}
      </GlassButton>
      <GlassButton>
        <Share aria-hidden />
        Share
      </GlassButton>
      <GlassButton
        size="icon"
        aria-label="Like"
        aria-pressed={liked}
        onClick={() => setLiked(!liked)}
      >
        <Heart className={liked ? "fill-coral text-coral" : undefined} />
      </GlassButton>
      <GlassButton disabled>Unavailable</GlassButton>
    </div>
  )
}
