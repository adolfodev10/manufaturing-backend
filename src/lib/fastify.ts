import Fastify from "fastify";

export const fastify = Fastify({
    logger: true,
    bodyLimit: 8 * 1024 * 1024, // 8MB
})