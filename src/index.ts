import 'reflect-metadata';

import http from 'http';
import cors from 'cors';
import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@as-integrations/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { buildSchema } from 'type-graphql';

import {
  CovidResolver,
  EstadoResolver,
  HistoricoResolver,
  RegiaoResolver,
} from './resolvers';

const app = express();
const httpServer = http.createServer(app);
const port = Number(process.env.PORT) || 4000;

async function main() {
  const schema = await buildSchema({
    resolvers: [RegiaoResolver, EstadoResolver, CovidResolver, HistoricoResolver],
    emitSchemaFile: "schema.gql",
    validate: false,
  });

  const server = new ApolloServer({
    schema,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
  });

  await server.start();

  app.use(
    '/graphql',
    cors<cors.CorsRequest>(),
    express.json(),
    expressMiddleware(server),
  );

  await new Promise<void>((resolve) => {
    httpServer.listen({ port }, resolve);
  });

  console.log(
    `🚀 Server ready and listening at ===> http://localhost:${port}/graphql`,
  );
}

main().catch((error) => {
  console.log('Error => ', error);
  process.exitCode = 1;
});
