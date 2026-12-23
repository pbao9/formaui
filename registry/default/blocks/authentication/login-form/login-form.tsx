"use client"

import * as React from "react"
import { cn } from "cn"
import { CircleAlert } from "lucide-react"

import { Button } from "@/components/forma-ui/button"
import { Checkbox } from "@/components/forma-ui/checkbox"
import { Input } from "@/components/forma-ui/input"
import { Label } from "@/components/forma-ui/label"

export type LoginValues = {
  email: string
  password: string
  remember: boolean
}

export type LoginProvider = {
  id: string
  label: string
  icon?: React.ReactNode
}

export type LoginFormProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onSubmit" | "title"
> & {
  title?: React.ReactNode
  description?: React.ReactNode
  brand?: React.ReactNode
  aside?: React.ReactNode
  providers?: LoginProvider[]
  onProvider?: (id: string) => Promise<void> | void
  onSubmit: (values: LoginValues) => Promise<{ error: string } | void> | { error: string } | void
  forgotPasswordHref?: string
  footer?: React.ReactNode
  linkComponent?: React.ElementType
}

type Errors = Partial<Record<"email" | "password" | "form", string>>

const linkClass =
  "rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

const failure = "Sign in didn’t go through. Check your connection and try again."

function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="mt-1.5 text-sm text-red-700 dark:text-red-300">
      {children}
    </p>
  )
}

export function LoginForm({
  title = "Sign in",
  description,
  brand,
  aside,
  providers = [],
  onProvider,
  onSubmit,
  forgotPasswordHref,
  footer,
  linkComponent: Link = "a",
  className,
  ...props
}: LoginFormProps) {
  const [errors, setErrors] = React.useState<Errors>({})
  const [pending, setPending] = React.useState<string | null>(null)
  const id = React.useId()

  const run = async (name: string, task: () => ReturnType<LoginFormProps["onSubmit"]>) => {
    if (pending) return
    setErrors({})
    setPending(name)
    try {
      const result = await task()
      if (result?.error) setErrors({ form: result.error })
    } catch {
      setErrors({ form: failure })
    } finally {
      setPending(null)
    }
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const email = form.elements.namedItem("email") as HTMLInputElement
    const password = form.elements.namedItem("password") as HTMLInputElement
    const next: Errors = {}
    if (!email.value.trim()) next.email = "Enter your email address."
    else if (!email.validity.valid) next.email = "Enter an address like name@example.com."
    if (!password.value) next.password = "Enter your password."

    if (next.email || next.password) {
      setErrors(next)
      ;(next.email ? email : password).focus()
      return
    }
    run("form", () =>
      onSubmit({
        email: email.value.trim(),
        password: password.value,
        remember: new FormData(form).has("remember"),
      })
    )
  }

  return (
    <div
      data-slot="login-form"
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
          <h1 className="mt-6 text-3xl font-semibold tracking-tight">{title}</h1>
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

          <form noValidate onSubmit={submit} className="mt-6 space-y-5">
            <div>
              <Label htmlFor={`${id}-email`}>Email</Label>
              <Input
                id={`${id}-email`}
                name="email"
                type="email"
                required
                autoComplete="username"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                onChange={() => setErrors(({ password }) => ({ password }))}
                className="mt-1.5"
              />
              <FieldError id={`${id}-email-error`}>{errors.email}</FieldError>
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor={`${id}-password`}>Password</Label>
                {forgotPasswordHref && (
                  <Link href={forgotPasswordHref} className={cn(linkClass, "text-sm")}>
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input
                id={`${id}-password`}
                name="password"
                type="password"
                required
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? `${id}-password-error` : undefined}
                onChange={() => setErrors(({ email }) => ({ email }))}
                className="mt-1.5"
              />
              <FieldError id={`${id}-password-error`}>{errors.password}</FieldError>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox id={`${id}-remember`} name="remember" />
              <Label htmlFor={`${id}-remember`} className="cursor-pointer font-normal">
                Keep me signed in on this device
              </Label>
            </div>
            <Button
              type="submit"
              loading={pending === "form"}
              disabled={pending !== null && pending !== "form"}
              className="w-full"
            >
              Sign in
            </Button>
          </form>

          {providers.length > 0 && onProvider && (
            <>
              <p className="my-5 flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
                or
              </p>
              <ul className="grid gap-2">
                {providers.map((provider) => (
                  <li key={provider.id}>
                    <Button
                      variant="outline"
                      loading={pending === provider.id}
                      disabled={pending !== null && pending !== provider.id}
                      onClick={() => run(provider.id, () => onProvider(provider.id))}
                      className="w-full"
                    >
                      {provider.icon}
                      {provider.label}
                    </Button>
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
