import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../lib/prismaclient";
import { logger } from "../../modules/services/logs/logger";
import z from "zod";

export const GetArmazens = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().get(
    "/armazens",
    {
      schema: {
        querystring: z.object({
          limit: z.coerce.number().int().min(1).max(100).optional().default(50),
          onlyActive: z.coerce.boolean().optional().default(true),
        }),
      },
    },
    async (req, res) => {
      const startTime = Date.now();
      const ip = req.ip || req.socket.remoteAddress || "unknown";

      const { limit, onlyActive } = req.query as {
        limit: number;
        onlyActive: boolean;
      };

      try {
        const armazens = await prisma.armazens.findMany({
          take: limit,
          where: onlyActive
            ? {
                // ajusta o filtro conforme o teu schema (ex: estado: "ATIVO")
                // se não houver campo de estado, remove o `where`
              }
            : undefined,
          orderBy: { id: "asc" },
        });

        const duration = Date.now() - startTime;

        logger.success({
          action: "Listar Armazéns",
          user: "sistema",
          details: `${armazens.length} armazém(ns) listado(s)`,
          ip,
          resource: "armazens",
          duration,
        });

        return res.status(200).send(armazens);
      } catch (error) {
        const duration = Date.now() - startTime;

        logger.error({
          action: "Listar Armazéns",
          user: "sistema",
          details: `Erro ao listar armazéns: ${
            error instanceof Error ? error.message : "Erro desconhecido"
          }`,
          ip,
          resource: "armazens",
          duration,
        });

        console.error("Erro ao listar armazéns:", error);

        return res.status(500).send({
          message: "Erro interno ao listar armazéns.",
          error: error instanceof Error ? error.message : error,
        });
      }
    },
  );
};