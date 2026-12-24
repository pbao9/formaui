"use client"

import * as React from "react"
import { cn } from "cn"
import {
  Captions,
  CaptionsOff,
  LoaderCircle,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export type VideoPlayerVariant = "default" | "glass" | "minimal"

export type VideoPlayerCaptions = {
  src: string
  label: string
  srcLang: string
}

export type VideoPlayerProps = Omit<React.ComponentProps<"video">, "controls" | "title"> & {
  title: string
  variant?: VideoPlayerVariant
  captions?: VideoPlayerCaptions
  videoClassName?: string
}

const initialState = {
  playing: false,
  waiting: false,
  failed: false,
  time: 0,
  duration: 0,
  buffered: 0,
  volume: 1,
  muted: false,
  rate: 1,
}

type VideoState = typeof initialState

const events = [
  "play",
  "pause",
  "ended",
  "timeupdate",
  "seeking",
  "seeked",
  "durationchange",
  "loadedmetadata",
  "progress",
  "volumechange",
  "ratechange",
  "waiting",
  "playing",
  "canplay",
  "error",
  "emptied",
]

const rates = [1, 1.25, 1.5, 2, 0.5, 0.75]

const readVideo = (video: HTMLVideoElement): VideoState => {
  let buffered = 0
  for (let index = 0; index < video.buffered.length; index++) {
    if (video.buffered.start(index) <= video.currentTime) buffered = video.buffered.end(index)
  }
  return {
    playing: !video.paused && !video.ended,
    waiting: !video.paused && !video.ended && video.readyState < 3,
    failed: video.error !== null || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE,
    time: video.currentTime,
    duration: Number.isFinite(video.duration) ? video.duration : 0,
    buffered,
    volume: video.volume,
    muted: video.muted,
    rate: video.playbackRate,
  }
}

const formatTime = (seconds: number) => {
  const total = Math.floor(seconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const rest = String(total % 60).padStart(2, "0")
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${rest}` : `${minutes}:${rest}`
}

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max)

const seekVideo = (video: HTMLVideoElement, time: number) => {
  if (Number.isFinite(video.duration)) video.currentTime = clamp(time, video.duration)
}

const setVideoVolume = (video: HTMLVideoElement, volume: number) => {
  video.volume = clamp(volume, 1)
  video.muted = video.volume === 0
}

const subscribeToFullscreen = (notify: () => void) => {
  document.addEventListener("fullscreenchange", notify)
  return () => document.removeEventListener("fullscreenchange", notify)
}

const subscribeToNothing = () => () => {}

const burst = Array.from({ length: 8 }, (_, index) => {
  const angle = (index / 8) * Math.PI * 2
  const distance = index % 2 ? 62 : 50
  return {
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance),
    size: index % 2 ? 8 : 12,
  }
})

function BubbleBurst() {
  return burst.map(({ x, y, size }) => (
    <motion.span
      key={`${x},${y}`}
      aria-hidden
      className="pointer-events-none absolute top-1/2 left-1/2 rounded-full border border-white/70 bg-white/40"
      style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
      initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
      animate={{ x, y, scale: [0.4, 1, 1.3], opacity: [1, 1, 0] }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    />
  ))
}

function PlayIcon({ playing, className }: { playing: boolean; className?: string }) {
  const Icon = playing ? Pause : Play
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={playing ? "pause" : "play"}
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.4 }}
        transition={{ duration: 0.16 }}
      >
        <Icon aria-hidden className={cn("fill-current", className, !playing && "translate-x-px")} />
      </motion.span>
    </AnimatePresence>
  )
}

function ControlButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={cn(
        "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-[background-color,scale] hover:bg-current/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current active:scale-90 motion-reduce:transition-none [&_svg]:size-4.5",
        className
      )}
      {...props}
    />
  )
}

function SeekBar({
  state,
  onSeek,
  className,
}: {
  state: VideoState
  onSeek: (time: number) => void
  className?: string
}) {
  const [hover, setHover] = React.useState<number | null>(null)
  const { time, duration, buffered } = state
  const percent = (value: number) => (duration ? `${clamp(value / duration, 1) * 100}%` : "0%")

  return (
    <div
      className={cn("group/seek relative flex h-5 min-w-0 flex-1 items-center", className)}
      onPointerMove={(event) => {
        const { left, width } = event.currentTarget.getBoundingClientRect()
        setHover(clamp((event.clientX - left) / width, 1) * duration)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div className="relative h-1 w-full overflow-hidden rounded-full bg-current/25 transition-[height] group-hover/seek:h-1.5 motion-reduce:transition-none">
        <div className="absolute inset-y-0 left-0 bg-current/30" style={{ width: percent(buffered) }} />
        <div className="absolute inset-y-0 left-0 bg-current" style={{ width: percent(time) }} />
      </div>
      <span
        aria-hidden
        className="pointer-events-none absolute size-3.5 -translate-x-1/2 scale-0 rounded-full bg-current shadow transition-[scale] group-hover/seek:scale-100 group-has-[:focus-visible]/seek:scale-100 motion-reduce:transition-none"
        style={{ left: percent(time) }}
      />
      {hover !== null && duration > 0 && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-full mb-1.5 -translate-x-1/2 rounded-full bg-black/80 px-2 py-0.5 text-xs font-medium text-white tabular-nums"
          style={{ left: `clamp(1.25rem, ${percent(hover)}, 100% - 1.25rem)` }}
        >
          {formatTime(hover)}
        </span>
      )}
      <input
        type="range"
        aria-label="Seek"
        aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
        min={0}
        max={duration || 1}
        step="any"
        value={time}
        disabled={!duration}
        onChange={(event) => onSeek(event.currentTarget.valueAsNumber)}
        className="absolute inset-0 size-full cursor-pointer touch-none opacity-0 disabled:cursor-default"
      />
    </div>
  )
}

export function VideoPlayer({
  title,
  variant = "default",
  captions,
  className,
  videoClassName,
  children,
  onClick,
  playsInline = true,
  preload = "metadata",
  ...props
}: VideoPlayerProps) {
  const container = React.useRef<HTMLDivElement>(null)
  const video = React.useRef<HTMLVideoElement>(null)
  const idleTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const [state, setState] = React.useState(initialState)
  const [awake, setAwake] = React.useState(false)
  const [toggles, setToggles] = React.useState(0)
  const [captionsOn, setCaptionsOn] = React.useState(true)
  const [cue, setCue] = React.useState("")
  const reduced = useReducedMotion()
  const fullscreen = React.useSyncExternalStore(
    subscribeToFullscreen,
    () => container.current !== null && document.fullscreenElement === container.current,
    () => false
  )
  const canPip = React.useSyncExternalStore(
    subscribeToNothing,
    () => document.pictureInPictureEnabled === true,
    () => false
  )

  const minimal = variant === "minimal"
  const glass = variant === "glass"
  const idle = state.playing && !awake
  const captionsSrc = captions?.src

  React.useEffect(() => {
    const element = video.current
    if (!element) return
    const sync = () => setState(readVideo(element))
    sync()
    for (const name of events) element.addEventListener(name, sync, true)
    return () => {
      for (const name of events) element.removeEventListener(name, sync, true)
    }
  }, [])

  React.useEffect(() => {
    const track = video.current?.querySelector<HTMLTrackElement>("track[data-captions]")?.track
    if (!track) return
    track.mode = "hidden"
    const readCue = () =>
      setCue(
        Array.from(track.activeCues ?? [])
          .map((active) => (active as VTTCue).getCueAsHTML().textContent)
          .join("\n")
      )
    track.addEventListener("cuechange", readCue)
    return () => track.removeEventListener("cuechange", readCue)
  }, [captionsSrc])

  React.useEffect(() => () => clearTimeout(idleTimer.current), [])

  const wake = () => {
    setAwake(true)
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => setAwake(false), 2500)
  }

  const toggle = () => {
    const element = video.current
    if (!element) return
    setToggles((count) => count + 1)
    if (element.paused || element.ended) element.play().catch(() => {})
    else element.pause()
  }
  const toggleMute = () => {
    const element = video.current
    if (!element) return
    if (element.muted || element.volume === 0) {
      element.muted = false
      if (element.volume === 0) element.volume = 0.5
    } else {
      element.muted = true
    }
  }
  const cycleRate = () => {
    const element = video.current
    if (!element) return
    element.playbackRate = rates[(rates.indexOf(element.playbackRate) + 1) % rates.length]
  }
  const togglePip = () => {
    const element = video.current
    if (!element) return
    const request =
      document.pictureInPictureElement === element
        ? document.exitPictureInPicture()
        : element.requestPictureInPicture()
    request.catch(() => {})
  }
  const toggleFullscreen = () => {
    const element = video.current
    if (!element) return
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else if (container.current?.requestFullscreen) {
      container.current.requestFullscreen().catch(() => {})
    } else {
      ;(element as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
    }
  }
  const toggleCaptions = () => setCaptionsOn((on) => !on)

  const onKeyDown = (event: React.KeyboardEvent) => {
    const element = video.current
    if (!element || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
    const onButton = (event.target as Element).closest("button") !== null
    const onVolume = (event.target as Element).closest("[data-volume]") !== null
    const key = event.key.toLowerCase()
    wake()
    if (key === " " && onButton) return
    if (key.startsWith("arrow") && onVolume) return

    const actions: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      m: toggleMute,
      f: toggleFullscreen,
      arrowleft: () => seekVideo(element, element.currentTime - 5),
      arrowright: () => seekVideo(element, element.currentTime + 5),
      arrowup: () => setVideoVolume(element, element.volume + 0.1),
      arrowdown: () => setVideoVolume(element, element.volume - 0.1),
      ...(captions && { c: toggleCaptions }),
    }
    if (!actions[key]) return
    event.preventDefault()
    actions[key]()
  }

  const playLabel = state.playing ? "Pause" : "Play"
  const silent = state.muted || state.volume === 0
  const VolumeIcon = silent ? VolumeX : state.volume < 0.5 ? Volume1 : Volume2
  const CaptionsIcon = captionsOn ? Captions : CaptionsOff
  const FullscreenIcon = fullscreen ? Minimize : Maximize
  const hideWhenIdle = cn(
    "transition-opacity duration-300",
    idle &&
      "pointer-events-none opacity-0 group-has-[:focus-visible]/player:pointer-events-auto group-has-[:focus-visible]/player:opacity-100"
  )
  const seekBar = (
    <SeekBar
      state={state}
      onSeek={(time) => {
        if (video.current) seekVideo(video.current, time)
      }}
    />
  )

  return (
    <div
      ref={container}
      role="group"
      aria-label={title}
      data-slot="video-player"
      data-variant={variant}
      onKeyDown={onKeyDown}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch") wake()
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setAwake(false)
      }}
      className={cn(
        "group/player @container relative isolate aspect-video w-full overflow-hidden bg-black text-white",
        fullscreen ? "rounded-none" : "rounded-3xl",
        idle && "cursor-none",
        className
      )}
    >
      <video
        ref={video}
        tabIndex={-1}
        aria-label={title}
        playsInline={playsInline}
        preload={preload}
        {...props}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          const touch = (event.nativeEvent as PointerEvent).pointerType === "touch"
          if (!touch || !idle) toggle()
          wake()
        }}
        className={cn("size-full object-contain outline-none", videoClassName)}
      >
        {children}
        {captions && (
          <track
            key={captions.src}
            data-captions
            kind="captions"
            src={captions.src}
            srcLang={captions.srcLang}
            label={captions.label}
          />
        )}
      </video>

      {state.failed ? (
        <p role="alert" className="absolute inset-0 grid place-items-center bg-black/80 p-6 text-center text-sm">
          This video can’t be played.
        </p>
      ) : (
        <>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="relative grid place-items-center">
              {toggles > 0 && !reduced && <BubbleBurst key={toggles} />}
              <button
                type="button"
                aria-label={playLabel}
                tabIndex={minimal ? 0 : -1}
                onClick={toggle}
                className={cn(
                  "grid size-16 cursor-pointer place-items-center rounded-full transition-[opacity,scale] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-90 motion-reduce:transition-none",
                  glass ? "glass text-foreground" : "bg-white text-black shadow-lg",
                  state.waiting || (state.playing && (!minimal || idle))
                    ? "pointer-events-none scale-75 opacity-0"
                    : "pointer-events-auto",
                  minimal &&
                    !state.waiting &&
                    "focus-visible:pointer-events-auto focus-visible:scale-100 focus-visible:opacity-100"
                )}
              >
                <PlayIcon playing={state.playing} className="size-6" />
              </button>
              {state.waiting && (
                <LoaderCircle
                  aria-label="Loading"
                  className="absolute size-10 animate-spin motion-reduce:animate-none"
                />
              )}
            </div>
          </div>

          {!minimal && (
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/60 to-transparent px-5 pt-4 pb-10 text-sm font-medium",
                hideWhenIdle,
                "group-has-[:focus-visible]/player:pointer-events-none"
              )}
            >
              <p className="truncate">{title}</p>
            </div>
          )}

          {captions && captionsOn && cue && (
            <p
              className={cn(
                "pointer-events-none absolute inset-x-4 text-center transition-[bottom] duration-300 motion-reduce:transition-none",
                idle ? "bottom-5" : minimal ? "bottom-10" : glass ? "bottom-20" : "bottom-24"
              )}
            >
              <span className="inline-block rounded-xl bg-black/75 px-3 py-1.5 text-sm leading-5 whitespace-pre-line @2xl:text-base">
                {cue}
              </span>
            </p>
          )}

          {minimal ? (
            <div onClick={wake} className={cn("absolute inset-x-4 bottom-2 flex", hideWhenIdle)}>
              {seekBar}
            </div>
          ) : (
            <div
              onClick={wake}
              className={cn(
                "absolute flex items-center",
                glass
                  ? "glass inset-x-3 bottom-3 gap-1 rounded-full px-2 py-1.5 text-foreground"
                  : "inset-x-0 bottom-0 flex-wrap gap-x-1 bg-linear-to-t from-black/80 to-transparent px-4 pt-12 pb-3",
                hideWhenIdle
              )}
            >
              {!glass && <div className="flex w-full px-1">{seekBar}</div>}
              <ControlButton aria-label={playLabel} onClick={toggle}>
                <PlayIcon playing={state.playing} />
              </ControlButton>
              <div className="group/volume flex items-center">
                <ControlButton aria-label={silent ? "Unmute" : "Mute"} onClick={toggleMute}>
                  <VolumeIcon aria-hidden />
                </ControlButton>
                <input
                  data-volume
                  type="range"
                  aria-label="Volume"
                  aria-valuetext={`${Math.round((silent ? 0 : state.volume) * 100)}%`}
                  min={0}
                  max={1}
                  step={0.05}
                  value={silent ? 0 : state.volume}
                  onChange={(event) => {
                    if (video.current) setVideoVolume(video.current, event.currentTarget.valueAsNumber)
                  }}
                  className="hidden h-1 w-0 cursor-pointer accent-current opacity-0 transition-[width,opacity] duration-200 group-hover/volume:w-18 group-hover/volume:opacity-100 focus-visible:w-18 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current motion-reduce:transition-none @md:block"
                />
              </div>
              <span className="px-1.5 text-xs font-medium whitespace-nowrap tabular-nums">
                {formatTime(state.time)}
                <span className={cn("opacity-70", glass && "hidden @lg:inline")}>
                  {" / "}
                  {formatTime(state.duration)}
                </span>
              </span>
              {glass ? <div className="mx-2 flex min-w-0 flex-1">{seekBar}</div> : <span className="flex-1" />}
              <ControlButton
                aria-label={`Playback speed ${state.rate}x`}
                onClick={cycleRate}
                className={cn("w-auto min-w-9 px-1.5 text-xs font-semibold tabular-nums", glass && "hidden @md:grid")}
              >
                {state.rate}x
              </ControlButton>
              {captions && (
                <ControlButton aria-label="Captions" aria-pressed={captionsOn} onClick={toggleCaptions}>
                  <CaptionsIcon aria-hidden />
                </ControlButton>
              )}
              {canPip && (
                <ControlButton
                  aria-label="Picture in picture"
                  onClick={togglePip}
                  className="hidden @md:grid"
                >
                  <PictureInPicture2 aria-hidden />
                </ControlButton>
              )}
              <ControlButton
                aria-label={fullscreen ? "Exit full screen" : "Full screen"}
                onClick={toggleFullscreen}
              >
                <FullscreenIcon aria-hidden />
              </ControlButton>
            </div>
          )}
        </>
      )}
    </div>
  )
}
