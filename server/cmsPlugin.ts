import type { Plugin } from 'vite';
import { createCmsMiddleware } from './cmsCore';

export function xdLeatherCmsPlugin(): Plugin {
  let rootDir = process.cwd();

  return {
    name: 'xd-leather-cms',
    configResolved(config) {
      rootDir = config.root;
    },
    configureServer(server) {
      server.middlewares.use(createCmsMiddleware({ rootDir }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createCmsMiddleware({ rootDir }));
    },
  };
}
