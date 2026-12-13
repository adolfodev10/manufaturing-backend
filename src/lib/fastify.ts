import Fastify from "fastify";

export const fastify = Fastify({
    logger: true,
    bodyLimit: 5 * 1024 * 1024, // 5MB
})