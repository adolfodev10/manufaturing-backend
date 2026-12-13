import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../lib/prismaclient";

declare module "fastify" {
  interface FastifyInstance {
    authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
  }

  interface FastifyRequest {
    user: { id: string };
  }
}

export const GetUserInfo = async (app: FastifyInstance) => {
app.withTypeProvider<ZodTypeProvider>().get('/auth/user-info', {
}, async (request, reply) => {
  const userId = request.user.id;

  const user = await prisma.users.findUnique({
    where: { id_user: userId },
    select: {
      id_user: true,
      name: true,
      email: true,
      phone_number: true,
      born: true,
      role: true,
      avatar: true,                                 // ← garantir
      must_change_password: true,
      user_status: true,
    },
  });

  if (!user) return reply.status(404).send({ error: "Utilizador não encontrado" });
  return { user };
});
}