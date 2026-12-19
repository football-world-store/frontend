"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";

import { Button, Spinner } from "@/components/atoms";
import {
  FormField,
  PasswordChecklist,
  PasswordField,
} from "@/components/molecules";
import { useRegisterCustomerMutation } from "@/hooks/mutations";
import {
  registerCustomerSchema,
  type RegisterCustomerFormValues,
} from "@/lib/validations";
import { formatPhoneInput } from "@/utils";

export const RegisterCustomerForm = () => {
  const mutation = useRegisterCustomerMutation();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterCustomerFormValues>({
    resolver: zodResolver(registerCustomerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      whatsapp: "",
      birthDate: "",
    },
  });
  const watchedPassword = useWatch({ control, name: "password" }) ?? "";

  const onSubmit = handleSubmit((values) => mutation.mutate(values));
  const isPending = mutation.isPending || isSubmitting;

  if (mutation.isSuccess) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <div className="w-16 h-16 rounded-full bg-surface-container-highest flex items-center justify-center">
          <span className="text-3xl">⏳</span>
        </div>
        <div>
          <p className="font-headline text-lg font-bold text-on-surface">
            Cadastro realizado!
          </p>
          <p className="font-body text-sm text-on-surface-variant mt-1">
            Seu cadastro foi enviado para análise. Assim que um administrador
            aprovar seu acesso, você poderá entrar normalmente.
          </p>
        </div>
        <Link
          href="/portal"
          className="font-label text-sm text-primary underline underline-offset-2"
        >
          Voltar para o login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormField
        label="Nome"
        type="text"
        autoComplete="name"
        placeholder="Seu nome completo"
        error={errors.name?.message}
        {...register("name")}
      />
      <FormField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="seu@email.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormField
        label="WhatsApp"
        type="tel"
        autoComplete="tel"
        placeholder="(11) 99999-9999"
        error={errors.whatsapp?.message}
        {...register("whatsapp", {
          onChange: (event) => {
            setValue("whatsapp", formatPhoneInput(event.target.value), {
              shouldValidate: true,
            });
          },
        })}
      />
      <FormField
        label="Data de nascimento"
        type="date"
        autoComplete="bday"
        error={errors.birthDate?.message}
        {...register("birthDate")}
      />
      <PasswordField
        label="Senha"
        autoComplete="new-password"
        placeholder="Mínimo 8 caracteres"
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordChecklist password={watchedPassword} />
      {mutation.isError && (
        <p className="font-body text-error text-sm">
          {(mutation.error as Error)?.message?.includes(
            "EMAIL_ALREADY_REGISTERED",
          )
            ? "Este email já está cadastrado."
            : "Erro ao criar conta. Tente novamente."}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isPending}>
        {isPending ? (
          <>
            <Spinner size="sm" tone="on-primary" />
            Criando conta...
          </>
        ) : (
          "Criar conta"
        )}
      </Button>
    </form>
  );
};
