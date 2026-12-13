import "fastify";

declare module "fastify" {
  interface FastifyRequest {
    user: {
      id: string;
      id_user: string;
      name: string;
      email: string;
      role: string;
    };
  }

  interface FastifyInstance {
    authenticate(
      request: import("fastify").FastifyRequest,
      reply: import("fastify").FastifyReply
    ): Promise<void>;
  }
}