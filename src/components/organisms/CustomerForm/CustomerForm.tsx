"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type UseFormSetError } from "react-hook-form";

import { Button, Spinner } from "@/components/atoms";
import {
  FormField,
  PasswordChecklist,
  PasswordField,
} from "@/components/molecules";
import {
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
} from "@/hooks/mutations";
import { customerSchema, type CustomerFormValues } from "@/lib/validations";
import { extractErrorCode } from "@/services/api";
import type { Customer } from "@/types";
import { formatPhoneInput } from "@/utils";

interface CustomerFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  customer?: Customer;
}

const DUPLICATE_FIELD_BY_CODE: Partial<
  Record<string, keyof CustomerFormValues>
> = {
  CUSTOMER_EMAIL_DUPLICATE: "email",
  CUSTOMER_WHATSAPP_DUPLICATE: "phone",
};

const DUPLICATE_MESSAGE_BY_CODE: Partial<Record<string, string>> = {
  CUSTOMER_EMAIL_DUPLICATE: "Já existe um cliente com este e-mail.",
  CUSTOMER_WHATSAPP_DUPLICATE: "Já existe um cliente com este WhatsApp.",
};

const applyDuplicateFieldError = (
  error: unknown,
  setError: UseFormSetError<CustomerFormValues>,
): void => {
  const code = extractErrorCode(error);
  const field = code ? DUPLICATE_FIELD_BY_CODE[code] : undefined;
  if (!field || !code) return;
  setError(field, {
    type: "manual",
    message: DUPLICATE_MESSAGE_BY_CODE[code],
  });
};

const CustomerPasswordFields = ({
  register,
  errors,
  password,
}: {
  register: ReturnType<typeof useForm<CustomerFormValues>>["register"];
  errors: ReturnType<typeof useForm<CustomerFormValues>>["formState"]["errors"];
  password: string;
}) => (
  <>
    <PasswordField
      label="Senha de acesso ao portal"
      autoComplete="new-password"
      placeholder="Crie uma senha"
      error={errors.password?.message}
      {...register("password")}
    />
    <PasswordChecklist password={password} />
    <PasswordField
      label="Confirmar senha"
      autoComplete="new-password"
      placeholder="Repita a senha"
      error={errors.confirmPassword?.message}
      {...register("confirmPassword")}
    />
  </>
);

const CustomerFields = ({
  register,
  errors,
  setValue,
  password = "",
  showPassword = false,
}: {
  register: ReturnType<typeof useForm<CustomerFormValues>>["register"];
  errors: ReturnType<typeof useForm<CustomerFormValues>>["formState"]["errors"];
  setValue: ReturnType<typeof useForm<CustomerFormValues>>["setValue"];
  password?: string;
  showPassword?: boolean;
}) => (
  <>
    <FormField
      label="Nome"
      placeholder="Nome do cliente"
      error={errors.name?.message}
      {...register("name")}
    />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <FormField
        label="Telefone"
        type="tel"
        placeholder="(11) 99999-0000"
        error={errors.phone?.message}
        {...register("phone", {
          onChange: (event) => {
            setValue("phone", formatPhoneInput(event.target.value), {
              shouldValidate: true,
            });
          },
        })}
      />
      <FormField
        label="Email"
        type="email"
        placeholder="cliente@email.com"
        error={errors.email?.message}
        {...register("email")}
      />
    </div>
    <FormField
      label="Data de nascimento"
      type="date"
      error={errors.birthDate?.message}
      {...register("birthDate")}
    />
    {showPassword ? (
      <CustomerPasswordFields
        register={register}
        errors={errors}
        password={password}
      />
    ) : null}
    <FormField
      label="Notas"
      placeholder="Observações do consultor (opcional)"
      error={errors.notes?.message}
      {...register("notes")}
    />
  </>
);

interface FormFooterProps {
  onCancel?: () => void;
  isPending: boolean;
  submitLabel: string;
  pendingLabel: string;
}

const FormFooter = ({
  onCancel,
  isPending,
  submitLabel,
  pendingLabel,
}: FormFooterProps) => (
  <div className="flex justify-end gap-3 pt-2">
    {onCancel ? (
      <Button type="button" variant="secondary" onClick={onCancel}>
        Cancelar
      </Button>
    ) : null}
    <Button type="submit" disabled={isPending}>
      {isPending ? (
        <>
          <Spinner size="sm" tone="on-primary" />
          {pendingLabel}
        </>
      ) : (
        submitLabel
      )}
    </Button>
  </div>
);

const CreateCustomerForm = ({ onSuccess, onCancel }: CustomerFormProps) => {
  const mutation = useCreateCustomerMutation();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
      notes: "",
      birthDate: "",
    },
  });
  const watchedPassword = useWatch({ control, name: "password" }) ?? "";

  const onSubmit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({
        name: values.name,
        whatsapp: values.phone.replace(/\D/g, ""),
        email: values.email ?? undefined,
        password: values.password || undefined,
        notes: values.notes,
        birthDate: values.birthDate || undefined,
      });
      onSuccess?.();
    } catch (error) {
      // Toast já é exibido pelo interceptor do axios; aqui só marcamos o campo.
      applyDuplicateFieldError(error, setError);
    }
  });

  const isPending = mutation.isPending || isSubmitting;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <CustomerFields
        register={register}
        errors={errors}
        setValue={setValue}
        password={watchedPassword}
        showPassword
      />
      <FormFooter
        onCancel={onCancel}
        isPending={isPending}
        submitLabel="Cadastrar cliente"
        pendingLabel="Salvando..."
      />
    </form>
  );
};

const EditCustomerForm = ({
  onSuccess,
  onCancel,
  customer,
}: CustomerFormProps & { customer: Customer }) => {
  const mutation = useUpdateCustomerMutation();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: customer.name,
      phone: formatPhoneInput(customer.phone ?? ""),
      email: customer.email ?? "",
      notes: customer.notes ?? "",
      birthDate: customer.birthDate?.slice(0, 10) ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync({
        id: customer.id,
        name: values.name,
        whatsapp: values.phone.replace(/\D/g, ""),
        email: values.email ?? undefined,
        notes: values.notes,
        birthDate: values.birthDate || undefined,
      });
      onSuccess?.();
    } catch (error) {
      // Toast já é exibido pelo interceptor do axios; aqui só marcamos o campo.
      applyDuplicateFieldError(error, setError);
    }
  });

  const isPending = mutation.isPending || isSubmitting;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <CustomerFields register={register} errors={errors} setValue={setValue} />
      <FormFooter
        onCancel={onCancel}
        isPending={isPending}
        submitLabel="Salvar alterações"
        pendingLabel="Salvando..."
      />
    </form>
  );
};

export const CustomerForm = ({
  onSuccess,
  onCancel,
  customer,
}: CustomerFormProps) => {
  if (customer) {
    return (
      <EditCustomerForm
        customer={customer}
        onSuccess={onSuccess}
        onCancel={onCancel}
      />
    );
  }
  return <CreateCustomerForm onSuccess={onSuccess} onCancel={onCancel} />;
};
