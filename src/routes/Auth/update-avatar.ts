import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../lib/prismaclient";

const MAX_BASE64_LENGTH = 500_000; // 5MB

export const UpdateAvatar = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().patch(
    "/auth/avatar",
    {
      schema: {
        body: z.object({
          avatar: z
            .string()
            .max(MAX_BASE64_LENGTH, "Imagem demasiado grande (máx. 5MB)")
            .refine(
              (v) =>
                v.startsWith("data:image/") ||
                /^https?:\/\//.test(v),
              "Avatar deve ser uma URL ou uma imagem base64"
            )
            .nullable(),
        }),
      },
    },
    async (request, reply) => {
      const userId = request.user.id;
      const { avatar } = request.body;

      const updated = await prisma.users.update({
        where: { id_user: userId },
        data: { avatar },
        select: { id_user: true, avatar: true },
      });

      return { user: updated };
    }
  );
};