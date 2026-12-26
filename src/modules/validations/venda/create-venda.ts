import { z } from "zod";

export const createVendaSchema = z.object({
  name_product: z.string().min(1, "Nome do produto é obrigatório"),
  category: z.string().optional(),

  methodPayment: z.enum(["MISTO", "CACHE", "TPA"]),

  date_validate: z.string(),
  date_venda: z.string().optional(),

  price: z.string(),
  quantity: z.string().optional(),

  estado: z
    .enum(["VENDIDO", "VENDENDO", "NAO_VENDIDO", "EXPIRADO"])
    .optional(),

  created_at: z.string(),
  updated_at: z.string(),

  // Identificação
  id_user: z.string().min(1, "Utilizador obrigatório"),
  user_id: z.string().optional(),

  // Relações obrigatórias no Prisma
  armazem_id: z.string().min(1, "Armazém obrigatório"),
  caixa_id: z.string().min(1, "Caixa obrigatória"),
  cliente_id: z.string().min(1, "Cliente obrigatório"),

  // Dados adicionais
  client_name: z.string().optional(),
  client_nif: z.string().optional(),

  payment_details: z.object({
    cache: z.number(),
    tpa: z.number(),
    total: z.number(),
  }).optional(),
});