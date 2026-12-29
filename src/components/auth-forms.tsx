"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { loginAction, registerAction } from "@/app/actions/auth";
import type { AuthField, AuthFormState } from "@/libs/auth-schema";
import { authHref } from "@/libs/paths";

const initialState: AuthFormState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <AuthForm
      title="Login"
      description="Use o e-mail e a senha da sua conta."
      action={action}
      pending={pending}
      state={state}
      next={next}
      submitLabel="Entrar"
      footer={
        <p className="text-sm">
          Não tem conta?{" "}
          <Link href={authHref("/cadastro", next)} className="link link-hover">
            Cadastre-se
          </Link>
        </p>
      }
    >
      <AuthField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        value={state.values?.email}
        errors={state.errors?.email}
      />
      <AuthField
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        value={state.values?.password}
        errors={state.errors?.password}
      />
    </AuthForm>
  );
}

export function RegisterForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(registerAction, initialState);

  return (
    <AuthForm
      title="Cadastro"
      description="O nome aparece nos posts e nas respostas."
      action={action}
      pending={pending}
      state={state}
      next={next}
      submitLabel="Cadastrar"
      footer={
        <p className="text-sm">
          Já tem conta?{" "}
          <Link href={authHref("/login", next)} className="link link-hover">
            Entrar
          </Link>
        </p>
      }
    >
      <AuthField
        label="Nome"
        name="name"
        type="text"
        autoComplete="name"
        value={state.values?.name}
        errors={state.errors?.name}
      />
      <AuthField
        label="E-mail"
        name="email"
        type="email"
        autoComplete="email"
        value={state.values?.email}
        errors={state.errors?.email}
      />
      <AuthField
        label="Senha"
        name="password"
        type="password"
        autoComplete="new-password"
        value={state.values?.password}
        errors={state.errors?.password}
      />
    </AuthForm>
  );
}

function AuthForm({
  title,
  description,
  action,
  pending,
  state,
  next,
  submitLabel,
  footer,
  children,
}: {
  title: string;
  description: string;
  action: (formData: FormData) => void;
  pending: boolean;
  state: AuthFormState;
  next: string;
  submitLabel: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <form
      action={action}
      noValidate
      aria-busy={pending}
      className="card mx-auto w-full max-w-md bg-base-200"
    >
      <div className="card-body">
        <h1 className="card-title text-2xl">{title}</h1>
        <p className="text-sm text-base-content/70">{description}</p>
        {state.message ? (
          <div role="alert" className="alert alert-error">
            <span>{state.message}</span>
          </div>
        ) : null}
        <input type="hidden" name="next" value={next} />
        <fieldset className="fieldset">{children}</fieldset>
        <button type="submit" className="btn btn-primary w-full" disabled={pending}>
          {pending ? (
            <span className="loading loading-spinner" aria-hidden="true" />
          ) : null}
          {submitLabel}
        </button>
        {footer}
      </div>
    </form>
  );
}

function AuthField({
  label,
  name,
  type,
  autoComplete,
  value,
  errors,
}: {
  label: string;
  name: AuthField;
  type: "text" | "email" | "password";
  autoComplete: string;
  value?: string;
  errors?: string[];
}) {
  const errorId = `${name}-error`;
  const invalid = Boolean(errors && errors.length > 0);

  return (
    <div className="flex flex-col">
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <input
        key={`${name}:${value ?? ""}`}
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={value}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className={invalid ? "input input-error w-full" : "input w-full"}
      />
      {invalid ? (
        <div id={errorId}>
          {errors?.map((message) => (
            <p key={message} className="text-sm text-error">
              {message}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}
