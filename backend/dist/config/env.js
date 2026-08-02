import dotenv from 'dotenv';
dotenv.config({ path: './.env' });
export const env = {
    port: Number(process.env.PORT ?? 4000),
    databaseUrl: process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/negocio_su?schema=public',
    jwtSecret: process.env.JWT_SECRET ?? 'negocio-su-super-secret',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '8h',
};
