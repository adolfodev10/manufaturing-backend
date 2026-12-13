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
        password: z.string().min(1),
      }),
      params: z.object({}),
    },
  },
    async (request, reply) => {
      const startTime = Date.now();
      const { email, password } = request.body;
      const ip = request.ip || request.socket.remoteAddress || "unknown";

      try {
        // 1. Busca o usuário (qualquer status — a validação vem depois)
        const user = await prisma.users.findFirst({
          where: { email },
        });

        if (!user) {
          return reply.status(401).send({ error: 'Credenciais inválidas' });
        }

        // 2. Valida a senha
        const isValid = await comparePassword(password, user.senha);

        if (!isValid) {
          return reply.status(401).send({ error: 'Credenciais inválidas' });
        }

        // 3. Status da conta
        if (user.user_status === "INATIVO") {
          return reply.status(403).send({
            error: 'Conta desativada. Contacte o administrador.',
            code: 'ACCOUNT_DISABLED',
          });
        }

        // 4. Expiração da senha provisória
        if (user.password_expires_at && new Date(user.password_expires_at) < new Date()) {
          return reply.status(403).send({
            error: 'Sua senha provisória expirou. Redefina sua senha.',
            code: 'PASSWORD_EXPIRED',
          });
        }

        // 5. Gera o token
        const token = await generateToken({
          id: user.id_user,
          id_user: user.id_user,
          email: user.email,
          role: user.role,
        });

        // 6. Retorna o usuário sem a senha
        const userWithoutPassword = {
          id_user: user.id_user,
          name: user.name,
          email: user.email,
          phone_number: user.phone_number,
          born: user.born,
          role: user.role,
          avatar: user.avatar,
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