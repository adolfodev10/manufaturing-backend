import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import z from "zod";
import { prisma } from "../../lib/prismaclient";
import { comparePassword } from "../../modules/services/bcrypt/verifyPassword";
import { generateToken } from "../../modules/services/jwt/generateToken";

export const Login = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().post('/auth/login', {
    schema: {
      body: z.object({
        email: z.string().email(),
        password: z.string(),
      }),
      params: z.object({}),
    },
  },
    async (request, reply) => {
      const startTime = Date.now();
      const { email, password } = request.body;
      const ip = request.ip || request.socket.remoteAddress || "unknown";

      try {
        const user = await prisma.users.findFirst({
          where: {
            email,
            user_status: { in: ["ACTIVO", "PENDENTE"] },
          },
        });

        if (!user) {
          console.log(user);
          return reply.status(401).send({ error: 'Credenciais inválidas' });
        }

        const isValid = await comparePassword(password, user.senha);
        console.log(password, user.senha)
        
        if (!isValid) {
          console.log(isValid)
          return reply.status(401).send({ error: 'Credenciais inválidas' });
        }

        if (user.user_status === "INATIVO") {
          return reply.status(403).send({ error: 'Conta desativada. Contacte o administrador.' });
        }

        const token = await generateToken({
          id: user.id_user,
          id_user: user.id_user,
          email: user.email,
          role: user.role,
        });

        const userWithoutPassword = {
          id_user: user.id_user,
          name: user.name,
          email: user.email,
          phone_number: user.phone_number,
          born: user.born,
          role: user.role,
          must_change_password: user.must_change_password,
        };

        return { user: userWithoutPassword, token };

      } catch (error: any) {
        const duration = Date.now() - startTime;
        app.log.error({
          err: error,
          message: error.message,
          stack: error.stack,
          duration,
          ip,
          email,
        }, 'Erro no login');
        return reply.status(500).send({ error: 'Erro interno do servidor' });
      }
    });
};