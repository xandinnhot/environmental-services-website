import { z } from "zod";
const email = z
  .string()
  .trim()
  .email("Informe um e-mail válido.")
  .max(254)
  .transform((s) => s.toLowerCase());
const consent = z.literal("on", {
  error: "Confirme a leitura da política de privacidade.",
});
const name = z.string().trim().min(2, "Informe seu nome.").max(120);
const description = z
  .string()
  .trim()
  .min(15, "Descreva sua solicitação com pelo menos 15 caracteres.")
  .max(4000);
const message = z.string().trim().min(3, "Escreva sua mensagem.").max(2500);
export const slug = z
  .string()
  .min(1)
  .max(100)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use letras minúsculas, números e hífens.",
  );
export const states = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;
export const workflow = [
  "novo",
  "em_atendimento",
  "respondido",
  "finalizado",
  "arquivado",
] as const;
export const workflowLabels = {
  novo: "Novo",
  em_atendimento: "Em atendimento",
  respondido: "Respondido",
  finalizado: "Finalizado",
  arquivado: "Arquivado",
};
export const inquirySchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("quote"),
    name,
    email,
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^[+0-9(). -]+$/)
      .refine((s) => {
        const digits = s.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      }, "Informe um telefone válido."),
    company: z.string().trim().max(160),
    city: z.string().trim().min(2).max(120),
    state: z.enum(states),
    service_slug: slug,
    description,
    consent,
  }),
  z.object({
    kind: z.literal("contact"),
    name,
    email,
    subject: z.string().trim().min(3, "Informe o assunto.").max(160),
    message: description,
    consent,
  }),
  z.object({
    kind: z.literal("comment"),
    name,
    post_id: z.uuid(),
    message,
    consent,
  }),
  z.object({ kind: z.literal("newsletter"), email, consent }),
]);
export type InquiryKind = z.infer<typeof inquirySchema>["kind"];
export type InquiryResult = {
  message: string;
  ok?: boolean;
  unsubscribe?: string;
};
