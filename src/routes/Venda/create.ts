
import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../lib/prismaclient";
import { createVendaSchema } from "../../modules/validations/venda/create-venda";
import { logger } from "../../modules/services/logs/logger";
import { randomUUID } from "crypto";
import z from "zod";

export const CreateVenda = async (app: FastifyInstance) => {
    app.withTypeProvider<ZodTypeProvider>().post(
        "/venda/create",
        {
            schema: {
                body: createVendaSchema,
                params: z.object({}),
            },
        },
        async (req, res) => {
            const startTime = Date.now();
            const ip = req.ip || req.socket.remoteAddress || "unknown";

            const {
                id_user,
                user_id,
                name_product,
                category,
                estado,
                date_venda,
                methodPayment,
                price,
                date_validate,
                quantity,
                created_at,
                updated_at,
                caixa_id,
                armazem_id,
                cliente_id,
            } = req.body as any;

            const userIdFromRequest = id_user || user_id;

            let userName = "sistema";

            try {
                // 1. Validar utilizador
                if (!userIdFromRequest) {
                    return res.status(400).send({
                        message: "O ID do utilizador é obrigatório.",
                    });
                }

                const userRecord = await prisma.users.findFirst({
                    where: {
                        OR: [
                            { id_user: userIdFromRequest },
                            { email: userIdFromRequest },
                        ],
                    },
                });

                if (!userRecord) {
                    return res.status(400).send({
                        message: "Usuário não encontrado.",
                        received_id: userIdFromRequest,
                    });
                }

                userName = userRecord.name || "sistema";

                // 2. Validar relações obrigatórias
                if (!armazem_id || !caixa_id || !cliente_id) {
                        console.log("DADOS RECEBIDOS PARA VENDA:", {
                            id_user,
                            user_id,
                            armazem_id,
                            caixa_id,
                            cliente_id,
                        });
                        return res.status(400).send({
                        message: "Dados obrigatórios em falta.",
                        required: {
                            armazem_id: !armazem_id,
                            caixa_id: !caixa_id,
                            cliente_id: !cliente_id,
                        },
                    });
                }

                // 3. Validar existência das relações
                const [armazem, caixa, cliente] = await Promise.all([
                    prisma.armazens.findUnique({
                        where: { id: armazem_id },
                    }),

                    prisma.caixa.findUnique({
                        where: { id: caixa_id },
                    }),

                    prisma.clients.findUnique({
                        where: { id_client: cliente_id },
                    }),
                ]);

                if (!armazem) {
                    return res.status(404).send({
                        message: "Armazém não encontrado.",
                        armazem_id,
                    });
                }

                if (!caixa) {
                    return res.status(404).send({
                        message: "Caixa não encontrado.",
                        caixa_id,
                    });
                }

                if (!cliente) {
                    return res.status(404).send({
                        message: "Cliente não encontrado.",
                        cliente_id,
                    });
                }

                // 4. Criar venda
                const venda = await prisma.venda.create({
                    data: {
                        id: randomUUID(),

                        name_product: name_product ?? "",
                        category: category ?? "",
                        estado: estado ?? "VENDIDO",
                        methodPayment,

                        price: String(price ?? "0"),
                        quantity: Number(quantity ?? 0),

                        date_validate: date_validate
                            ? new Date(date_validate)
                            : new Date(),

                        date_venda: date_venda
                            ? new Date(date_venda)
                            : new Date(),

                        created_at: created_at
                            ? new Date(created_at)
                            : new Date(),

                        updated_at: updated_at
                            ? new Date(updated_at)
                            : new Date(),

                        user: {
                            connect: {
                                id_user: userRecord.id_user,
                            },
                        },

                        armazens: {
                            connect: {
                                id: armazem.id,
                            },
                        },

                        caixa: {
                            connect: {
                                id: caixa.id,
                            },
                        },

                        clients: {
                            connect: {
                                id_client: cliente.id_client,
                            },
                        },
                    },
                    include: {
                        armazens: true,
                        caixa: true,
                        clients: true,
                        user: true,
                    },
                });

                // 5. Registar sucesso
                const duration = Date.now() - startTime;

                logger.success({
                    action: "Criar Venda",
                    user: userName,
                    details: `Venda criada: ${name_product} - Qtd: ${quantity} - Preço: ${price}`,
                    ip,
                    resource: "vendas",
                    resource_id: venda.id,
                    new_value: JSON.stringify({
                        name_product,
                        category,
                        methodPayment,
                        price,
                        quantity,
                        date_venda,
                        armazem_id,
                        caixa_id,
                        cliente_id,
                    }),
                    duration,
                });

                return res.status(201).send(venda);

            } catch (error) {
                const duration = Date.now() - startTime;

                logger.error({
                    action: "Criar Venda",
                    user: userName,
                    details: `Erro ao criar venda: ${
                        error instanceof Error
                            ? error.message
                            : "Erro desconhecido"
                    }`,
                    ip,
                    resource: "vendas",
                    duration,
                    old_value: JSON.stringify(req.body),
                });

                console.error("Erro ao criar venda:", error);

                return res.status(500).send({
                    message: "Erro interno ao criar venda.",
                    error:
                        error instanceof Error
                            ? error.message
                            : error,
                });
            }
        }
    );
};
