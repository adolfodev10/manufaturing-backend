import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { prisma } from "../../lib/prismaclient";
import { z } from "zod";

const DEFAULT_CONFIGS: Record<string, any> = {
  geral: {
    nome_empresa: "EKO - COMÉRCIO GERAL (SU), LDA",
    nif: "5003862524",
    endereco: "Rua Bairro Tala Hady, Nº A",
    cidade: "Luanda",
    pais: "Angola",
    telefone: "+244 923 456 789",
    email: "eko.comercial@eko.ao",
    website: "",
    logo_url: "",
    timezone: "Africa/Luanda",
    data_formato: "DD/MM/YYYY",
    moeda: "AOA",
    idioma: "pt-AO",
  },
  fiscal: {
    regime: "normal",
    tax_rate: 14,
    invoice_prefix: "FR",
    invoice_series: "A",
    invoice_next_number: 1,
    receipt_prefix: "RC",
    receipt_series: "A",
    receipt_next_number: 1,
    vat_number: "5003862524",
    company_type: "limitada",
    economic_activity: "",
    certificate_number: "",
    software_certificate: "",
    rsa_private_key: "MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDJXG+IkIjy2e9wotePW/l0BdDcXkHI2EgmjsKrykw1wriY8RsGixuxlY0OcnSWAEbxd2ZrVmXJM2ZojscbpRIdVjmbB7+eloTsyVwhjcYl8fOhHcceuYcZjIV7g2dK6VbbFDINC0uAwNeF3rV9pWHOvRhPStUM31L6iWE9wO0CUT6JzZv2yGB8nVKYysJ34nYnW7dL4yZ2jZFuCjYTDzZxsaUlfoQcKwLjfgKRr5B18cS4LbNOuLdrWJ5NztkFNJyzEz+LbOK0HHzqHqhzJ8yM8/vG3pavIUB7fb88nwKg4g4Bv1X6uUx03s3AKsl7MqZcrj+tbQ/VQfdKkPAgMBAAECggEAKd0zfR+bsW35EJVm92lrjcqlQ4rggEjtRSN7uf1v4W0ILRgXp9UdJV8z6/iE37jgBwzteMyGLf4oBXtSsdcVsjjfikyZZwwWFTluQ8ZLxyrSXcF8qBknivrJt8O6onr/6V16CHc8M+EZNhNIoRp6vRpXO65Fh2SLHNDqCwp2Lj88wwqdklmBzlxnESFy5nXgClKanx9krs8vUsOxsQn1bUGM9J3JyQNO6ZDQIOPSGr2e1kHBMqFju2yRgP1zKCf7UhE46n+XIa1sPZaqaMLKsUgXAfc843g+WI2UyWbJkXXk1A6A3bn8avhVmtm1J3kaH++Zse/PohE4uy1JQKBgQDRDO/nPGEU5JdXdslh2abEnjz1MO6vi9vXQyre9p876Iy2CsnILjrym5q3yjyZpiRG+5hqj3+6j0wKGwsWPj7fRhG+mSAymlxE0Z1RVaPrp/ZvT8GOW2DdNyfTmStW3K6eXf3AG2dAJ4aZZKNApFRoAA6QDtwoO20f6Z5wBvQKBgQD2lWdxTf+QVT0HsOT6Bn8sWgur+A1IuLEP5UYjCxWffbntDHBmL8jMBi6QCCiw6b4mSgPa63JaM1dB2C+127HLftuMiMmNJRu58r1c8zv+2ekQ2AtPWiuzH+Qk7kE+UkBAeUXaPfSbklWPykmGRIr5b6c08szSF21rBOok0uwKBgEkXXuHYiJEHg6q/C5Kg8s0RXlzSbUTjri4fuIhUm4XHO0zPq/bSA+ZDZYsRGLMYFeMDoLzRQ3V1GL8HySZrzVIQ4OYgMfedzdQNSztBbQx7n8Q/mMSXKnzuBezDxxVtv1f7wPbkHeueZj9IYIlw9mI1sR6sypuMiM/tOcWj15AoGBAKVFRBGELUQQaQ3eb8dvgTZtvutjBKXKrDDhM75pPy05mgCTF4WcQlBxUKTno4jCn+CNcWBmaFazQVr0slnLPVY8BFw4VpOY+mBZnZeFylMcfgT6JdMljSlDl68fRAVqFRkC27BnZD1c4K+Sb/JkzidIQoCRUwS4gaeAmxDnjAoGBAM6/2uXe9wpeZJOVm7d9cdc29OCzfQxmXewCqEFuj5dCnM8vstsTTqTV1Dffsvr7n0+iEjAgj/EtJscwR/E4MGknpFRBHcXW751UqZnp/HlLaW25RQYwVQq62Q4TfDLrGukMvOjfj2MUdQ01TPfaZmudSJxyYfltXr103X/Ln",
    rsa_public_key: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyVxviJCI8tnvTsKLXj1v5dAXQ3F5ByNhIJo7Cq8pMNcK4mPEbBosbsZWNDnJ0lgBG8Xdma1ZlyTNqGaI7HG6USHVY5mwe/npaE7MlcIY3GJfHzoR3HHrmHGYyFe4NnSulW2xQyDQtLgMCjXhd61faVhzr0YT0rVDN9S+olhPcDtAlE+ic2b9shgfJ1SmMrCd+J2J1u3S+MmdiY2Rbgo2Ew82cbGlJX6EHCsC434Cka+QdfHEuC2zTri3a1ieTc7ZBTScsxM/i2zimdBx86h6ocyfMjPP7xt6WryFAe32/PJ8CoOIOAb9V+rlMdN7NwCrJezKmXK4/rW0L/1UH3SpDwIDAQAB",
    hash_chain_enabled: true,
    hash_algorithm: "SHA-256",
    agt_webservice_url: "https://sifphml.minfin.gov.ao/sigt/fe/v1/",
    agt_api_key: "",
    agt_sync_enabled: false,
    invoice_immutability: true,
    invoice_footer_text:
      "Processado por EKO v1.0 — Certificado nº [CERTIFICADO] — NIF [NIF]",
    tax_rates: [
      { id: "1", name: "IVA Normal", rate: 14, is_default: true },
      { id: "2", name: "IVA Reduzido", rate: 7, is_default: false },
      { id: "3", name: "Isento", rate: 0, is_default: false },
    ],
  },
  notificacao: {
    email_enabled: false,
    email_smtp_host: "smtp.gmail.com",
    email_smtp_port: 587,
    email_smtp_secure: false,
    email_smtp_user: "",
    email_smtp_pass: "",
    email_from: "",
    email_from_name: "EKO",
    sms_enabled: false,
    sms_provider: "",
    sms_api_key: "",
    sms_api_secret: "",
    sms_sender: "",
    push_enabled: false,
    push_public_key: "",
    push_private_key: "",
    notify_on_user_register: false,
    notify_on_sale: false,
    notify_on_payment: false,
    notify_on_low_stock: true,
    notify_on_backup: true,
    notify_on_error: true,
  },
  seguranca: {
    two_factor_auth: false,
    session_timeout: 30,
    max_login_attempts: 5,
    lockout_duration: 15,
    password_min_length: 8,
    password_require_uppercase: false,
    password_require_lowercase: true,
    password_require_numbers: true,
    password_require_symbols: false,
    password_expiry_days: 90,
    api_rate_limit: 60,
    ip_whitelist: [],
    maintenance_mode: false,
  },
  backup: {
    auto_backup: false,
    backup_frequency: "daily",
    backup_time: "02:00",
    backup_retention_days: 30,
    backup_tables: [],
    backup_compression: true,
    backup_encryption: false,
    backup_location: "",
    backup_cloud_enabled: false,
    backup_cloud_provider: "",
    backup_cloud_bucket: "",
    backup_notify_on_failure: true,
  },
  personalizacao: {
    theme: "system",
    primary_color: "#3b82f6",
    secondary_color: "#8b5cf6",
    accent_color: "#06b6d4",
    font_family: "Inter",
    font_size: "medium",
    sidebar_collapsed: false,
    dense_mode: false,
    animations_enabled: true,
    custom_css: "",
    logo_dark_url: "",
    logo_light_url: "",
    favicon_url: "",
  },
  sistema: {
    sistema_nome: "EKO",
    sistema_versao: "1.0.0",
    sistema_ambiente: "production",
    debug_mode: false,
    log_level: "info",
    log_retention_days: 30,
    maintenance_message: "",
    allow_registrations: false,
    require_email_verification: true,
    default_user_role: "OPERADOR",
    session_driver: "database",
    cache_driver: "database",
    queue_driver: "database",
  },
};

const CATEGORIAS = [
  "geral",
  "fiscal",
  "notificacao",
  "seguranca",
  "backup",
  "personalizacao",
  "sistema",
] as const;

export const ConfiguracoesRoutes = async (app: FastifyInstance) => {
  app.withTypeProvider<ZodTypeProvider>().get(
    "/configuracoes",
    async (_request, reply) => {
      try {
        const registos = await prisma.configuracoes.findMany();

        const resultado: Record<string, any> = {};

        for (const cat of CATEGORIAS) {
          const existente = registos.find((r) => r.chave === cat);
          resultado[cat] = existente ? existente.valor : DEFAULT_CONFIGS[cat];
        }

        return reply.send(resultado);
      } catch (error) {
        console.error("[configuracoes] GET error:", error);
        return reply.status(500).send({
          success: false,
          message: "Erro ao carregar configurações",
        });
      }
    }
  );

  app.withTypeProvider<ZodTypeProvider>().put(
    "/configuracoes",
    {
      schema: {
        body: z.record(z.any()),
      },
    },
    async (request, reply) => {
      try {
        const body = request.body as Record<string, any>;
        const userId = (request as any).user?.id_user || null;

        const operacoes: any[] = [];

        for (const cat of CATEGORIAS) {
          const valor = body[cat];
          if (!valor) continue;

          operacoes.push(
            prisma.configuracoes.upsert({
              where: { chave: cat },
              update: {
                valor,
                atualizado_por: userId,
              },
              create: {
                chave: cat,
                valor,
                categoria: cat,
                descricao: `Configurações de ${cat}`,
                atualizado_por: userId,
              },
            })
          );
        }

        if (operacoes.length === 0) {
          return reply.status(400).send({
            success: false,
            message: "Nenhuma configuração válida enviada",
          });
        }

        await prisma.$transaction(operacoes);

        return reply.send({
          success: true,
          message: "Configurações salvas com sucesso",
        });
      } catch (error) {
        console.error("[configuracoes] PUT error:", error);
        return reply.status(500).send({
          success: false,
          message: "Erro ao salvar configurações",
        });
      }
    }
  );

  app.withTypeProvider<ZodTypeProvider>().get(
    "/configuracoes/:categoria",
    {
      schema: {
        params: z.object({
          categoria: z.enum(CATEGORIAS),
        }),
      },
    },
    async (request, reply) => {
      try {
        const { categoria } = request.params;
        const registo = await prisma.configuracoes.findUnique({
          where: { chave: categoria },
        });

        return reply.send({
          success: true,
          data: registo ? registo.valor : DEFAULT_CONFIGS[categoria],
        });
      } catch (error) {
        return reply.status(500).send({
          success: false,
          message: "Erro ao carregar categoria",
        });
      }
    }
  );

  app.withTypeProvider<ZodTypeProvider>().put(
    "/configuracoes/:categoria",
    {
      schema: {
        params: z.object({
          categoria: z.enum(CATEGORIAS),
        }),
        body: z.record(z.any()),
      },
    },
    async (request, reply) => {
      try {
        const { categoria } = request.params;
        const userId = (request as any).user?.id_user || null;

        const registo = await prisma.configuracoes.upsert({
          where: { chave: categoria },
          update: {
            valor: request.body,
            atualizado_por: userId,
          },
          create: {
            chave: categoria,
            valor: request.body,
            categoria,
            atualizado_por: userId,
          },
        });

        return reply.send({ success: true, data: registo });
      } catch (error) {
        return reply.status(500).send({
          success: false,
          message: "Erro ao salvar categoria",
        });
      }
    }
  );


  app.withTypeProvider<ZodTypeProvider>().post(
    "/configuracoes/gerar-rsa",
    async (_request, reply) => {
      try {
        const crypto = await import("crypto");

        const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
          modulusLength: 2048,
          publicKeyEncoding: { type: "spki", format: "pem" },
          privateKeyEncoding: { type: "pkcs8", format: "pem" },
        });

        return reply.send({
          success: true,
          data: {
            publicKey,
            privateKey,
          },
        });
      } catch (error) {
        console.error("[configuracoes] gerar-rsa error:", error);
        return reply.status(500).send({
          success: false,
          message: "Erro ao gerar par de chaves RSA",
        });
      }
    }
  );

  app.withTypeProvider<ZodTypeProvider>().post(
    "/configuracoes/testar-email",
    {
      schema: {
        body: z.object({
          email: z.string().email(),
        }),
      },
    },
    async (request, reply) => {
      try {
        const { email } = request.body;

        const registo = await prisma.configuracoes.findUnique({
          where: { chave: "notificacao" },
        });

        const smtp = (registo?.valor as any) ?? {};

        if (!smtp?.email_enabled) {
          return reply.status(400).send({
            success: false,
            message: "Email não está habilitado nas configurações",
          });
        }


        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
          return reply.status(500).send({
            success: false,
            message: "RESEND_API_KEY não configurada no servidor",
          });
        }

        const fromName = smtp.email_from_name || "EKO";
        const fromEmail = smtp.email_from || "noreply@eko-manufacturing.com";

        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: `${fromName} <${fromEmail}>`,
            to: [email],
            subject: "Teste de Configuração - EKO",
            html: `
            <h2>Teste de Email</h2>
            <p>Este é um email de teste enviado pelo sistema EKO.</p>
            <p>Se recebeu esta mensagem, as configurações estão corretas.</p>
          `,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("[testar-email] Resend error:", data);
          return reply.status(500).send({
            success: false,
            message: (data as any)?.message || "Erro ao enviar email via Resend",
            code: (data as any)?.name,
          });
        }

        return reply.send({
          success: true,
          message: "Email enviado com sucesso",
        });
      } catch (error: any) {
        console.error("[testar-email] ERRO:", error);
        return reply.status(500).send({
          success: false,
          message: error?.message || "Erro ao enviar email de teste",
          code: error?.code,
        });
      }
    }
  );

  app.withTypeProvider<ZodTypeProvider>().post(
    "/configuracoes/backup",
    {
      schema: {
        body: z.object({
          includeMedia: z.boolean().optional().default(true),
          compression: z.boolean().optional().default(true),
          encryption: z.boolean().optional().default(false),
          description: z.string().optional(),
        }),
      },
    },
    async (request, reply) => {
      try {
        const { compression, encryption, description } = request.body;
        const userId = (request as any).user?.id_user || null;

        const { exec } = await import("child_process");
        const { promisify } = await import("util");
        const execAsync = promisify(exec);

        const dbUrl = process.env.DATABASE_URL || "";
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const filename = `backup-${timestamp}.sql${compression ? ".gz" : ""}`;
        const location = `/tmp/${filename}`;

        const dumpCmd = compression
          ? `pg_dump "${dbUrl}" | gzip > "${location}"`
          : `pg_dump "${dbUrl}" > "${location}"`;

        await execAsync(dumpCmd);

        const fs = await import("fs");
        const stats = fs.statSync(location);

        const backup = await prisma.backups.create({
          data: {
            name: description || `Backup Manual ${new Date().toLocaleString("pt-PT")}`,
            filename,
            size: BigInt(stats.size),
            type: "MANUAL",
            status: "COMPLETED",
            tables: "all",
            records_count: 0,
            location,
            duration: 0,
            created_by: userId,
            completed_at: new Date(),
            error: encryption ? "Criptografia não suportada ainda" : null,
          },
        });

        return reply.send({
          success: true,
          message: "Backup criado com sucesso",
          data: backup,
        });
      } catch (error: any) {
        console.error("[configuracoes] backup error:", error);
        return reply.status(500).send({
          success: false,
          message: error?.message || "Erro ao criar backup",
        });
      }
    }
  );

  app.withTypeProvider<ZodTypeProvider>().post(
    "/configuracoes/reset",
    async (request, reply) => {
      try {
        const userId = (request as any).user?.id_user || null;

        await prisma.$transaction(
          CATEGORIAS.map((cat) =>
            prisma.configuracoes.upsert({
              where: { chave: cat },
              update: {
                valor: DEFAULT_CONFIGS[cat],
                atualizado_por: userId,
              },
              create: {
                chave: cat,
                valor: DEFAULT_CONFIGS[cat],
                categoria: cat,
                atualizado_por: userId,
              },
            })
          )
        );

        return reply.send({
          success: true,
          message: "Configurações restauradas com sucesso",
        });
      } catch (error) {
        console.error("[configuracoes] RESET error:", error);
        return reply.status(500).send({
          success: false,
          message: "Erro ao restaurar configurações",
        });
      }
    }
  );
};