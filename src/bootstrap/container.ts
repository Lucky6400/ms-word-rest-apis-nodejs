import { AuthService } from '@/modules/auth/application/auth.service.js';
import { JwtService } from '@/modules/auth/application/jwt.service.js';
import { UserRepository } from '@/modules/auth/infrastructure/user.repository.js';
import { AuthController } from '@/modules/auth/presentation/auth.controller.js';
import { createAuthRoutes } from '@/modules/auth/presentation/auth.routes.js';
import { DocumentService } from '@/modules/documents/application/document.service.js';
import { DocumentRepository } from '@/modules/documents/infrastructure/document.repository.js';
import { DocumentController } from '@/modules/documents/presentation/document.controller.js';
import { createDocumentRoutes } from '@/modules/documents/presentation/document.routes.js';
import { createAuthenticateMiddleware } from '@/shared/middleware/authenticate.middleware.js';

export function createContainer() {
  const userRepository = new UserRepository();
  const documentRepository = new DocumentRepository();
  const jwtService = new JwtService();
  const authService = new AuthService(userRepository, jwtService);
  const documentService = new DocumentService(documentRepository);

  const authenticate = createAuthenticateMiddleware(jwtService, authService);

  const authController = new AuthController(authService);
  const documentController = new DocumentController(documentService);

  const authRoutes = createAuthRoutes(authController, authenticate);
  const documentRoutes = createDocumentRoutes(documentController, authenticate);

  return {
    authRoutes,
    documentRoutes,
    authService,
    documentService,
    jwtService,
    userRepository,
    documentRepository,
  };
}

export type AppContainer = ReturnType<typeof createContainer>;
