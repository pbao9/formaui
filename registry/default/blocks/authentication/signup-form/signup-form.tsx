"use client"

import * as React from "react"
import { cn } from "cn"
import { Check, CircleAlert, Eye, EyeOff, LoaderCircle } from "lucide-react"

export type SignupValues = {
  name: string
  email: string
  password: string
  acceptedTerms: boolean
}

export type SignupProvider = {
  id: string
  label: string
  icon?: React.ReactNode
}

export type SignupFormProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onSubmit" | "title"
> & {
  title?: React.ReactNode
  description?: React.ReactNode
  brand?: React.ReactNode
  aside?: React.ReactNode
  providers?: SignupProvider[]
  onProvider?: (id: string) => Promise<void> | void
  onSubmit: (
    values: SignupValues
  ) => Promise<{ error: string } | void> | { error: string } | void
  submitLabel?: string
  minPasswordLength?: number
  termsHref?: string
  privacyHref?: string
  footer?: React.ReactNode
  linkComponent?: React.ElementType
}

type FieldErrors = Partial<Record<"name" | "email" | "password" | "terms" | "form", string>>

const linkClass =
  "rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base text-card-foreground outline-none transition-colors placeholder:text-muted-foreground hover:border-foreground/35 focus:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-600 dark:aria-invalid:border-red-400 sm:text-sm"

const buttonBaseClass =
  "relative inline-flex h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,scale,filter] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

const failureMessage = "Registration could not be completed. Check your connection and try again."

function evaluatePassword(password: string, minLength: number) {
  const hasLength = password.length >= minLength
  const hasCase = /[a-z]/.test(password) && /[A-Z]/.test(password)
  const hasNumber = /\d/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)

  let score = 0
  if (hasLength) score += 1
  if (hasCase) score += 1
  if (hasNumber) score += 1
  if (hasSymbol || password.length >= minLength + 4) score += 1

  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"] as const
  const toneClasses = [
    "bg-border",
    "bg-red-500",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-emerald-600",
  ] as const

  return {
    score,
    label: password.length === 0 ? "" : labels[score],
    toneClass: toneClasses[score],
    checks: [
      { id: "length", label: `${minLength}+ characters`, met: hasLength },
      { id: "case", label: "Upper & lowercase", met: hasCase },
      { id: "number", label: "Number", met: hasNumber },
      { id: "symbol", label: "Symbol", met: hasSymbol },
    ],
  }
}

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="mt-1.5 text-sm text-red-700 dark:text-red-300">
      {children}
    </p>
  )
}

export function SignupForm({
  title = "Create an account",
  description,
  brand,
  aside,
  providers = [],
  onProvider,
  onSubmit,
  submitLabel = "Create account",
  minPasswordLength = 8,
  termsHref,
  privacyHref,
  footer,
  linkComponent: Link = "a",
  className,
  ...props
}: SignupFormProps) {
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [acceptedTerms, setAcceptedTerms] = React.useState(false)
  const [revealed, setRevealed] = React.useState(false)
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [pending, setPending] = React.useState<string | null>(null)

  const id = React.useId()
  const nameRef = React.useRef<HTMLInputElement>(null)
  const emailRef = React.useRef<HTMLInputElement>(null)
  const passwordRef = React.useRef<HTMLInputElement>(null)
  const termsRef = React.useRef<HTMLInputElement>(null)

  const strength = React.useMemo(
    () => evaluatePassword(password, minPasswordLength),
    [password, minPasswordLength]
  )

  const clearFieldError = (field: keyof FieldErrors) => {
    setErrors((current) => {
      if (!current[field] && !current.form) return current
      const next = { ...current }
      delete next[field]
      delete next.form
      return next
    })
  }

  const run = async (key: string, task: () => ReturnType<SignupFormProps["onSubmit"]>) => {
    if (pending) return
    setErrors({})
    setPending(key)
    try {
      const result = await task()
      if (result?.error) setErrors({ form: result.error })
    } catch {
      setErrors({ form: failureMessage })
    } finally {
      setPending(null)
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const next: FieldErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) next.name = "Enter your full name."
    if (!trimmedEmail) next.email = "Enter your email address."
    else if (!emailRef.current?.validity.valid) {
      next.email = "Enter an address like name@example.com."
    }
    if (!password) next.password = "Create a password."
    else if (password.length < minPasswordLength) {
      next.password = `Use at least ${minPasswordLength} characters.`
    }
    if (!acceptedTerms) next.terms = "Accept the terms to continue."

    if (next.name || next.email || next.password || next.terms) {
      setErrors(next)
      if (next.name) nameRef.current?.focus()
      else if (next.email) emailRef.current?.focus()
      else if (next.password) passwordRef.current?.focus()
      else if (next.terms) termsRef.current?.focus()
      return
    }

    run("form", () =>
      onSubmit({
        name: trimmedName,
        email: trimmedEmail,
        password,
        acceptedTerms,
      })
    )
  }

  return (
    <div
      data-slot="signup-form"
      className={cn(
        "@container w-full overflow-hidden rounded-3xl border bg-card text-card-foreground",
        aside ? "max-w-4xl" : "max-w-md",
        className
      )}
      {...props}
    >
      <div className={cn("grid", aside && "@3xl:grid-cols-2")}>
        <div className="p-6 @sm:p-10">
          {brand}
          <h1 className={cn("text-3xl font-semibold tracking-tight", brand && "mt-6")}>{title}</h1>
          {description && <p className="mt-2 text-pretty text-muted-foreground">{description}</p>}

          {errors.form && (
            <p
              role="alert"
              className="mt-6 flex gap-2.5 rounded-lg bg-red-600/10 p-3 text-sm leading-5 text-red-800 dark:bg-red-400/12 dark:text-red-200"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              {errors.form}
            </p>
          )}

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor={`${id}-name`} className="block text-sm font-medium">
                Full name
              </label>
              <input
                ref={nameRef}
                id={`${id}-name`}
                name="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Alex Rivera"
                value={name}
                disabled={pending !== null}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${id}-name-error` : undefined}
                onChange={(event) => {
                  setName(event.target.value)
                  clearFieldError("name")
                }}
                className={cn(inputClass, "mt-1.5")}
              />
              <FieldError id={`${id}-name-error`}>{errors.name}</FieldError>
            </div>

            <div>
              <label htmlFor={`${id}-email`} className="block text-sm font-medium">
                Email
              </label>
              <input
                ref={emailRef}
                id={`${id}-email`}
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="alex@company.com"
                value={email}
                disabled={pending !== null}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                onChange={(event) => {
                  setEmail(event.target.value)
                  clearFieldError("email")
                }}
                className={cn(inputClass, "mt-1.5")}
              />
              <FieldError id={`${id}-email-error`}>{errors.email}</FieldError>
            </div>

            <div>
              <label htmlFor={`${id}-password`} className="block text-sm font-medium">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  ref={passwordRef}
                  id={`${id}-password`}
                  name="password"
                  type={revealed ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  disabled={pending !== null}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? `${id}-password-error ${id}-strength` : `${id}-strength`
                  }
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearFieldError("password")
                  }}
                  className={cn(inputClass, "pr-11")}
                />
                <button
                  type="button"
                  aria-label={revealed ? "Hide password" : "Show password"}
                  aria-pressed={revealed}
                  disabled={pending !== null}
                  onClick={() => setRevealed((current) => !current)}
                  className="absolute top-1.5 right-1.5 grid size-8 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
                >
                  {revealed ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <FieldError id={`${id}-password-error`}>{errors.password}</FieldError>

              <div id={`${id}-strength`} className="mt-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="grid flex-1 grid-cols-4 gap-1.5" aria-hidden>
                    {[1, 2, 3, 4].map((segment) => (
                      <span
                        key={segment}
                        className={cn(
                          "h-1.5 rounded-full transition-colors duration-200",
                          password.length > 0 && strength.score >= segment
                            ? strength.toneClass
                            : "bg-muted"
                        )}
                      />
                    ))}
                  </div>
                  <span className="min-w-14 text-right text-xs font-medium text-muted-foreground">
                    {strength.label || "Strength"}
                  </span>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {strength.checks.map((item) => (
                    <li
                      key={item.id}
                      className={cn(
                        "flex items-center gap-1.5 transition-colors",
                        item.met && "text-foreground"
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-3.5 shrink-0 place-items-center rounded-full border transition-colors",
                          item.met
                            ? "border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500"
                            : "border-muted-foreground/40"
                        )}
                      >
                        {item.met && <Check className="size-2.5 stroke-[3]" />}
                      </span>
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="flex items-start gap-2.5">
                <input
                  ref={termsRef}
                  id={`${id}-terms`}
                  name="acceptedTerms"
                  type="checkbox"
                  checked={acceptedTerms}
                  disabled={pending !== null}
                  aria-invalid={Boolean(errors.terms)}
                  aria-describedby={errors.terms ? `${id}-terms-error` : undefined}
                  onChange={(event) => {
                    setAcceptedTerms(event.target.checked)
                    clearFieldError("terms")
                  }}
                  className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
                />
                <label
                  htmlFor={`${id}-terms`}
                  className="cursor-pointer text-sm leading-5 text-muted-foreground"
                >
                  I agree to the{" "}
                  {termsHref ? (
                    <Link href={termsHref} className={linkClass}>
                      Terms of Service
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">Terms of Service</span>
                  )}{" "}
                  and{" "}
                  {privacyHref ? (
                    <Link href={privacyHref} className={linkClass}>
                      Privacy Policy
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">Privacy Policy</span>
                  )}
                  .
                </label>
              </div>
              <FieldError id={`${id}-terms-error`}>{errors.terms}</FieldError>
            </div>

            <button
              type="submit"
              aria-busy={pending === "form" || undefined}
              disabled={pending !== null}
              className={cn(
                buttonBaseClass,
                "bg-primary text-primary-foreground hover:bg-primary/90"
              )}
            >
              {pending === "form" && (
                <span className="absolute inset-0 grid place-items-center">
                  <LoaderCircle className="animate-spin" aria-hidden />
                </span>
              )}
              <span className={cn("inline-flex items-center gap-2", pending === "form" && "opacity-0")}>
                {submitLabel}
              </span>
            </button>
          </form>

          {providers.length > 0 && onProvider && (
            <>
              <p className="my-5 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                or continue with
              </p>
              <ul className="grid gap-2">
                {providers.map((provider) => (
                  <li key={provider.id}>
                    <button
                      type="button"
                      aria-busy={pending === provider.id || undefined}
                      disabled={pending !== null}
                      onClick={() => run(provider.id, () => onProvider(provider.id))}
                      className={cn(
                        buttonBaseClass,
                        "border border-input bg-card text-card-foreground hover:bg-accent"
                      )}
                    >
                      {pending === provider.id && (
                        <span className="absolute inset-0 grid place-items-center">
                          <LoaderCircle className="animate-spin" aria-hidden />
                        </span>
                      )}
                      <span
                        className={cn(
                          "inline-flex items-center gap-2",
                          pending === provider.id && "opacity-0"
                        )}
                      >
                        {provider.icon}
                        {provider.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {footer && <div className="mt-6 text-sm text-muted-foreground">{footer}</div>}
        </div>
        {aside && <div className="relative hidden @3xl:block">{aside}</div>}
      </div>
    </div>
  )
}
