# Sistema de Gestión de Tareas (To‑Do List) – Entrega Técnica

## 1) Descripción de la aplicación

Esta solución implementa una aplicación de gestión de tareas con foco en buenas prácticas de conteinerización y orquestación. La app permite registrar usuarios, iniciar sesión, crear/editar/completar tareas y recibir notificaciones cuando se crean o se marcan como completadas. Se trabajó en tres entornos de despliegue: Docker Compose, Docker Swarm y Kubernetes (KIND).

Características destacadas
- Arquitectura de microservicios (Frontend, Backend, Notificaciones, PostgreSQL, Redis y Nginx como proxy de entrada).
- Uso de variables de entorno, ConfigMaps y Secrets.
- Balanceo y alta disponibilidad en Swarm/Kubernetes.
- Health checks (readiness/liveness), timeouts y backoff.
- Versionado de imágenes (ej. backend `v1.2.0`).

Tecnologías
- Frontend: Vue.js servido con Nginx.
- Backend/API: NestJS.
- Notificaciones: NestJS (servicio independiente).
- Base de datos: PostgreSQL.
- Cache: Redis.
- Ingreso/Balanceo: Nginx (Swarm) e Ingress Nginx (Kubernetes).

- IMAGENES EN DOCKERHUB, link: https://hub.docker.com/u/mickilahor

## 2) Arquitectura general

Visión general

```
Cliente ──► Nginx / Ingress (host:8080/8443)
   ├──► /                      → frontend-service (80)
   ├──► /api/(.*)             → backend-service (3001)
   └──► /notifications/(.*)   → notification-service (3003)

backend → PostgreSQL (5432)
backend → Redis (6379)
```

Detalle por servicio
- Frontend (Vue + Nginx): sirve estáticos y consume `/api` y `/notifications` a través del reverse proxy.
- Backend (NestJS): API REST, CORS habilitado con `FRONTEND_URLS`, emite eventos al servicio de notificaciones.
- Notification Service (NestJS): gestiona creación/consulta de notificaciones; endpoint de salud `/notifications/health`.
- PostgreSQL: inicializado con `init-db/init.sql` (tablas `users`, `tasks`, `notifications`; incluye columnas `dueDate` y `priority`).
- Redis: cache y soporte para sesiones.
- Nginx / Ingress: única puerta de entrada publicada en host 8080 (HTTP) y 8443 (HTTPS opcional), reescrituras configuradas para `/api` y rutas puras para frontend.

Variables de entorno clave
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `JWT_SECRET`
- `NOTIFICATION_SERVICE_URL` (e.g., `http://notification-service:3003`)
- `FRONTEND_URLS` (e.g., `http://localhost,http://localhost:8080`)

Fuentes de configuración
- Docker Compose y Swarm: `docker-compose.yml`, `stack-deploy.yml` y secrets.
- Kubernetes: `k8s/configmap.yaml` y `k8s/secret.yaml`.

## 3) Instrucciones paso a paso de despliegue

Prerrequisitos
- Windows 10/11 con PowerShell 7.
- Docker Desktop (o Docker Engine) con Compose V2.
- `kubectl` y `kind` (incluido `kind.exe` en el repo para simplificar).
- Puertos 8080/8443 libres en el host.

### 3.1 Despliegue local con Docker Compose

1. Clonar el repositorio y ubicarse en la raíz del proyecto.
2. (Opcional) Revisar `env.example` y variables en `docker-compose.yml`.
3. Levantar servicios:
   ```bash
   docker compose down -v
   docker compose up -d
   ```
4. Verificar estado:
   ```bash
   docker compose ps
   ```
5. Verificación funcional rápida:
   ```bash
   curl -s -o NUL -w "%{http_code}\n" http://localhost:8080/
   curl http://localhost:8080/api/health
   curl http://localhost:8080/notifications/health
   ```
6. Prueba end-to-end sugerida:
   - Registrar usuario en el frontend.
   - Iniciar sesión.
   - Crear tarea y luego marcarla como completada.
   - Confirmar que aparecen notificaciones.

Troubleshooting (Compose)
- 503 al entrar por 8080: verificar contenedores de backend/notification en `docker compose ps` y logs con `docker compose logs -f`.
- CORS: asegurar `FRONTEND_URLS` incluye `http://localhost:8080`.

### 3.2 Despliegue en Docker Swarm

1. Inicializar Swarm (si no está iniciado):
   ```bash
   docker swarm init
   ```
2. Crear secrets requeridos (si no existen):
   ```bash
   echo "postgres_password" | docker secret create db_password -
   echo "redis_password"    | docker secret create redis_password -
   echo "jwt_super_secret"  | docker secret create jwt_secret -
   ```
3. Desplegar el stack:
   ```bash
   docker stack deploy -c stack-deploy.yml todo-app
   ```
4. Verificar servicios y tareas:
   ```bash
   docker stack services todo-app
   docker stack ps todo-app
   ```
5. Probar desde host:
   ```bash
   curl -s -o NUL -w "%{http_code}\n" http://localhost:8080/
   curl http://localhost:8080/api/health
   curl http://localhost:8080/notifications/health
   ```
6. Escalar (ejemplo backend a 2 réplicas):
   ```bash
   docker service scale todo-app_backend=2
   ```
7. Teardown:
   ```bash
   docker stack rm todo-app
   docker swarm leave --force
   ```

Notas
- Nginx publica 8080/8443 hacia el host.
- `NOTIFICATION_SERVICE_URL` ya apunta al nombre de servicio interno (`notification-service`).

### 3.3 Despliegue en Kubernetes con KIND

1. Crear el cluster con puertos host 8080/8443:
   ```bash
   ./kind.exe create cluster --config k8s/kind-config.yaml --name todo-cluster
   ```
2. (Opcional) Cargar imágenes locales al cluster:
   ```bash
   ./kind.exe load docker-image mickilahor/todo-backend:v1.2.0 mickilahor/todo-frontend:v1.1 mickilahor/todo-notification-service:latest --name todo-cluster
   ```
3. Aplicar configuración base:
   ```bash
   kubectl apply -f k8s/namespace.yaml -f k8s/secret.yaml -f k8s/configmap.yaml -f k8s/postgres-init-configmap.yaml
   kubectl apply -f k8s/postgres-deployment.yaml -f k8s/redis-deployment.yaml -f k8s/services.yaml
   ```
4. Desplegar Ingress Controller y esperar disponibilidad:
   ```bash
   kubectl apply -f k8s/ingress-class.yaml -f k8s/ingress-nginx.yaml
   kubectl wait --for=condition=available deployment/ingress-nginx-controller -n ingress-nginx --timeout=180s
   ```
5. Desplegar aplicaciones e ingress de la app:
   ```bash
   kubectl apply -f k8s/backend-deployment.yaml -f k8s/notification-service-deployment.yaml -f k8s/frontend-deployment.yaml
   kubectl apply -f k8s/ingress.yaml -f k8s/ingress-api.yaml
   ```
6. Esperar a que todo esté listo y verificar:
   ```bash
   kubectl wait --for=condition=available -n todo-app \
     deployment/postgres-deployment deployment/redis-deployment \
     deployment/backend-deployment deployment/notification-service-deployment \
     deployment/frontend-deployment --timeout=180s

   kubectl get pods -n todo-app -o wide
   kubectl get svc -n todo-app
   kubectl get ingress -n todo-app
   ```
7. Pruebas desde host:
   ```bash
   curl -s -o NUL -w "%{http_code}\n" http://localhost:8080/
   curl http://localhost:8080/api/health
   curl http://localhost:8080/notifications/health
   ```
8. Escalado y despliegue de nuevas versiones (ejemplos):
   ```bash
   kubectl scale deployment/backend-deployment -n todo-app --replicas=2
   kubectl set image deployment/backend-deployment backend=mickilahor/todo-backend:v1.2.0 -n todo-app
   kubectl rollout restart deployment/backend-deployment -n todo-app
   ```
9. Teardown:
   ```bash
   ./kind.exe delete cluster --name todo-cluster
   ```

Troubleshooting (Kubernetes)
- 503 al acceder a 8080: confirmar `ingress-nginx-controller` Available y reglas de `k8s/ingress.yaml` y `k8s/ingress-api.yaml`.
- Frontend en blanco con errores MIME: no usar `rewrite-target: /` para `/`; separar API en un Ingress con regex y rewrite (ya aplicado).
- CORS: `FRONTEND_URLS` en `k8s/configmap.yaml` debe incluir `http://localhost:8080`.
- 500 intermitentes: mantener solo backend `v1.2.0`, probes ajustadas y selector del `Service` apuntando a `version: v1` (ya implementado).

## 4) Evidencias (comandos sugeridos)

- Docker Compose
  - `docker compose ps`
  - `docker compose logs -f > evidencias/docker_compose_log.txt`
- Docker Swarm
  - `docker service ls`
  - `docker stack services todo-app`
  - `docker stack ps todo-app > evidencias/docker_swarm_log.txt`
- Kubernetes (KIND)
  - `kubectl get pods -n todo-app -o wide`
  - `kubectl get svc -n todo-app`
  - `kubectl describe ingress -n todo-app > evidencias/cluster_kind_logs.txt`
  - `kubectl logs deployment/backend-deployment -n todo-app --tail=200`
- Endpoints (salud)
  - `curl -s -o NUL -w "%{http_code}\n" http://localhost:8080/`
  - `curl http://localhost:8080/api/health`
  - `curl http://localhost:8080/notifications/health`

## 5) Decisiones técnicas relevantes

- CORS flexible con `FRONTEND_URLS` en backend (`main.ts`).
- Nginx/Ingress como punto único de entrada en puertos 8080/8443.
- Separación de Ingress: frontend sin rewrite; API con regex y rewrite.
- Notificaciones no bloqueantes en backend con timeout corto.
- DB inicializada con script sincronizado a entidades (`dueDate`, `priority`).
- Versionado de imágenes y probes para estabilidad.

## 6) Estructura del proyecto

```
proyecto_final/
├── docker-compose.yml
├── stack-deploy.yml
├── k8s/
│  ├── namespace.yaml
│  ├── secret.yaml
│  ├── configmap.yaml
│  ├── postgres-init-configmap.yaml
│  ├── postgres-deployment.yaml
│  ├── redis-deployment.yaml
│  ├── services.yaml
│  ├── ingress-class.yaml
│  ├── ingress-nginx.yaml
│  ├── backend-deployment.yaml
│  ├── notification-service-deployment.yaml
│  ├── frontend-deployment.yaml
│  ├── ingress.yaml
│  └── ingress-api.yaml
├── init-db/
│  └── init.sql
├── to_do_list_backend/
├── to_do_list_frontend/
├── notification-service/
├── nginx/
└── evidencias/
```

## 7) Notas finales

- Probado en Windows 11; puertos externos 8080/8443 para evitar conflictos.
- Imágenes en Docker Hub bajo `mickilahor/*`.